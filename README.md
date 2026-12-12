# ATHAR — Web & Mobile apps

Frontends of the ATHAR platform, in the "v2 fluid" style.

| Folder | What | Stack |
|---|---|---|
| [`web/`](web/) | Web app: parent, staff and admin portals | React 19 + Vite + TypeScript + Tailwind |
| [`mobile/`](mobile/) | Mobile app: login + parent dashboard | React Native (Expo) + TypeScript |

Both apps talk to **athar-backend** (FastAPI), which lives in the repo `noh-rgb/ATHAR`, folder `athar-backend/`.

> ⚠️ `athar-backend` also serves an **old** web interface at `http://localhost:8000/app`.
> That is **not** this app. The web app of this repo opens at **http://localhost:5173**.

## Prerequisites

- Node.js 20+ and npm
- Python 3.12+ (for the backend)
- For the mobile app on a phone: the **Expo Go** app, phone on the same Wi-Fi as the PC

## 1. Start the backend (terminal 1, keep it open)

From the `noh-rgb/ATHAR` repo:

```powershell
cd athar-backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m app.seed          # first time only: creates the demo database
uvicorn app.main:app --reload
```

Check: http://localhost:8000/health returns `{"status":"ok"}`.

To use the mobile app from a real phone, start the backend reachable on the network instead:
`uvicorn app.main:app --reload --host 0.0.0.0`

## 2. Start the web app (terminal 2)

```powershell
cd web
copy .env.example .env.local     # first time only
npm install
npm run dev
```

Open **http://localhost:5173**.

## 3. Start the mobile app (terminal 3, optional)

```powershell
cd mobile
copy .env.example .env.local     # first time only, then edit the address (see comments in the file)
npm install
npx expo start
```

Press `w` (browser), `a` (Android emulator) or scan the QR code with Expo Go.

## Demo accounts

Password for all: `Athar2026!`

| Role | Email |
|---|---|
| Parent | `famille0002@athar.demo` |
| Case manager (staff) | `cm1@athar.demo` |
| Admin | `admin@athar.demo` |

The full list is in `athar-backend/README.md`. All data is **synthetic**.

## Troubleshooting

| Symptom | Fix |
|---|---|
| I see an old, different interface | You opened port 8000. Open **http://localhost:5173** |
| "Sign-in unavailable" | `.env.local` is missing, or `npm run dev` / `expo start` was started before creating it: restart it |
| Cannot reach the server | The backend (step 1) is not running |
| Phone cannot connect | Use the PC IP address in `mobile/.env.local` and start the backend with `--host 0.0.0.0` |
| Database error | Run `python -m app.seed` again in `athar-backend` |

## Checks

```powershell
cd web;    npm run typecheck; npm test
cd mobile; npm run typecheck; npm test
```
