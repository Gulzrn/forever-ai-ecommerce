# filepath: backend/admin/dashboard.py
import streamlit as st
import pandas as pd
import requests
import os
from datetime import datetime, timedelta
import time

# Configure page
st.set_page_config(
    page_title="E-Commerce Anomaly Detection",
    page_icon="🛡️",
    layout="wide",
    initial_sidebar_state="expanded",
)

# API configuration
API_URL = os.environ.get("API_URL", "http://localhost:8000")


def get_api_url(endpoint: str) -> str:
    """Get full API URL for an endpoint."""
    base = API_URL.rstrip("/")
    return f"{base}{endpoint}"


@st.cache_data(ttl=30)
def fetch_anomalies(
    limit: int = 50, unresolved_only: bool = False, severity: str = None
):
    """Fetch anomalies from API."""
    try:
        params = {"limit": limit, "unresolved_only": unresolved_only}
        if severity:
            params["severity"] = severity
        response = requests.get(get_api_url("/anomalies"), params=params, timeout=10)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        st.error(f"Error fetching anomalies: {e}")
        return []


@st.cache_data(ttl=30)
def fetch_sessions(limit: int = 50, anomaly_only: bool = False):
    """Fetch sessions from API."""
    try:
        params = {"limit": limit, "anomaly_only": anomaly_only}
        response = requests.get(get_api_url("/sessions"), params=params, timeout=10)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        st.error(f"Error fetching sessions: {e}")
        return []


@st.cache_data(ttl=60)
def fetch_stats():
    """Fetch statistics from API."""
    try:
        response = requests.get(get_api_url("/stats"), timeout=10)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        st.error(f"Error fetching stats: {e}")
        return {}


def resolve_anomaly(anomaly_id: int, notes: str = None):
    """Resolve an anomaly."""
    try:
        response = requests.patch(
            get_api_url(f"/anomalies/{anomaly_id}/resolve"),
            json={"notes": notes} if notes else {},
            timeout=10,
        )
        response.raise_for_status()
        return True
    except requests.exceptions.RequestException as e:
        st.error(f"Error resolving anomaly: {e}")
        return False


def check_health():
    """Check API health."""
    try:
        response = requests.get(get_api_url("/health"), timeout=5)
        return response.json() if response.status_code == 200 else None
    except:
        return None


# Custom CSS
st.markdown(
    """
<style>
    .metric-card {
        background-color: #f0f2f6;
        border-radius: 10px;
        padding: 20px;
        text-align: center;
    }
    .severity-critical { color: #ff4b4b; font-weight: bold; }
    .severity-high { color: #ff7b00; font-weight: bold; }
    .severity-medium { color: #ffa500; }
    .severity-low { color: #4caf50; }
    .anomaly-alert {
        background-color: #ffe6e6;
        border-left: 4px solid #ff4b4b;
        padding: 15px;
        margin: 10px 0;
        border-radius: 5px;
    }
</style>
""",
    unsafe_allow_html=True,
)


