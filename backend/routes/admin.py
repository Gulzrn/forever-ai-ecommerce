from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
import pandas as pd
import numpy as np
import joblib
import json
import os
from sklearn.preprocessing import MinMaxScaler

# Optional TensorFlow import
try:
    from tensorflow.keras.models import load_model

    TF_AVAILABLE = True
except Exception as e:
    print(f"WARNING: TensorFlow failed to load: {e}")
    TF_AVAILABLE = False

router = APIRouter(prefix="/admin", tags=["Admin"])

BASE = os.path.join(os.path.dirname(__file__), "..", "ml", "model")

# ── Load all model files on startup ──────────────────────────
sales_model = None
sales_scaler = None
sales_le = None
features_df = None
product_meta = None
fraud_model = None
fraud_scaler = None
fraud_le = None
fraud_meta = None
fraud_feature_cols = []

if TF_AVAILABLE:
    try:
        print("Loading sales model...")
        sales_model = load_model(os.path.join(BASE, "sales_model.keras"))
        sales_scaler = joblib.load(os.path.join(BASE, "scaler.pkl"))
        sales_le = joblib.load(os.path.join(BASE, "label_encoder.pkl"))
        features_df = pd.read_csv(os.path.join(BASE, "features.csv"))
        product_meta = pd.read_csv(os.path.join(BASE, "product_meta.csv"))

        print("Loading fraud model...")
        fraud_model = load_model(os.path.join(BASE, "fraud_model.keras"))
        fraud_scaler = joblib.load(os.path.join(BASE, "fraud_scaler.pkl"))
        fraud_le = joblib.load(os.path.join(BASE, "fraud_label_encoder.pkl"))
        fraud_meta = pd.read_csv(os.path.join(BASE, "fraud_meta.csv"))

        with open(os.path.join(BASE, "feature_cols.json")) as f:
            fraud_feature_cols = json.load(f)

        print("All models loaded.")
    except Exception as e:
        print(f"WARNING: Could not load ML models: {e}")
        TF_AVAILABLE = False
else:
    print("WARNING: TensorFlow not available. AI features disabled.")

SEQUENCE_LEN = 8
SALES_FEATURE_COLS = [
    "slope",
    "wow_change",
    "peak_ratio",
    "trend_ratio",
    "rev_slope",
    "recent_avg_qty",
    "consistency",
]


# ── Helper: build sales sequence ─────────────────────────────
def build_sales_sequence(weekly_sales: list, feat_vec) -> np.ndarray:
    sales = np.array(weekly_sales[-SEQUENCE_LEN:], dtype=float).reshape(-1, 1)
    sales_norm = MinMaxScaler().fit_transform(sales).flatten()
    seq = []
    for i in range(SEQUENCE_LEN):
        seq.append(np.concatenate([[sales_norm[i]], feat_vec]))
    return np.array([seq])


# ══════════════════════════════════════════════════════════════
# SALES ROUTES
# ══════════════════════════════════════════════════════════════


@router.get("/sales/summary")
def sales_summary():
    """Total count of Trending, Stable, Dropping products."""
    if not TF_AVAILABLE or product_meta is None:
        return {"error": "AI models not available. TensorFlow failed to load."}
    counts = product_meta["label"].value_counts().to_dict()
    return {
        "total_products": len(product_meta),
        "trending": counts.get("Trending", 0),
        "stable": counts.get("Stable", 0),
        "dropping": counts.get("Dropping", 0),
    }


@router.get("/sales/report")
def sales_report():
    """Full sales report for all products."""
    if not TF_AVAILABLE or features_df is None:
        return {"error": "AI models not available. TensorFlow failed to load."}

    results = []

    for _, row in features_df.iterrows():
        pid = row["product_id"]
        dummy_sales = [float(row["recent_avg_qty"])] * SEQUENCE_LEN
        feat_vec = sales_scaler.transform(pd.DataFrame([row[SALES_FEATURE_COLS]]))[0]

        X = build_sales_sequence(dummy_sales, feat_vec)
        probs = sales_model.predict(X, verbose=0)[0]
        label_idx = int(np.argmax(probs))
        label = sales_le.classes_[label_idx]
        confidence = round(float(probs[label_idx]) * 100, 1)

        meta_row = product_meta[product_meta["product_id"] == pid]
        if not meta_row.empty:
            m = meta_row.iloc[0]
            causes = [c.strip() for c in str(m["causes"]).split("|") if c.strip()]
            precautions = [
                p.strip() for p in str(m["precautions"]).split("|") if p.strip()
            ]
        else:
            causes = ["No data"]
            precautions = ["Monitor manually"]

        if label != "Dropping":
            causes = ["No significant issues detected"]

        results.append(
            {
                "product_id": pid,
                "category": row["category"],
                "label": label,
                "confidence": confidence,
                "slope": row["slope"],
                "trend_ratio": row["trend_ratio"],
                "recent_avg_qty": row["recent_avg_qty"],
                "causes": causes,
                "precautions": precautions,
            }
        )

    return results


