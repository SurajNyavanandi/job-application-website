# Rama — Recruiter Outreach

A full-stack bulk email outreach tool built with React, Express, MongoDB, and Nodemailer. It lets you paste or drag-and-drop recruiter emails, automatically strips `mailto:` and duplicates, attaches your resume, and saves outreach history in MongoDB.

## How Frontend and Backend Connect
```text
Browser → React (Vite on :5173) → /api proxy → Express Server (:5000) → MongoDB & Gmail SMTP
```
- The React frontend runs on `http://localhost:5173`.
- Vite proxies all `/api/*` requests to the Express backend on `http://localhost:5000`.
- The Express server validates requests, checks MongoDB for duplicates, attaches the resume from `resume/`, and sends emails through Nodemailer.

## How to Run Both
1. Make sure MongoDB is running locally (or provide a MongoDB Atlas URI).
2. Configure `.env` in `server/.env` (or project root `.env`) using `server/.env.example` as a guide.
3. Put your resume PDF/DOCX inside the `resume/` folder.
4. Run both client and server together from the project root:
```bash
npm run dev
```

Or run them separately:
- Backend: `npm run server` (runs `server/src/server.js` on port `5000`)
- Frontend: `npm run client` (runs Vite on port `5173`)

## Environment Variables
- `PORT`: Port for the Express server (default: `5000`).
- `MONGODB_URI` (or `MONGO_URI`): MongoDB connection string used by Mongoose.
- `EMAIL`: Gmail address used to send outreach emails.
- `PASSKEY`: Google App Password for authenticating Nodemailer with Gmail.
- `VITE_API_BASE_URL` (optional, in `client/.env`): Base path for API calls (default: `/api`).