def main():
    """Main dashboard function."""

    # Header
    st.title("🛡️ E-Commerce Anomaly Detection Dashboard")
    st.markdown("Real-time monitoring for suspicious user activity and fraud detection")

    # Health check
    health = check_health()
    if health:
        st.success(
            f"✅ API Status: {health['status']} | Model Loaded: {health['model_loaded']}"
        )
    else:
        st.warning("⚠️ API is not responding. Make sure the API server is running.")

    # Sidebar controls
    st.sidebar.header("Filters")
    refresh_interval = st.sidebar.slider("Auto-refresh interval (seconds)", 0, 60, 0)
    show_unresolved = st.sidebar.checkbox("Show unresolved only", value=True)
    severity_filter = st.sidebar.selectbox(
        "Filter by severity", ["All", "critical", "high", "medium", "low"]
    )

    # Auto-refresh
    if refresh_interval > 0:
        time.sleep(refresh_interval)
        st.rerun()

    # Fetch data
    severity = None if severity_filter == "All" else severity_filter
    anomalies = fetch_anomalies(unresolved_only=show_unresolved, severity=severity)
    sessions = fetch_sessions(anomaly_only=True)
    stats = fetch_stats()

    # Metrics row
    st.markdown("### 📊 Overview")
    col1, col2, col3, col4 = st.columns(4)

    with col1:
        st.metric("Total Anomalies", stats.get("total_anomalies", 0))
    with col2:
        st.metric("Unresolved", stats.get("unresolved", 0))
    with col3:
        critical = stats.get("by_severity", {}).get("critical", 0)
        st.metric("Critical", critical)
    with col4:
        high = stats.get("by_severity", {}).get("high", 0)
        st.metric("High Severity", high)

    # Charts row
    col1, col2 = st.columns(2)

    with col1:
        st.markdown("### 📈 Anomaly Trend (Last 7 Days)")
        trend = stats.get("trend", {})
        if trend:
            trend_df = pd.DataFrame(list(trend.items()), columns=["Date", "Count"])
            trend_df["Date"] = pd.to_datetime(trend_df["Date"])
            trend_df = trend_df.sort_values("Date")
            st.line_chart(trend_df.set_index("Date"))
        else:
            st.info("No trend data available")

    with col2:
        st.markdown("### 🥧 Anomaly Types")
        by_type = stats.get("by_type", {})
        if by_type:
            type_df = pd.DataFrame(list(by_type.items()), columns=["Type", "Count"])
            st.bar_chart(type_df.set_index("Type"))
        else:
            st.info("No type data available")

    # Severity distribution
    st.markdown("### ⚠️ Severity Distribution")
    by_severity = stats.get("by_severity", {})
    if by_severity:
        severity_colors = {
            "critical": "#ff4b4b",
            "high": "#ff7b00",
            "medium": "#ffa500",
            "low": "#4caf50",
        }
        cols = st.columns(4)
        for i, (sev, count) in enumerate(by_severity.items()):
            with cols[i]:
                st.markdown(
                    f'<div class="severity-{sev}">{sev.upper()}: {count}</div>',
                    unsafe_allow_html=True,
                )

    # Real-time alerts
    st.markdown("### 🚨 Recent Anomaly Alerts")

    if anomalies:
        for anomaly in anomalies[:10]:
            severity_class = f"severity-{anomaly['severity']}"
            with st.expander(
                f"⚠️ {anomaly['anomaly_type'].replace('_', ' ').title()} - {anomaly['severity'].upper()}"
            ):
                col1, col2 = st.columns(2)
                with col1:
                    st.markdown(f"**Session ID:** `{anomaly['session_id']}`")
                    st.markdown(f"**User ID:** {anomaly['user_id'] or 'Anonymous'}")
                    st.markdown(f"**Detected:** {anomaly['detected_at'][:19]}")
                with col2:
                    st.markdown(f"**Anomaly Score:** {anomaly['anomaly_score']:.3f}")
                    st.markdown(
                        f"**Status:** {'✅ Resolved' if anomaly['resolved'] else '❌ Unresolved'}"
                    )

                if not anomaly["resolved"]:
                    notes = st.text_area(
                        "Resolution notes", key=f"notes_{anomaly['id']}"
                    )
                    if st.button("Resolve", key=f"resolve_{anomaly['id']}"):
                        if resolve_anomaly(anomaly["id"], notes):
                            st.success("Anomaly resolved!")
                            time.sleep(1)
                            st.rerun()
    else:
        st.success("🎉 No anomalies detected!")

    # Sessions table
    st.markdown("### 📋 Sessions with Anomalies")

    if sessions:
        sessions_df = pd.DataFrame(
            [
                {
                    "Session ID": s["session_id"],
                    "User ID": s["user_id"] or "Anonymous",
                    "Events": len(s["events"]),
                    "Anomaly Score": f"{s['anomaly_score']:.3f}",
                    "Purchase Prob": f"{s['purchase_probability']:.3f}",
                    "Timestamp": s["timestamp"][:19],
                }
                for s in sessions
            ]
        )
        st.dataframe(sessions_df, use_container_width=True)
    else:
        st.info("No anomalous sessions found")

    # Refresh button
    st.markdown("---")
    if st.button("🔄 Refresh Data"):
        st.rerun()


if __name__ == "__main__":
    main()
