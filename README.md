# RedPulse

![Status: Under Development](https://img.shields.io/badge/Status-Under_Development-FFA500?style=for-the-badge)

> **Note:** This project is under active development. Some features are still being built — see the [Status](#status) section below.

RedPulse is a full-stack web platform that connects patients, hospitals, and blood banks with nearby compatible blood donors during medical emergencies.

## The Problem It Solves

In an emergency, the hardest part of arranging blood is finding a compatible donor in time. Requests travel by phone and word of mouth, and there is no single place to see who needs what, where, and how urgently. RedPulse brings that process into one application: a requester posts a blood request, and the platform matches it with nearby, eligible donors based on blood-group compatibility and location.

## Key Features

- **Role-based accounts** for donors, patients, hospitals, blood banks, and admins
- **Secure authentication** with short-lived access tokens and rotating refresh sessions
- **Emergency blood requests** with urgency levels, required units, hospital location, and automatic expiry
- **Blood-group compatibility matching** so donors only see requests they can help with
- **Nearby donor discovery** using geolocation and map-based search
- **Donor availability and verification** managed by admins
- **Blood bank inventory tracking** per blood group
- **Admin dashboard** with platform statistics, user verification, and an audit log of admin actions

## Tech Stack

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

**Frontend:** React 19, TypeScript, Vite, React Router, Zustand, React Hook Form with Zod validation, Axios, Google Maps

**Backend:** Node.js, Express, TypeScript, MongoDB with Mongoose, JWT authentication, bcrypt, Zod

## Getting Started

### Prerequisites

- Node.js and npm
- A MongoDB database (local or Atlas)

### Installation

```bash
git clone <your-repository-url>
cd redpulse

# Install server dependencies
cd server && npm install

# Install client dependencies (from the project root)
cd ../client && npm install
```

### Environment Setup

Create a `.env` file in each folder by copying the provided `.env.example`.

**server/.env**

```
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
MONGODB_URI=<your-mongodb-connection-string>
JWT_SECRET=<a-long-random-secret>
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=<a-different-long-random-secret>
JWT_REFRESH_EXPIRES_IN=7d
```

**client/.env**

```
VITE_API_URL=http://localhost:5000
VITE_GOOGLE_MAPS_API_KEY=<optional-google-maps-key>
```

The app runs without a Google Maps key — the map falls back to a placeholder.

### Running the App

Open two terminals:

```bash
# Terminal 1 — start the API
cd server && npm run dev

# Terminal 2 — start the frontend
cd client && npm run dev
```

The client runs at `http://localhost:5173` and expects the API on `VITE_API_URL`.

### Production Build

```bash
# Server
cd server && npm run build && npm start

# Client
cd client && npm run build
```

## Status

This project is under active development. The core flows listed under Key Features are implemented; notifications, account settings, and donation-camp management are planned features that currently appear as placeholders. Automated tests are not yet configured.
