# SlotSwapper - Peer-to-Peer Time-Slot Scheduling Application

A full-stack application that allows users to manage their calendars and swap time slots with other users.

## Overview & Design Choices
- Architecture: React (frontend) + Spring Boot (backend) + MySQL.
- Auth: JWT-based stateless authentication; token stored in localStorage; Axios interceptor injects `Authorization: Bearer <token>`.
- Domain: Users own Events with a status enum: `BUSY | SWAPPABLE | SWAP_PENDING`. Swaps are requested P2P and resolved by accept/reject.
- REST: Resource-driven endpoints; used `PATCH` for status update to avoid overwriting other fields.
- Data: JPA/Hibernate, MySQL; DTOs for request validation; services isolate business logic.
- CORS: Restricted to `http://localhost:3000`, methods include GET/POST/PUT/PATCH/DELETE.

## Technology Stack

### Backend
- Spring Boot 3.2.0
- MySQL
- JWT
- Maven

### Frontend
- React 18
- React Router
- Axios

## Prerequisites
- Java 17+
- Maven 3.6+
- Node.js 16+ and npm
- MySQL (e.g., via XAMPP)

## Setup & Run (Local)

### 1) Database
1. Start MySQL (localhost:3306).
2. Ensure a user `root` with empty password (or edit `/backend/src/main/resources/application.properties`).
3. DB `slotswapper` is auto-created on first run.

### 2) Backend
- IntelliJ: Open `backend`, run `SlotSwapperApplication`.
- CLI:
  ```powershell
  cd backend
  mvn spring-boot:run
  ```
Backend runs at http://localhost:8080.

### 3) Frontend
```powershell
cd frontend
npm install
npm start
```
Frontend runs at http://localhost:3000.

## API Endpoints (v1)

Auth
- POST /api/auth/signup — body: { name, email, password }
- POST /api/auth/login — body: { email, password } — returns { token, user }

Events (Authorization: Bearer token)
- GET /api/events — list my events
- POST /api/events — body: { title, startTime, endTime, status? }
- GET /api/events/{id}
- PUT /api/events/{id} — body: { title, startTime, endTime, status }
- DELETE /api/events/{id}
- PATCH /api/events/{id}/status — body: { status: BUSY|SWAPPABLE|SWAP_PENDING }
- GET /api/events/my-swappable — my events with status SWAPPABLE

Swaps (Authorization: Bearer token)
- GET /api/swappable-slots — others' SWAPPABLE events
- POST /api/swap-request — body: { mySlotId, theirSlotId }
- POST /api/swap-response/{requestId} — body: { accepted: true|false }
- GET /api/swap-requests/incoming
- GET /api/swap-requests/outgoing
- GET /api/swap-requests/all

Tip: Import these into Postman; set a collection-level `token` variable and use `Authorization: Bearer {{token}}`.

## How To Use (Workflow)
1) Sign up or log in at http://localhost:3000.
2) Create events (default status BUSY).
3) Make an event SWAPPABLE from Dashboard.
4) Request swap from Marketplace; offer one of your SWAPPABLE slots.
5) Respond to requests under Requests page.

## Project Structure
```
servicehire/
├── backend/                     # Spring Boot app
│   ├── src/main/java/com/slotswapper/{config,controller,dto,model,repository,security,service}
│   ├── src/main/resources/application.properties
│   └── pom.xml
├── frontend/                    # React app
│   ├── public/
│   └── src/{components,context,pages,services,App.js,index.js}
└── README.md
```

## Assumptions
- A user can only modify their own events.
- Status `SWAP_PENDING` is set by the swap flow, not manually by users (except via admin/testing).
- Times are stored in server timezone; clients send ISO date-times.
- Single-origin local dev: backend 8080, frontend 3000.

## Challenges & Notes
- CORS: PATCH requests initially failed; fixed by allowing PATCH in allowed methods.
- MySQL credentials vary by local setup; adjust properties if needed.
- Ensure Authorization header is sent; otherwise 401 responses occur.

## Troubleshooting
- Backend fails to start: verify MySQL is running and JDBC URL/creds.
- 401 Unauthorized: confirm token is present and not expired.
- Frontend cannot reach API: confirm backend at 8080 and CORS origin matches 3000.

## Default Configuration
- Backend: http://localhost:8080
- Frontend: http://localhost:3000
- DB: localhost:3306/slotswapper
- JWT expiration: 24h

---
Developed with Spring Boot & React
