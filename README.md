# COMP.SE.110 — Group assignment repository

# 🛰️ Smart Road Weather Dashboard

### Real-time Road Safety & Weather Analysis for Finland

---

## 📘 Overview
The **Smart Road Weather Dashboard** is a web-based platform that integrates **Digitraffic** and **Finnish Meteorological Institute (FMI)** APIs to display real-time road, traffic, and weather information across Finland.
It helps drivers, logistics operators, and authorities make safer travel decisions through **interactive maps, live camera feeds, weather forecasts, and safety alerts** — all in one intuitive dashboard.

---

## 🎯 Objectives
- Provide a **real-time view** of road and weather conditions across Finland.
- Deliver **timely safety alerts** for traffic incidents and severe weather.
- Offer **historical data analytics** for better planning and insights.
- Ensure a **lightweight, scalable, and user-friendly** solution using modern web technologies.

---

## 👥 Target Users
- **Daily commuters** – quick road condition checks before travel.
- **Professional drivers & logistics companies** – detailed multi-route insights.
- **Road maintenance authorities** – data-driven operational planning.
- **Tourists & general public** – safe and informed travel planning.

---

## 🏗️ System Architecture

```
┌──────────────────────────┐
│        User (Browser)    │
│  React + Redux Frontend  │
│  Material-UI, Recharts,  │
│  Leaflet, WebSocket      │
└──────────┬───────────────┘
           │ REST / WS
┌──────────▼───────────────┐
│     Java Spring Backend  │
│  API Controllers, Caching│
│  Data Processing Layer   │
│  Digitraffic + FMI APIs  │
└──────────┬───────────────┘
           │
┌──────────▼───────────────┐
│     External APIs         │
│ Digitraffic & FMI         │
└──────────────────────────┘
```
https://course-gitlab.tuni.fi/compse110-fall2025/aurora/-/blob/main/Smart%20Road%20Weather%20architecture.drawio.png?ref_type=heads
- **Frontend:** React + Redux + Material UI + Recharts + Leaflet
- **Backend:** Java Spring Boot
- **Containerization:** Docker (frontend + backend containers)
- **APIs Used:**
  - Digitraffic (road, traffic, cameras, maintenance)
  - FMI (weather forecasts, observations, warnings)
  - Open Matoe api(for predictions in graphs)

---

## ⚙️ Installation & Setup

### Using Docker, Single Image (Recommended)
Using docker to run both frontend and backend as one image in a single container.

### Prerequisites
- Java 17.0.16 (Eclipse Temurin distribution recommended)
- Node 22.12.0 or higher
- Docker 28.5.1 or higher
- npm 10.9.0 or higher
- Maven 3.8 or higher
- Spring Boot 3.5.7
- Internet access required for API calls to Digitraffic and FMI services.

### Steps

 - Clone the repository: \
`git clone git@course-gitlab.tuni.fi:compse110-fall2025/aurora.git`

 - `cd aurora`

 - Build image with docker using dockerfile: \
`docker compose up --build`

 - UI can now be accessed at: \
`http://localhost:3000`

 - To stop\
`docker compose down`

### Running Frontend and Backend Individually (Not Recommended)
**Start backend and frontend**
   - Full backend startup guide in ./smart-road-weather-dashboard/README.md
   - Full frontend startup guide in ./UI/README.md


---

## 🚀 Key Features

| Category | Features |
|-----------|-----------|
| **Dashboard Overview** | Real-time snapshot of Finnish roads and weather |
| **Interactive Map** | Color-coded safety zones, zoom, and region click |
| **Weather Forecasts** | 24-48 hour predictions and severe weather alerts |
| **Traffic Cameras** | Live image feeds from Digitraffic |
| **Historical Analytics** | Correlation graphs for traffic & weather trends |
| **Customization** | Dark/light mode, notification preferences, unit settings |
| **Real-time Updates** | WebSocket-powered instant refreshes |

---

## 🧩 Functional Requirements (Summary)
1. Display real-time traffic and weather data.
2. Enable route/location search.
3. Show live cameras and incidents.
4. Present weather forecasts and warnings.
5. Offer analytics and trend graphs.
6. Support basic user preferences.

---

## 🧠 Non-Functional Requirements (Summary)
- **Performance:** Load dashboard in ≤ 5 seconds.
- **Reliability:** ≥ 99 % uptime, cached fallback if API down.
- **Scalability:** Handle up to 1000 users concurrently.
- **Security:** HTTPS, sanitized requests, no user data stored.
- **Usability:** Simple, mobile-friendly, accessible UI.

---





