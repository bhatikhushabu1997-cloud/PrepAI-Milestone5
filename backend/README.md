# PrepAI Backend

## Setup
1. `cd backend`
2. `npm install`
3. Copy `.env.example` to `.env` and set MongoDB URL, JWT secret, Groq API key.
4. `npm run dev`

API base: `http://localhost:4000/api`

## Routes
- Auth: POST `/auth/register`, POST `/auth/login`, GET `/auth/me`
- Documents: POST `/documents/upload` (multipart field `document`), GET `/documents/view`, DELETE `/documents/delete/:id`
- Chats: POST `/chats/chat`, GET `/chats/history`, GET `/chats/:id`, DELETE `/chats/:id`
- Flashcards: POST `/flashcards/generate`, GET `/flashcards/view`, PATCH `/flashcards/:id/card`
- Quizzes: POST `/quizzes/generate`, GET `/quizzes/view`, GET `/quizzes/:id`, POST `/quizzes/:id/submit`
- Plans: POST `/plans/generate`, GET `/plans/view`, PATCH `/plans/:id`, DELETE `/plans/:id`
- Voice: POST `/voice/ask`

All user data routes require `Authorization: Bearer <token>`.
