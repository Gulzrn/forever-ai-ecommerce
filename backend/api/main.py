# filepath: backend/api/main.py
from fastapi import FastAPI, Depends, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
from contextlib import asynccontextmanager
import os

from database.models import UserSession, Anomaly, get_db, init_db, async_session_maker
from model.detector import get_detector, AnomalyDetector


# Pydantic models for request/response
class EventData(BaseModel):
    type: str = Field(
        ..., description="Event type: page_view, add_to_cart, checkout, purchase, etc."
    )
    timestamp: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None


class TrackRequest(BaseModel):
    session_id: str = Field(..., description="Unique session identifier")
    user_id: Optional[str] = Field(None, description="User ID if authenticated")
    events: List[EventData] = Field(..., description="List of user events")


class TrackResponse(BaseModel):
    success: bool
    session_id: str
    is_anomaly: bool
    anomaly_score: float
    purchase_probability: float
    message: str = "Event tracked successfully"


class AnomalyResponse(BaseModel):
    id: int
    session_id: str
    user_id: Optional[str]
    anomaly_type: str
    severity: str
    anomaly_score: float
    detected_at: datetime
    resolved: bool


class SessionResponse(BaseModel):
    id: int
    session_id: str
    user_id: Optional[str]
    events: List[Dict[str, Any]]
    timestamp: datetime
    is_anomaly: bool
    anomaly_score: float
    purchase_probability: float


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    database: str
    timestamp: datetime


