<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:1a1a2e,100:6C63FF&height=200&section=header&text=Forever%20%E2%80%94%20AI%20Smart%20E-Commerce&fontSize=32&fontColor=ffffff&fontAlignY=38&animation=fadeIn&desc=React%20Native%20Shopping%20App%20with%20Custom-Trained%20Fraud%20Detection%20and%20Sales%20AI&descAlignY=58&descSize=14&descColor=cccccc" width="100%" />

![React Native](https://img.shields.io/badge/React%20Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![TensorFlow](https://img.shields.io/badge/TensorFlow-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)

> **A production-ready mobile e-commerce platform with two custom-trained machine learning models built from scratch — one that predicts sales trends across thousands of products, and one that catches fraudulent orders in real time before they cost the business money.**

</div>

---

## 🎯 What Makes This Different

Most e-commerce apps are just screens around a database. This one ships with real AI underneath:

- **Sales Forecasting (LSTM)** — trained from scratch on real sales data, predicts whether each product is trending up, dropping, or stable — with confidence scores and specific actions for the admin to take
- **Fraud Detection (DNN)** — scores every incoming order for fraud risk across multiple behavioral and transactional features, flags high-risk orders before dispatch with an explanation of exactly *why* each order was flagged

Neither model is a third-party API. Both were trained, tuned, and integrated end-to-end.

---

## 📱 App Screens

### User Side — "Forever"

|:---:|:---:|:---:|
| <img width="387" height="528" alt="Screenshot 2026-07-01 074840" src="https://github.com/user-attachments/assets/12a52441-6338-4660-8493-5552c34dc6e3" /> 
| <img width="303" height="503" alt="Screenshot 2026-07-03 101630" src="https://github.com/user-attachments/assets/fbf46e24-b0b1-46ea-b135-497cde7dc835" />

| <img width="329" height="510" alt="Screenshot 2026-07-03 102212" src="https://github.com/user-attachments/assets/cd586529-ab7d-4f56-88ba-76449da94934" />
 | <img width="354" height="520" alt="Screenshot 2026-07-03 102219" src="https://github.com/user-attachments/assets/c944b8d5-f694-4df1-9053-555d92ec9eda" />
 | <img width="329" height="512" alt="Screenshot 2026-07-03 102256" src="https://github.com/user-attachments/assets/896ff682-236c-4034-b613-73e2a913b10a" />
| <img width="338" height="538" alt="Screenshot 2026-07-03 102339" src="https://github.com/user-attachments/assets/042e92e4-6647-4da7-ba32-989b09b94738" />
| <img width="316" height="533" alt="Screenshot 2026-07-03 102347" src="https://github.com/user-attachments/assets/77c1eee5-6ced-4ada-918a-8f831b2a1985" />
|<img width="373" height="497" alt="Screenshot 2026-07-03 102353" src="https://github.com/user-attachments/assets/01fb18d3-1568-45c4-af6a-fc731a20ccb4" />
|<img width="365" height="534" alt="Screenshot 2026-07-03 102436" src="https://github.com/user-attachments/assets/d4c37a79-5cec-4fdf-92f0-a06a63f77d9b" />


**Full checkout flow includes:**
- Shipping address form (Street, City, State, Zip, Country)
- Payment method selection — Credit Card, PayPal, or Cash on Delivery
- Order summary before confirming

**Other user features:**
- Favorites / Wishlist management with one-tap remove
- Order history — every past order tracked to the user's account
- Profile — member details, saved addresses, quick actions

---

## 🧠 AI Layer — Admin Intelligence Dashboard


<img width="1253" height="592" alt="Screenshot 2026-06-26 072502" src="https://github.com/user-attachments/assets/fe74cebe-e49f-4b74-a9c3-19860bc46739" />
<img width="801" height="548" alt="Screenshot 2026-06-26 072515" src="https://github.com/user-attachments/assets/a66ad2f8-42e9-4abf-89c0-0d4efe949054" />


### Sales Intelligence (LSTM Model)

Analyzes historical sales patterns across **1,681 products** and classifies each one in real time:

| Metric | Value |
|---|---|
| Trending products | 112 |
| Stable products | 997 |
| Dropping products | 572 |
| Total analyzed | 1,681 |

<img width="1269" height="596" alt="Screenshot 2026-06-26 072605" src="https://github.com/user-attachments/assets/dfd96159-08e7-4ec6-911c-845e97fc8db2" />
<img width="1234" height="594" alt="Screenshot 2026-06-26 072623" src="https://github.com/user-attachments/assets/cc2a2920-b6ff-4b22-b69c-8e140a08f1bd" />
<img width="1234" height="564" alt="Screenshot 2026-06-26 072646" src="https://github.com/user-attachments/assets/40aa2bab-ab0a-41d1-92a9-474e41e06fb2" />


Each classification comes with:
- **Confidence score** (e.g. 99.9%, 54.6%)
- **Root cause analysis** — why is it dropping? (e.g. "Current sales far below historical peak", "Very inconsistent sales — mostly inactive weeks recently")
- **Actionable precautions** — specific next steps for the admin (restock warnings, promotional suggestions, pricing reviews)

### Fraud Detection (DNN Model)

Scores every order on a risk scale across **98,665 orders** analyzed:

| Category | Count |
|---|---|
| High Risk (flagged) | 4,009 |
| Suspicious (under watch) | 14,498 |
| Legitimate (safe) | 80,158 |

<img width="1266" height="582" alt="Screenshot 2026-06-26 072713" src="https://github.com/user-attachments/assets/c7180bba-7761-4724-a31c-518333770246" />
<img width="1231" height="584" alt="Screenshot 2026-06-26 072728" src="https://github.com/user-attachments/assets/9e70c0e7-9b6e-4dcd-8fec-ae0814fcef52" />





Each high-risk order surfaces:
- **Risk score out of 100** with confidence percentage
- **Specific risk factors** (e.g. "Maximum installments used on order", "First time customer with very high order value", "Product price far above category average")
- **Recommended action** per order — from "No action required" to "Hold shipment and verify payment with provider" and "Flag account for manual review"

---

## 🛠️ Tech Stack

| Layer | Tech |
|---|---|
| Mobile App | React Native |
| Backend API | FastAPI (Python) — full REST API with OpenAPI/Swagger docs |
| Database | Supabase (PostgreSQL) |
| Auth | JWT via Supabase Auth |
| ML Models | TensorFlow — LSTM (sales trend) + DNN (fraud detection) |
| Model Training | Kaggle datasets — trained, exported, and integrated |
| API Spec | OpenAPI 3.1 |

---

## 🔌 API Overview

Full REST API built with FastAPI — all routes documented and testable via Swagger UI:

**Auth** — `/auth/register`, `/auth/login`

**Products** — `GET/POST /products/`, `GET/PUT/DELETE /products/{product_id}`

**Orders** — `POST /orders/`, `GET /orders/my-orders`, `GET /orders/{order_id}`

**Admin — Sales AI**
- `/admin/sales/summary` — overall sales health
- `/admin/sales/trending` — trending products with confidence + precautions
- `/admin/sales/dropping` — dropping products with causes + precautions
- `/admin/sales/category/{category_name}` — category-level breakdown

**Admin — Fraud AI**
- `/admin/fraud/summary` — fraud overview stats
- `/admin/fraud/high-risk` — high-risk orders with scores + recommended actions
- `/admin/fraud/suspicious` — suspicious orders under watch

---

## 🚀 Getting Started

```bash
# clone the repo
git clone https://github.com/Gulzrn/REPO-NAME.git
cd REPO-NAME

# install mobile dependencies
npm install

# set up environment variables
# create a .env file with:
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key

# run the mobile app
npx react-native run-android
# or
npx react-native run-ios

# run the backend API
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

---

## 🗺️ Roadmap

- [ ] Personalized product recommendation system
- [ ] Push notifications for order status updates
- [ ] Admin mobile app (currently web dashboard only)
- [ ] A/B testing framework for promotions

---

## 📄 License

This project is licensed under the MIT License.

<div align="center">
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:6C63FF,100:1a1a2e&height=100&section=footer" width="100%" />
</div>
