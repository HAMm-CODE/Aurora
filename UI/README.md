# Smart Road Weather Dashboard Frontend

AURORA is a modern web application built with **React, TypeScript, and Vite** that provides real-time traffic and weather analytics visualization for Finnish regions. The dashboard offers comprehensive insights through interactive maps, data trends, and location-based monitoring.

## Key Features

- **Real-time Data Visualization** - Live traffic and weather monitoring using WebSocket connections
- **Interactive Regional Maps** - Finland-specific geographical data representation
- **Analytics & Trends** - Historical data analysis and pattern recognition
- **Multi-view Dashboard** - Flexible navigation between different data perspectives
- **Responsive Design** - Optimized for various screen sizes and devices

# Environment Requirements

- **Node** 22.12.0 or higher
- **Docker** 28.5.1 or higher
- **npm** 10.9.0 or higher

# Getting Started

## Clone the repository

`git clone git@course-gitlab.tuni.fi:compse110-fall2025/aurora.git`\
`cd UI`

## Build and run

1.  Navigate to the `/UI/dashboard` directory.
2.  Run `npm install` to install dependencies.
3.  Run `npm run dev`.
4.  The frontend will be available at `http://localhost:5173` and will proxy API requests to the backend.

# Check Testing Score
1.  Navigate to the `/UI/dashboard` directory.
2.  Run `npm test` 
3. You will now see the test summary

### Using Docker (Recommended)

Build image with docker using dockerfile: \
`docker build -t dashboard .`

Run container with image: \
`docker run -d -p 4000:80 --name dashboard dashboard:latest`

`ui can now be accessed at http://localhost:4000`


## Project Structure

src/\
├── components/                 # Reusable UI components\
│   ├── Sidebar.tsx            # Navigation sidebar component\
│   └── Topbar.tsx             # Top navigation bar component\
├── containers/                 # Container components for layout\
│   └── ViewContainer.tsx      # Main view container wrapper\
├── hooks/                      # Custom React hooks\
│   ├── useAxios.tsx           # HTTP requests hook\
│   └── useWebsocket.tsx       # WebSocket connection hook\
├── views/                      # Main application views/pages\
│   ├── AnalyticsandTrends.tsx # Analytics and trends dashboard\
│   ├── FinlandRegionsMap.tsx  # Map visualization for Finnish\ regions\
│   ├── HomeView.tsx           # Homepage/dashboard view\
│   ├── LocationView.tsx       # Location-specific data view\
│   └── TrafficWeatherDashboard.tsx # Combined traffic & weather\ dashboard\
├── App.tsx                     # Main application component\
├── main.tsx                   # Application entry point\
└── index.css                  # Global styles and CSS\
\
public/                        # Static assets\
├── fnMap.png                  # Finland map image asset\
└── index.html                 # HTML template\

config/                        # Configuration files\
├── tsconfig.json              # TypeScript configuration\
├── tsconfig.app.json          # App-specific TypeScript config\
├── vite-env.d.ts              # Vite environment types\
├── eslint.config.js           # ESLint configuration\
└── package.json               # Project dependencies and scripts\
\
docs/                          # Documentation\
└── README.md                  # Project documentation


## Data Flow

1. **Data Acquisition** - External APIs via Axios and WebSocket streams
2. **State Management** - React hooks for data processing and state
3. **Visualization** - Interactive components and map integrations
4. **User Interaction** - Responsive UI with seamless navigation