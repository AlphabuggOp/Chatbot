# CodeLab

An API-powered coding and preview sandbox chatbot with a glassmorphism UI.

## Run locally

```bash
export OPENAI_API_KEY="your_key_here"
# Optional: export OPENAI_MODEL="gpt-4.1-mini"
npm start
```

Then open `http://localhost:3000`.

The OpenAI key is read only by `server.mjs`; it is never delivered to the browser. The app calls its own relative `/api/chat` endpoint, which generates an `index.html`, `style.css`, and `app.js` project for the isolated live preview.

Without `OPENAI_API_KEY`, CodeLab uses a small local demo generator so that the UI remains explorable.
