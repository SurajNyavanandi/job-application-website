# Frontend Interview Guide (Rama - Recruiter Outreach)

## 1. What the App Does
The frontend is a React web app that lets a job seeker send bulk job application emails to recruiters with one click. It automatically cleans messy pasted or dragged-and-dropped emails (like `mailto:` links), checks MongoDB for duplicates before sending, previews the HTML email body, and shows past sent email history.

## 2. Libraries and Why Each Is Used
- **react / react-dom**: Builds the interactive user interface and manages UI state.
- **lucide-react**: Provides clean, lightweight icons (mail, database, paperclip, trash, etc.).
- **tailwindcss / @tailwindcss/vite**: Styles the dark-themed UI quickly using utility classes.
- **vite / @vitejs/plugin-react**: Runs the fast development server and bundles the app for production.
- **eslint**: Checks code quality and catches common React mistakes.

## 3. What Each Folder Is For
- `public/`: Static files served directly (like `favicon.svg`).
- `src/api/`: Functions that talk to the Express backend (`/api/...`).
- `src/assets/`: Global CSS (`index.css`) and Tailwind setup.
- `src/components/common/`: Reusable UI parts (`RecipientsInput`, `ResumeBanner`, `SendResultBanner`, `HistoryPanel`).
- `src/components/layout/`: Page layout components (`Header`).
- `src/pages/`: Full page views (`OutreachPage`).
- `src/routes/`: Route entry (`AppRoutes`).
- `src/context/`: Reserved for React Context if global state is added later.
- `src/hooks/`: Reserved for custom React hooks.
- `src/data/`: Reserved for static local data.
- `src/utils/`: Small helper functions (`emailParser.js` for cleaning pasted/dropped emails).
- `src/constants/`: Fixed values like the default email subject and HTML body (`emailTemplate.js`).

## 4. How Routing and Data Display Work
- `main.jsx` mounts `App.jsx`.
- `App.jsx` renders `AppRoutes.jsx`, which loads `OutreachPage.jsx`.
- On load (and every 10 seconds), `OutreachPage` calls `fetchSystemStatus()` to show MongoDB, Gmail, and resume status.
- When the user types, pastes, or drops emails into `RecipientsInput`, `extractCleanEmails()` extracts valid addresses, and a debounced effect (350ms) calls `/api/check-duplicates` to highlight new vs. already-contacted emails.

## 5. Likely Interview Questions & Short Answers
1. **How do you prevent duplicate emails from being sent?**
   Before sending, the frontend sends the parsed email list to `/api/check-duplicates` after a 350ms debounce, and the backend also double-checks MongoDB before dispatching.
2. **How do you handle messy pasted or dragged-and-dropped emails?**
   `extractCleanEmails()` in `utils/emailParser.js` strips `mailto:`, splits stuck emails, removes duplicates, and formats them with trailing `, ` on paste or drop.
3. **Why did you separate `src/api/` from components?**
   Keeping `fetch` calls in `src/api/outreachApi.js` keeps UI components clean, focused on display, and easy to maintain.
4. **How does the frontend talk to the backend during development?**
   `vite.config.js` proxies all `/api` requests from `http://localhost:5173` to `http://localhost:5000`, avoiding CORS issues in development.
5. **Why use `useMemo` for `parsedEmails`?**
   It avoids re-running the email extraction regex unless `recipientsInput` actually changes.

## 6. How to Run It
From the `client/` folder:
```bash
npm run dev
```
Or from the project root to run both client and server together:
```bash
npm run dev
```
