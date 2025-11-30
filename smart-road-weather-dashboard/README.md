# Smart Road Weather Dashboard Backend

This project provides a Spring Boot backend service for the Smart Road Weather Dashboard application. It integrates
Finnish Digitraffic and Finnish Meteorological Institute (FMI) open data APIs to deliver location-based road, weather,
and traffic insights.

---

## Table of Contents

- [Overview](#overview)
- [Environment Requirements](#environment-requirements)
- [Getting Started](#getting-started)
    - [Clone the repository](#clone-the-repository)
    - [Build and run](#build-and-run)
- [Swagger UI - API Documentation](#swagger-ui---api-documentation)
- [Project Structure](#project-structure)
- [Dependencies](#dependencies)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

The backend exposes REST APIs for:

- Location search by city, road name, or coordinates.
- Route summaries including road conditions, weather forecasts, traffic flow, and hazard alerts.
- Time-based route condition timelines.

These APIs consume Digitraffic and FMI open data via Feign clients and parse complex XML responses (FMI) using JAXB.

---

## Environment Requirements

- **Java** 17.0.16 (Eclipse Temurin distribution recommended)
- **Maven** 3.8 or higher
- **Spring Boot** 3.5.7
- Internet access required for API calls to Digitraffic and FMI services.

---

## Getting Started

### Clone the repository

`git clone git@course-gitlab.tuni.fi:compse110-fall2025/aurora.git`\
`cd smart-road-weather-dashboard`

## Build and run

### Containerized run with Docker (Recommended)

Build the Docker image:\
`docker build -t smart-road-weather-backend .`

Run the container:\
`docker run --name smart-road-weather-backend -p 8080:8080 smart-road-weather-backend`

Run with healthcheck monitoring: (only if needed)\
`docker run -d --name backend -p 8080:8080 --health-cmd="curl -f http://localhost:8080/actuator/health || exit 1" smart-road-weather-backend`

For some reason if you want to remove an already built docker image:\
`docker rmi smart-road-weather-backend`

### local/native without Docker

Use Maven to build and launch: \
`mvn clean install` \
`mvn spring-boot:run`

Alternatively, build a JAR and run:\
`mvn clean package`\
`java -jar target/smart-road-weather-dashboard-0.0.1-SNAPSHOT.jar`

---

## Swagger UI - API Documentation

Swagger/OpenAPI UI is integrated for easy API exploration.

- After launching the app, open your browser at:  
  `http://localhost:8080/swagger-ui.html`  
  or  
  `http://localhost:8080/swagger-ui/index.html`

- The UI lists all available endpoints, their request/response formats, and allows interactive API testing.

---

## Project Structure

├── config/ # Swagger/OpenAPI and other configuration\
├── controller/ # REST Controller classes exposing endpoints\
├── service/ # Business logic services integrating APIs\
├── infrastructure/ # Feign clients for external APIs\
├── model/ # DTOs and JAXB model classes (Digitraffic, FMI)\
│ ├── digitraffic/\
│ └── fmi/\
│ └── request/\
│ └── response/\
└── util/ # Utility classes (e.g. XML unmarshaller)


---

## Dependencies

Key dependencies managed via Maven include:

- `spring-boot-starter-web` — REST API framework
- `spring-boot-starter-openfeign` — Declarative REST clients
- `lombok` — Boilerplate code reduction
- `jakarta.xml.bind-api` & `jaxb-runtime` — JAXB for XML binding
- `springdoc-openapi-starter-webmvc-ui` — Swagger UI and OpenAPI documentation

These are automatically downloaded and managed by Maven.

---

## Troubleshooting

- Ensure Java 17 is installed and JAVA_HOME is set correctly.
- If Feign calls to Digitraffic or FMI fail, check your internet connection and API availability.
- JAXB errors usually indicate missing dependencies; verify Maven dependencies are downloaded.
- Use logs to debug service integration issues.
- If Swagger UI does not load, ensure the `springdoc-openapi` dependency is properly added and the application
  restarted.

---

## Contributing

Standard GitLab pull request workflow:

- Fork the repository
- Create a feature branch
- Commit changes with descriptive messages
- Push and open a Pull Request against the main branch

---

## License

N/A for now ;).

---

Thank you for checking Smart Road Weather Dashboard Backend! For questions or support, contact Aurora at
`anas.uddin@tuni.fi`.
