# NoteVault Backend

NoteVault is a college notes platform for first-year engineering students. This backend provides authentication, subject seeding, notes upload and approval, live demand tracking, todos, search, admin analytics, and the VaultAI study assistant.

## Requirements

- Node.js 18+
- MongoDB
- Redis
- Cloudinary account
- Email SMTP credentials
- Anthropic and/or OpenAI API key

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment file and fill every required value:

```bash
cp .env.example .env
```

3. Start the API:

```bash
npm run dev
```

The server validates critical environment variables on startup, connects to MongoDB and Redis, configures Cloudinary, seeds the exact 20 subjects when the collection is empty, seeds the live tracker, and emits Socket.IO tracker updates every 10 seconds.

## Main Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `POST /api/auth/verify-otp`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `GET /api/subjects`
- `GET /api/subjects/:code`
- `GET /api/subjects/:code/notes`
- `POST /api/notes/upload`
- `GET /api/notes`
- `GET /api/notes/:id`
- `PUT /api/notes/:id/like`
- `GET /api/notes/:id/download`
- `DELETE /api/notes/:id`
- `PATCH /api/notes/:id/approve`
- `GET /api/tracker/live`
- `GET /api/tracker/history/:subjectCode`
- `GET /api/todos`
- `POST /api/todos`
- `PATCH /api/todos/:id`
- `DELETE /api/todos/:id`
- `GET /api/todos/stats`
- `GET /api/search`
- `GET /api/admin/stats`
- `GET /api/admin/notes/pending`
- `GET /api/admin/users`
- `GET /api/admin/chatbot/stats`
- `GET /api/admin/chatbot/feedback`
- `GET /api/admin/chatbot/popular-questions`
- `POST /api/chatbot/message`
- `GET /api/chatbot/history/:sessionId`
- `DELETE /api/chatbot/history/:sessionId`
- `POST /api/chatbot/feedback`
- `GET /api/chatbot/suggestions`
- `POST /api/chatbot/summarize`
- `POST /api/chatbot/flashcards`
- `POST /api/chatbot/quiz`

## Frontend

The frontend is intentionally a single vanilla `index.html` file at the workspace root. It can be opened directly in a browser and includes the warm NoteVault dashboard, responsive navigation, subject grid, simulated live tracker, localStorage todo planner, recent notes, dark mode, and VaultAI chat widget.

## Production Notes

- Keep `CLIENT_URL` locked to the deployed frontend origin.
- Use HTTPS in production so the refresh cookie remains secure.
- Use Redis persistence for tracker and chat memory resilience.
- Create at least one admin user manually or through a protected operations script.
- Cloudinary upload limits are enforced at 20 MB with server-side MIME validation.