@router.get("/sales/trending")
def trending_products():
    """Only trending products."""
    if not TF_AVAILABLE:
        return {"error": "AI models not available. TensorFlow failed to load."}
    full = sales_report()
    result = [p for p in full if p["label"] == "Trending"]
    return {"count": len(result), "products": result}


@router.get("/sales/dropping")
def dropping_products():
    """Only dropping products with causes."""
    if not TF_AVAILABLE:
        return {"error": "AI models not available. TensorFlow failed to load."}
    full = sales_report()
    result = [p for p in full if p["label"] == "Dropping"]
    return {"count": len(result), "products": result}


@router.get("/sales/category/{category_name}")
def sales_by_category(category_name: str):
    """Sales report filtered by category."""
    if not TF_AVAILABLE:
        return {"error": "AI models not available. TensorFlow failed to load."}
    full = sales_report()
    result = [p for p in full if p["category"].lower() == category_name.lower()]
    if not result:
        return {"message": f"No products found for category: {category_name}"}
    return {"count": len(result), "products": result}


# ══════════════════════════════════════════════════════════════
# FRAUD ROUTES
# ══════════════════════════════════════════════════════════════


@router.get("/fraud/summary")
def fraud_summary():
    """Total count of High Risk, Suspicious, Legitimate orders."""
    if not TF_AVAILABLE or fraud_meta is None:
        return {"error": "AI models not available. TensorFlow failed to load."}
    counts = fraud_meta["label"].value_counts().to_dict()
    return {
        "total_orders": len(fraud_meta),
        "high_risk": counts.get("High Risk", 0),
        "suspicious": counts.get("Suspicious", 0),
        "legitimate": counts.get("Legitimate", 0),
    }


@router.get("/fraud/report")
def fraud_report():
    """Full fraud report for all orders."""
    if not TF_AVAILABLE or fraud_meta is None:
        return {"error": "AI models not available. TensorFlow failed to load."}

    results = []

    X_all = fraud_scaler.transform(
        fraud_meta.reindex(columns=fraud_feature_cols, fill_value=0)
        if all(c in fraud_meta.columns for c in fraud_feature_cols)
        else pd.DataFrame(
            np.zeros((len(fraud_meta), len(fraud_feature_cols))),
            columns=fraud_feature_cols,
        )
    )

    probs_all = fraud_model.predict(X_all, verbose=0)
    labels_idx = np.argmax(probs_all, axis=1)

    for i, (_, row) in enumerate(fraud_meta.iterrows()):
        label = fraud_le.classes_[labels_idx[i]]
        confidence = round(float(probs_all[i][labels_idx[i]]) * 100, 1)
        factors = [f.strip() for f in str(row["risk_factors"]).split("|") if f.strip()]
        actions = [a.strip() for a in str(row["actions"]).split("|") if a.strip()]

        results.append(
            {
                "order_id": row["order_id"],
                "label": label,
                "risk_score": row["risk_score"],
                "confidence": confidence,
                "risk_factors": factors,
                "actions": actions,
            }
        )

    return results


@router.get("/fraud/high-risk")
def high_risk_orders():
    """Only high risk orders."""
    if not TF_AVAILABLE:
        return {"error": "AI models not available. TensorFlow failed to load."}
    full = fraud_report()
    result = [o for o in full if o["label"] == "High Risk"]
    return {"count": len(result), "orders": result}


@router.get("/fraud/suspicious")
def suspicious_orders():
    """Only suspicious orders."""
    if not TF_AVAILABLE:
        return {"error": "AI models not available. TensorFlow failed to load."}
    full = fraud_report()
    result = [o for o in full if o["label"] == "Suspicious"]
    return {"count": len(result), "orders": result}
