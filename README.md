# InterviewPrep AI

**InterviewPrep AI** is a full-stack mock interview web application built as an internship portfolio project. Users can generate tailored interview questions, practice in a text-based session, and receive structured AI feedback on their performance.

## Features

- **Custom interviews** — Configure role, seniority, tech stack, and question count
- **AI question generation** — Powered by Google Gemini (with offline fallbacks)
- **Text-based practice** — Chat-style mock interview experience
- **Structured feedback** — Scores across communication, technical skills, problem solving, and more
- **Dashboard** — Track your sessions and explore sample interviews
- **Mock authentication** — Local demo sign-up and sign-in (no external auth provider)
- **Responsive UI** — Works on mobile and desktop

## Tech stack

- [Next.js 15](https://nextjs.org/) (App Router, Server Actions)
- [React 19](https://react.dev/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Google Gemini](https://ai.google.dev/) via Vercel AI SDK
- [Zod](https://zod.dev/) for schema validation
- In-memory mock database (no cloud backend required)

## Getting started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
npm install
```

### Environment variables

Copy the example file and add your Gemini API key:

```bash
copy .env.local.example .env.local
```

Open `.env.local` in the project root and set:

```env
GOOGLE_GENERATIVE_AI_API_KEY=your_key_here
```

Get a free API key from [Google AI Studio](https://aistudio.google.com/apikey).

The app runs without a key using built-in fallback questions and replies.

### Run locally

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

### Production build

```bash
npm run build
npm start
```

## Project structure

```
app/
  (auth)/          Sign-in and sign-up pages
  (root)/          Dashboard, interview flow, feedback
  api/interview/   Gemini-backed generate & chat routes
components/        UI components
lib/
  ai/              Gemini integration and fallbacks
  mock/            In-memory auth and data store
  actions/         Server actions
constants/         Shared schemas and config
public/            Static assets
```

## Usage flow

1. Open the dashboard (guest mode works without signing in).
2. Go to **New interview** and fill out the form.
3. Start the text interview and answer the AI’s questions.
4. Click **End & Get Feedback** to view your score breakdown.

## License

This project is for educational and portfolio purposes.
