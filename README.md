# Website Summariser

Paste a public URL and get a short AI-written summary of the page, with its key points.

Built as **Assignment 1 for Indus Net Technologies (INT.)**, styled with the INT. brand colours and type.

Built with **Angular 22** (standalone components, signals, new control flow) and **Angular Material 3**. Works on phones, tablets and desktops.

## Live Demo

🌐 **Try the application:** https://website-summary-int.netlify.app/

## Features

- URL input with validation (`https://` is added for you if you leave it out)
- Reads the visible text of any public web page
- AI summary: a title, a 2–4 sentence summary and 3–5 key points
- The summary types itself out like the AI is writing it, with a **Show all** button to skip ahead (turned off if your system asks for reduced motion)
- **Recent summaries:** the last 20 summaries are saved in your browser. Click one to reopen it instantly with no new API calls, remove single entries, or **Clear all** (with Undo)
- One-click example links ("Try one") to see it working right away
- Loading indicator that shows each step ("Reading the page…", then "Generating summary…")
- Clear error messages for an invalid key, rate limits, unreachable pages and network failures, with a **Try again** button
- Copy the summary to the clipboard, or open the source page
- Responsive layout: on small screens the form stacks and spacing tightens

## How it works

```
URL ──► Jina Reader (r.jina.ai) ──► page text ──► Groq LLM ──► JSON summary ──► Material card
```

1. **Fetching the page.** A browser can't fetch most websites directly because of CORS. The app calls [Jina Reader](https://jina.ai/reader) (`https://r.jina.ai/<url>`) instead. Jina fetches the page on its servers and returns clean readable text with menus and scripts removed. It needs no API key.
2. **Summarising.** The text, capped at 12,000 characters, goes to the [Groq](https://console.groq.com) chat completions API (OpenAI-compatible) with JSON mode turned on.
3. **Displaying.** The JSON reply is checked, then shown in a Material card styled as an INT. letterhead.
4. **Saving.** The summary is added to the history list in `localStorage`, so it survives a page reload. It never leaves your browser.

## Setup

**You need:** Node.js 20.19 or newer, and a free Groq API key from https://console.groq.com/keys

```bash
git clone <repo-url>
cd website-summariser
npm install

# Create your local environment file (it's git-ignored)
cp src/environments/environment.example.ts src/environments/environment.ts
# then open src/environments/environment.ts and paste your Groq API key

npm start
```

Open http://localhost:4200.

| Command | What it does |
|---|---|
| `npm start` | Run the dev server |
| `npm run build` | Production build to `dist/` |
| `npm test` | Run unit tests (Vitest) |

To use a different model, change `groqModel` in `environment.ts`. Any chat model listed at https://console.groq.com/docs/models works.

## Project structure

```
src/
├── environments/
│   └── environment.example.ts      # template for the API key and model
└── app/
    ├── app.ts / .html / .scss      # page shell, holds state in signals
    ├── app.config.ts               # HttpClient and Material icon setup
    ├── services/
    │   ├── summariser.service.ts   # Jina and Groq API calls, parsing, error messages
    │   ├── summariser.service.spec.ts
    │   ├── history.service.ts      # saved summaries in localStorage
    │   └── history.service.spec.ts
    └── components/
        ├── url-form/               # URL input, submit button, example links
        ├── summary-card/           # summary result card with the typewriter effect
        └── history-list/           # "Recent summaries" list
src/styles.scss                     # INT. brand colours, Material theme, shared styles
```

**Design choices**

- **Signals for state.** A single `status` signal (`idle → fetching → summarising → done | error`) drives the whole UI. No state library is needed for one screen.
- **The API layer lives in one service.** Components never touch `HttpClient` directly.
- **Smart and presentational components.** `App` holds the state. `UrlForm`, `SummaryCard` and `HistoryList` only take inputs and emit outputs.
- **History in `localStorage`.** It needs no backend or login, and bad or hand-edited saved data is ignored instead of breaking the app.
- **Pure helpers, easy to test.** URL clean-up, reply parsing, error messages and the history rules are plain functions with unit tests.

Every source file starts with a short comment that says what it does and why.
- **No backend.** Jina Reader and Groq both allow browser requests (CORS), so the app is pure Angular.

## How AI was used

**In the app**
- An LLM (`openai/gpt-oss-120b` on Groq) writes the summary. The system prompt asks for strict JSON (`title`, `summary`, `keyPoints`) and tells the model to ignore navigation, ads and cookie banners. `response_format: json_object` makes sure the reply parses, and `temperature: 0.3` keeps summaries factual and consistent.

## Limitations and next steps

- **History is per browser.** It is stored in `localStorage`, so it doesn't sync across devices, and only the last 20 summaries are kept.
- **The API key runs in the browser.** That's fine for a local demo, but anyone using the deployed app could read the key. For production, move the Groq call behind a small backend or serverless function.
- **Long pages are cut off at 12,000 characters.** Chunking the text and summarising each chunk would cover the whole page.
- **Jina Reader's free tier is rate-limited.** Pages behind a login can't be read.

## Submission Links

- **Live Application:** https://website-summary-int.netlify.app/
- **GitHub Repository:** https://github.com/PoorvaAdhikary09/Int-Assignment-1
- **Demo Video:** https://drive.google.com/file/d/1e6VZ-E6QSWvmML1InVn6h4I65JzXz6Bf/view?usp=sharing
