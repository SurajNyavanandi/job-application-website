# Project Overview — Rama (Recruiter Outreach)

## 1. Project Name and Purpose
**Rama (Recruiter Outreach)** is a bulk job-application email dispatcher. It helps a developer send tailored outreach emails with an attached resume to multiple recruiters while preventing accidental duplicate emails.

## 2. Project Type and Why
**DYNAMIC (React + Express + MongoDB)**.
The React frontend collects recipients and email content, the Express backend sends real emails via Gmail SMTP and scans the local `resume/` folder, and MongoDB stores sent/failed email logs for deduplication and history tracking.

## 3. Full Tech Stack
### Frontend (`client/`)
- **React 19**: Builds the interactive UI and manages state.
- **Vite 8**: Fast development server with `/api` proxy and production bundler.
- **Tailwind CSS 4**: Utility-first styling for the dark UI.
- **Lucide React**: Clean SVG icons across the interface.

### Backend (`server/`)
- **Node.js & Express 5**: REST API server and routing layer.
- **Mongoose 9**: MongoDB ODM for defining `EmailLog` and querying history.
- **Nodemailer 10**: Sends HTML + plain-text emails with attachments over Gmail SMTP.
- **CORS**: Enables cross-origin API requests.
- **Dotenv**: Loads environment variables from `.env`.

### Tooling
- **Concurrently**: Runs the backend and frontend together with one `npm run dev` command.
- **ESLint**: Lints React code for bugs and best practices.

## 4. Where Data Is Stored
- **MongoDB (`EmailLog` collection)**: Stores every sent or failed email (`email`, `subject`, `bodyPreview`, `resumeAttached`, `sentAt`, `status`, `error`).
- **Local `resume/` folder**: Stores the resume file (`.pdf`, `.docx`, or `.doc`) automatically attached to outgoing emails.

## 5. Folder Structure
- `client/`: React + Vite frontend (`api/`, `assets/`, `components/`, `constants/`, `pages/`, `routes/`, `utils/`).
- `server/`: Express + MongoDB backend (`config/`, `controllers/`, `middlewares/`, `models/`, `routes/`, `services/`, `utils/`, `validators/`).
- `resume/`: Folder watched by the backend for the resume attachment.
- `docs/`: Extra project documentation.

## 6. Setup Steps
1. Place your resume file inside `resume/`.
2. Copy `server/.env.example` to `server/.env` (or keep `.env` in root) and set `EMAIL`, `PASSKEY`, and `MONGODB_URI`.
3. Install dependencies if needed (`npm install` at root or inside `client/` and `server/`).
4. Start the app with `npm run dev` and open `http://localhost:5173`.

## 7. Deployment Options
- **Frontend**: Build `client/` with `npm run build` (`client/dist`) and deploy to Vercel, Netlify, or serve statically.
- **Backend**: Deploy `server/` to Render, Railway, or a VPS with MongoDB Atlas and Gmail App Password environment variables configured.
