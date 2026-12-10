# Math Discovery: a Socratic math tutor

A small web app for a parent and a 7th grader. It runs entirely in the browser, so it can be hosted on GitHub Pages.

**Live site:** https://capsgupta.github.io/test-kids-project-1/

It works like Khan Academy's Khanmigo activities:

1. **Hoot, the student app** (`index.html`): a sidebar of broad 7th-grade topics, plus a chat area.
   - **Learn:** ratios & proportions, percents, negative numbers, fractions & decimals, expressions & equations, geometry, statistics & probability.
   - **Chat:** help with any math question. Hoot helps her solve homework herself and never just hands over the answer.
   - **Play:** a math puzzle challenge.

   When she picks a topic, Hoot finds out what she's learning in class, or offers a few areas to pick from. Then it teaches with the Socratic method: one short question at a time, everyday examples, and letting her find her own mistakes. The chat area also has:
   - **💡 I'm stuck**: a hint. If she's stuck twice on the same point, Hoot shows a worked example of a *similar* problem.
   - **✨ I think I get it!**: Hoot asks her to explain the idea or solve a new problem.
   - **± ×**: a math symbol keyboard.
   - **⭐ Mastered:** a badge when she shows she has mastered an area. The sidebar keeps a count per topic.

   Each topic keeps its own chat, so she can switch topics and come back later. The **⋮** menu starts a fresh chat on that topic. On a phone, the topic list and the chat take turns on the screen.
2. **Parent corner** (`parent.html`):
   - Paste your Anthropic API key. It is saved only in that browser. Without a key, the app runs in demo mode with canned replies.
   - Add her name and notes, such as what class is covering, what she struggles with and what she likes. Hoot uses them in every chat.
   - Read every conversation she has had.

## Things to know

- **One device:** chats, her profile and the key are stored in the browser's local storage. Set up the Parent corner on the **same device and browser** she uses. Clearing browser data erases them.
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
| `public/index.html` | Hoot: topic sidebar and chat |
| `public/parent.html` | Parent corner |
| `public/js/topics.js` | The topic list. Edit it to add or change topics. |
| `public/js/prompts.js` | The planning prompt and the Socratic tutor system prompt. Edit these to change the tutor's style, grade level or rules. |
| `public/js/tutor.js` | Calls Claude from the browser, or uses demo replies when there is no key |
| `public/js/store.js` | Saves chats, her profile and the key in the browser's local storage |
| `public/js/mock.js` | Demo-mode replies |
| `serve.js` | Tiny local server for `npm start` (not used on GitHub Pages) |