# Global detector instance
detector: Optional[AnomalyDetector] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler for startup and shutdown."""
    global detector

    # Startup
    print("Starting up...")

    # Initialize database
    try:
        await init_db()
        print("Database initialized")
    except Exception as e:
        print(f"Database initialization warning: {e}")

    # Load anomaly detection model
    model_path = os.environ.get("MODEL_PATH", "model/anomaly_model.pth")
    detector = get_detector()
    detector.load_model(model_path if os.path.exists(model_path) else None)
    print(f"Anomaly detector loaded: {detector.is_loaded}")

    yield

    # Shutdown
    print("Shutting down...")


# Create FastAPI app
app = FastAPI(
    title="E-Commerce Anomaly Detection API",
    description="API for tracking user events and detecting anomalies in e-commerce clickstreams",
    version="1.0.0",
    lifespan=lifespan,
)

# Configure CORS for React Native
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


async def process_anomaly(
    session_id: str,
    user_id: Optional[str],
    events: List[Dict[str, Any]],
    anomaly_score: float,
    purchase_probability: float,
):
    """Background task to process and store anomaly data."""
    async with async_session_maker() as session:
        try:
            # Determine if this is an anomaly
            is_anomaly = (
                anomaly_score >= detector.anomaly_threshold
                if detector
                else anomaly_score >= 0.7
            )

            # Create or update user session
            from sqlalchemy import select

            result = await session.execute(
                select(UserSession).where(UserSession.session_id == session_id)
            )
            existing_session = result.scalar_one_or_none()

            if existing_session:
                # Update existing session
                existing_session.events = events
                existing_session.is_anomaly = is_anomaly
                existing_session.anomaly_score = anomaly_score
                existing_session.purchase_probability = purchase_probability
            else:
                # Create new session
                user_session = UserSession(
                    session_id=session_id,
                    user_id=user_id,
                    events=events,
                    is_anomaly=is_anomaly,
                    anomaly_score=anomaly_score,
                    purchase_probability=purchase_probability,
                )
                session.add(user_session)

            # If anomaly detected, create anomaly record
            if is_anomaly:
                anomaly_type = (
                    detector.detect_anomaly_type(events, anomaly_score)
                    if detector
                    else "suspicious_pattern"
                )
                severity = (
                    detector.determine_severity(anomaly_score) if detector else "medium"
                )

                anomaly = Anomaly(
                    session_id=session_id,
                    user_id=user_id,
                    anomaly_type=anomaly_type,
                    severity=severity,
                    anomaly_score=anomaly_score,
                    details={
                        "events": events,
                        "purchase_probability": purchase_probability,
                    },
                )
                session.add(anomaly)

            await session.commit()

        except Exception as e:
            print(f"Error processing anomaly: {e}")
            await session.rollback()


@app.post("/track", response_model=TrackResponse)
async def track_event(
    request: TrackRequest, background_tasks: BackgroundTasks, db=Depends(get_db)
):
    """
    Track user events and detect anomalies.

    - **session_id**: Unique session identifier
    - **user_id**: User ID if authenticated (optional)
    - **events**: List of user events with type and metadata
    """
    try:
        # Convert events to dict format for the model
        events_data = []
        for event in request.events:
            event_dict = {"type": event.type}
            if event.metadata:
                event_dict.update(event.metadata)
            events_data.append(event_dict)

        # Run anomaly detection
        anomaly_score, purchase_probability = detector.predict(events_data)

        # Determine if anomaly
        is_anomaly = (
            anomaly_score >= detector.anomaly_threshold
            if detector
            else anomaly_score >= 0.7
        )

        # Process in background
        background_tasks.add_task(
            process_anomaly,
            request.session_id,
            request.user_id,
            events_data,
            anomaly_score,
            purchase_probability,
        )

        return TrackResponse(
            success=True,
            session_id=request.session_id,
            is_anomaly=is_anomaly,
            anomaly_score=anomaly_score,
            purchase_probability=purchase_probability,
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error tracking event: {str(e)}")


@app.get("/anomalies", response_model=List[AnomalyResponse])
async def get_anomalies(
    limit: int = 50,
    unresolved_only: bool = False,
    severity: Optional[str] = None,
    db=Depends(get_db),
):
    """
    Get recent anomalies for admin dashboard.

    - **limit**: Maximum number of anomalies to return (default: 50)
    - **unresolved_only**: Only return unresolved anomalies
    - **severity**: Filter by severity (low, medium, high, critical)
    """
    try:
        from sqlalchemy import select, desc

        query = select(Anomaly).order_by(desc(Anomaly.detected_at)).limit(limit)

        if unresolved_only:
            query = query.where(Anomaly.resolved == False)

        if severity:
            query = query.where(Anomaly.severity == severity)

        result = await db.execute(query)
        anomalies = result.scalars().all()

        return [
            AnomalyResponse(
                id=a.id,
                session_id=a.session_id,
                user_id=a.user_id,
                anomaly_type=a.anomaly_type,
                severity=a.severity,
                anomaly_score=a.anomaly_score,
                detected_at=a.detected_at,
                resolved=a.resolved,
            )
            for a in anomalies
        ]

    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Error fetching anomalies: {str(e)}"
        )


@app.get("/sessions", response_model=List[SessionResponse])
async def get_sessions(limit: int = 50, anomaly_only: bool = False, db=Depends(get_db)):
    """
    Get user sessions.

    - **limit**: Maximum number of sessions to return
    - **anomaly_only**: Only return sessions with anomalies
    """
    try:
        from sqlalchemy import select, desc

        query = select(UserSession).order_by(desc(UserSession.timestamp)).limit(limit)

        if anomaly_only:
            query = query.where(UserSession.is_anomaly == True)

        result = await db.execute(query)
        sessions = result.scalars().all()

        return [
            SessionResponse(
                id=s.id,
                session_id=s.session_id,
                user_id=s.user_id,
                events=s.events,
                timestamp=s.timestamp,
                is_anomaly=s.is_anomaly,
                anomaly_score=s.anomaly_score,
                purchase_probability=s.purchase_probability,
            )
            for s in sessions
        ]

    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Error fetching sessions: {str(e)}"
        )


@app.patch("/anomalies/{anomaly_id}/resolve")
async def resolve_anomaly(
    anomaly_id: int, notes: Optional[str] = None, db=Depends(get_db)
):
    """Mark an anomaly as resolved."""
    try:
        from sqlalchemy import select

        result = await db.execute(select(Anomaly).where(Anomaly.id == anomaly_id))
        anomaly = result.scalar_one_or_none()

        if not anomaly:
            raise HTTPException(status_code=404, detail="Anomaly not found")

        anomaly.resolved = True
        anomaly.resolved_at = datetime.utcnow()
        if notes:
            anomaly.notes = notes

        await db.commit()

        return {"success": True, "message": "Anomaly resolved"}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Error resolving anomaly: {str(e)}"
        )


@app.get("/stats")
async def get_stats(db=Depends(get_db)):
    """Get anomaly statistics."""
    try:
        from sqlalchemy import select, func, desc

        # Total anomalies
        total_result = await db.execute(select(func.count(Anomaly.id)))
        total_anomalies = total_result.scalar()

        # Unresolved anomalies
        unresolved_result = await db.execute(
            select(func.count(Anomaly.id)).where(Anomaly.resolved == False)
        )
        unresolved = unresolved_result.scalar()

        # By severity
        severity_result = await db.execute(
            select(Anomaly.severity, func.count(Anomaly.id))
            .group_by(Anomaly.severity)
            .order_by(desc(func.count(Anomaly.id)))
        )
        by_severity = {row[0]: row[1] for row in severity_result.fetchall()}

        # By type
        type_result = await db.execute(
            select(Anomaly.anomaly_type, func.count(Anomaly.id))
            .group_by(Anomaly.anomaly_type)
            .order_by(desc(func.count(Anomaly.id)))
        )
        by_type = {row[0]: row[1] for row in type_result.fetchall()}

        # Last 7 days trend
        week_ago = datetime.utcnow() - timedelta(days=7)
        trend_result = await db.execute(
            select(Anomaly.detected_at).where(Anomaly.detected_at >= week_ago)
        )
        dates = [r[0].date() for r in trend_result.fetchall()]
        trend = {}
        for d in dates:
            trend[str(d)] = trend.get(str(d), 0) + 1

        return {
            "total_anomalies": total_anomalies,
            "unresolved": unresolved,
            "by_severity": by_severity,
            "by_type": by_type,
            "trend": trend,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching stats: {str(e)}")


@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint."""
    return HealthResponse(
        status="healthy",
        model_loaded=detector.is_loaded if detector else False,
        database="connected",
        timestamp=datetime.utcnow(),
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
