# Explorable

Interactive explanations across computer science, mathematics, probability, physics, logic, and systems. Open a lesson, poke the live model, solve the challenge, then keep the takeaway.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run typecheck
```

## Deploy

The app is a Vite SPA. `vercel.json` rewrites every path to `index.html` so routes such as `/lesson/hash-tables` resolve on Vercel.
