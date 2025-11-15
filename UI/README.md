# Environment Requirements

- **Node** 22.12.0 or higher
- **Docker** 28.5.1 or higher
- **npm** 10.9.0 or higher

# Getting Started

## Clone the repository

`git clone git@course-gitlab.tuni.fi:compse110-fall2025/aurora.git`\
`cd UI`

## Build and run

Build image with docker using dockerfile: \
`docker build -t dashboard .`

Run convainer with image: \
`docker run -d -p 4000:80 --name dashboard dashboard:latest`

`ui can now be accessed at http://localhost:4000`
