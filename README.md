# Math Discovery: a Socratic math tutor

A small web app for a parent and a 7th grader. It runs entirely in the browser, so it can be hosted on GitHub Pages.

**Live site:** https://capsgupta.github.io/test-kids-project-1/

1. **Parent Corner** (`index.html`):
   - Paste your Anthropic API key once. It is saved only in that browser. Without a key, the app runs in demo mode with canned replies.
   - Type a math concept, such as "ratios and proportions" or "why dividing by a fraction flips it". You can add the student's name and notes ("nervous about word problems, loves soccer").
   - Claude writes a private teaching plan with prerequisite checks, a discovery path, likely misconceptions and a mastery check. Then you get the lesson link.
2. **Lesson** (`learn.html?id=…`): the student chats with an owl tutor 🦉. The tutor teaches only with the Socratic method. It asks one short question at a time and never lectures or hands over the answer. It uses everyday examples and lets her find her own mistakes. Each lesson also has:
   - **💡 I'm stuck**: the tutor gives a smaller question or simpler example, not the answer.
   - **✨ I think I get it!**: the tutor asks her to explain the idea or solve a new problem.
   - A row of math symbol buttons (× ÷ − ² √ π …).
   - A celebration once she has shown mastery.
3. You can **review** each conversation and the teaching plan later from the Parent Corner.

## Things to know

- **One device:** lessons and the key are stored in the browser's local storage. Create the lesson and let her learn on the **same device and browser**. Clearing browser data erases them.
- **Your API key** is never in the code or on GitHub. It is saved in that browser only, and it is sent only to Anthropic. Anyone using that browser could find it in the developer tools, so set a monthly spend limit for the key at platform.claude.com.
- It uses the `claude-opus-5-5` model with server-side refusal fallback enabled. The Anthropic SDK is loaded from the jsDelivr CDN.

## Deploying

`.github/workflows/pages.yml` publishes the `public/` folder to GitHub Pages on every push to `main`. Make changes on a separate branch and merge them into `main` with a pull request. In the repo's **Settings → Pages**, **Source** must be set to **GitHub Actions**.

## Run it locally (optional)

```bash
npm install
```
```bash
npm start
```

Then open http://localhost:3000.

## Files

| File | What it does |
|---|---|
| `public/index.html` | Parent Corner |
| `public/learn.html` | Student chat |
| `public/js/prompts.js` | The planning prompt and the Socratic tutor system prompt. Edit these to change the tutor's style, grade level or rules. |
| `public/js/tutor.js` | Calls Claude from the browser, or uses demo replies when there is no key |
| `public/js/store.js` | Saves lessons and the key in the browser's local storage |
| `public/js/mock.js` | Demo-mode replies |
| `serve.js` | Tiny local server for `npm start` (not used on GitHub Pages) |
