# PrepAI — Milestone 5 Final Capstone

Exam Prep Companion: a multi-user learning platform where learners upload study PDFs, ask grounded questions, generate flashcards and quizzes, use voice input/output, and create AI study plans.

## Project structure
- `backend/` — Express API, MongoDB models, separate controllers/routes, JWT middleware, PDF processing, Groq integration.
- `frontend/` — Next.js app router, Tailwind UI, Axios API layer, context-based auth.

## Local setup
### Backend
```bash
cd backend
npm install
copy .env.example .env
# Fill MONGODB_URL, JWT_SECRET and GROQ_API_KEY
npm run dev
```
### Frontend
```bash
cd frontend
npm install
copy .env.local.example .env.local
npm run dev
```
Frontend: http://localhost:3000 — Backend: http://localhost:4000

## Implemented feature modules
- JWT + bcrypt registration/login and protected API routes.
- Per-user document, chat, flashcard, quiz and study-task queries.
- PDF upload, file validation, text extraction, chunking and source/page metadata.
- PDF-grounded chat with citations and an honest no-match fallback.
- Zod-validated flashcard and quiz JSON generation.
- Quiz submission, score and attempt history.
- Voice question input using browser SpeechRecognition and spoken output using browser SpeechSynthesis.
- AI-generated dated study tasks, plus task completion/edit/delete APIs.

## Important engineering notes / remaining production work
This is a runnable capstone starter, not a production-certified deployment. The included RAG retrieval uses lexical chunk scoring to keep local setup simple; replace it with ChromaDB/Pinecone vector embeddings and similarity search to satisfy the full vector-store requirement. PDF parser currently stores page metadata at chunk level with a baseline page value; use page-by-page extraction for exact page citations. Chat endpoint returns a complete response (not token streaming); add Vercel AI SDK or SSE streaming for the streaming requirement. Browser speech APIs provide a working voice fallback; integrate Whisper transcription and a dedicated TTS provider for the exact Whisper/TTS requirement. Study planner returns tool-call transparency metadata and creates multiple dated tasks; extend with explicit model function-calling for separate create/update/get/quiz tools. Add AI endpoint rate limiting, secure HttpOnly refresh-token cookies, robust validation, automated tests, and deployment configuration before public launch.

## Security
- Never commit `.env` or `.env.local`.
- Use strong JWT_SECRET values.
- All learner-owned resources are queried with authenticated user ID.
- Uploads are restricted to PDF and 10 MB.

## Cost / model notes
Groq is used as the inference provider via the Groq SDK and configurable `GROQ_MODEL`. Approximate per-session cost depends on the selected model/provider pricing, prompt size, retrieved context and response length; check current provider pricing before publishing a cost estimate. Context is limited and retrieval returns up to five chunks to control token usage.

## Demo checklist
Register two accounts, upload different PDFs to each, verify isolation, ask a grounded question, ask an out-of-document question, generate flashcards and a quiz, submit a quiz, use voice mode, and generate a seven-day plan.

## Submission checklist
- [ ] Deploy frontend and backend
- [ ] Set production environment variables
- [ ] Publish GitHub repository
- [ ] Make 25 meaningful commits across feature branches
- [ ] Merge at least 3 pull requests
- [ ] Record 2–3 minute demo
- [ ] Add live URL, demo URL, two test accounts and architecture diagram
