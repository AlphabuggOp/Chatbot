# CodeLab

CodeLab is an API-powered coding agent and in-app preview sandbox.

## Use the app

1. Start the app with `npm start` and open `http://localhost:3000`.
2. Select **API key required** in the top bar.
3. Enter an OpenAI API key and choose a model.
4. Describe the project you want the agent to build.

The key is kept in browser memory only for the current session: it is not written to local storage, project files, logs, or source code. For each generation request, it is posted over the app's same-origin `/api/chat` endpoint and used server-side solely for the OpenAI Responses API call. Generated HTML, CSS, and JavaScript run in the app's sandboxed preview.

## Run

```bash
npm start
```

`OPENAI_MODEL` may be set on the server to change the fallback model selection, but an API key entered in the app is required to generate.

## Vercel deployment

`vercel.json` routes the OpenAI endpoint to the serverless function at `api/chat.js`; the static app is served from `public/`. Import the repository into Vercel or deploy with `vercel --prod`. No API key needs to be configured in Vercel because users connect their own session-only key through Agent Settings.
