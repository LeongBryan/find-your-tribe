# Find Your Colour

A playful, mobile-first icebreaker for a young adults retreat. Participants
answer ten "extremely scientific" two-option questions and are assigned one of
seven bold colour tribes. They hold their phones up and find the others in their
tribe across the room.

Built with **React + TypeScript + Vite**. Fully static — no backend, no
database, no authentication, no tracking, and no persisted state. Everything
lives in the current browser session and resets on refresh.

## How it works

- Welcome screen → ten one-at-a-time questions → full-screen colour result.
- Answers are stored only in React state (memory) for the current session.
- After submission, a colour is chosen **uniformly at random** using
  `crypto.getRandomValues()` (with a `Math.random()` fallback). The
  colour-selection function takes no arguments, so the answers cannot influence
  it. See [`src/colours.ts`](src/colours.ts).
- The result screen fills the screen with the colour, respects device safe
  areas, and attempts a Screen Wake Lock so the phone stays lit while held up.

## Local development

Requires Node.js 20+.

```bash
npm install      # install dependencies
npm run dev      # start the dev server (prints a local URL)
npm test         # run the unit + component tests once
npm run build    # type-check and produce a production build in dist/
npm run preview  # preview the production build locally
```

> The dev server and `preview` serve under the `/find-your-tribe/` base path
> (matching the GitHub Pages subpath). Use the URL Vite prints.

## Deployment (GitHub Pages)

Deployment is automated by
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

1. In the repository, go to **Settings → Pages** and set **Source** to
   **GitHub Actions**.
2. Push to `main`. The workflow installs dependencies, runs the tests, builds
   the site, and publishes `dist/` to GitHub Pages.
3. The site is served at `https://<your-user>.github.io/find-your-tribe/`.

### Configuring the base path

Vite is configured with `base: '/find-your-tribe/'` in
[`vite.config.ts`](vite.config.ts) so asset URLs resolve under the repository
subpath. If you fork or rename the repository, update that value to
`/<your-repo-name>/`.

## Project structure

```
src/
  App.tsx                 # screen state machine (welcome → quiz → result)
  colours.ts              # palette + random colour selection (no inputs)
  data/questions.ts       # the ten questions
  hooks/useWakeLock.ts    # Screen Wake Lock, degrades gracefully
  components/             # Welcome, Questionnaire, Result, AnswersSheet, ConfirmDialog
  styles.css              # mobile-first responsive styles
  *.test.ts(x)            # Vitest + Testing Library tests
```

## Accessibility & design notes

- Mobile-first, large touch targets, minimum 16px body text, high contrast.
- Colour names are always shown in large text for colour-blind participants.
- Yellow uses dark text; all other colours use white text.
- Full keyboard navigation with visible focus states and semantic HTML.
- Honours `prefers-reduced-motion` and prevents horizontal scrolling.
