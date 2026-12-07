# Backend Interview Guide (Rama - Recruiter Outreach)

## 1. What the API Does
The backend is an Express REST API that checks system readiness, detects the resume file in `resume/`, checks MongoDB for duplicate emails, sends bulk emails with the resume attached via Gmail (Nodemailer), and manages sent email history.

## 2. Main Endpoints
- `GET /api/status` — Returns MongoDB connection status, email config status, detected resume info, and total sent count.
- `POST /api/check-duplicates` — Checks which recipient emails have already been contacted in MongoDB.
- `POST /api/send-bulk` — Validates input, skips duplicates, attaches the resume, sends emails sequentially with a 700ms delay, and logs results in MongoDB.
- `GET /api/history` — Returns the latest 100 email logs from MongoDB.
- `DELETE /api/history/:id` — Deletes a log entry by ID so that recruiter can be contacted again if needed.

## 3. Libraries and Why Each Is Used
- **express**: Handles HTTP routing, middleware, and JSON request/response parsing.
- **mongoose**: Connects to MongoDB and defines the `EmailLog` schema for storing outreach history.
- **nodemailer**: Connects to Gmail SMTP to send HTML and plain-text emails with PDF/DOCX attachments.
- **cors**: Enables Cross-Origin Resource Sharing for API requests.
- **dotenv**: Loads sensitive credentials (`EMAIL`, `PASSKEY`, `MONGODB_URI`) from `.env`.

## 4. Request Flow
`Route` (`routes/outreachRoutes.js`) → `Validator` (`validators/outreachValidator.js`) → `Controller` (`controllers/outreachController.js`) → `Service` (`services/outreachService.js`) → `Model` (`models/EmailLog.js`) → `MongoDB` → `JSON Response`

## 5. Where Validation and Error Handling Happen
- **Validation**: `server/src/validators/outreachValidator.js` checks required fields (`subject`, `body`, valid emails, `id`) before the controller runs.
- **Error Handling**: Controllers forward errors with `next(err)` to the centralized `errorHandler` middleware in `server/src/middlewares/errorHandler.js`, which sends consistent JSON errors using `ApiError`.
- **Authentication**: This is a personal local outreach tool, so it uses Gmail App Password credentials from `.env` rather than user login accounts.

## 6. Likely Interview Questions & Short Answers
1. **Why do you separate controllers and services?**
   Controllers only handle HTTP requests and responses, while services hold the business logic, Nodemailer calls, and MongoDB queries so each file has one job.
2. **How do you prevent spamming or getting blocked by Gmail?**
   The service sends emails one by one with a 700ms pause (`sleep(700)`) between each email instead of firing all at once.
3. **What happens if MongoDB is disconnected?**
   The app still reports status cleanly (`mongoConnected: false`) and allows sending without crashing, while skipping duplicate checks and history logging.
4. **How are resumes attached automatically?**
   `resumeService.js` scans the `resume/` folder for `.pdf`, `.docx`, or `.doc` files and attaches the first match to every outgoing email.
5. **How do you handle errors cleanly across all routes?**
   Custom `ApiError` objects carry HTTP status codes and are caught by one central `errorHandler` middleware in `app.js`.

## 7. How to Run It
From the `server/` folder:
```bash
npm run dev
```
Or from the project root:
```bash
npm run server
```
