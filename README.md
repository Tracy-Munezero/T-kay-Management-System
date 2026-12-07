# School Final Project

This starter uses React, JavaScript, and Vite.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Use `npm run build` to generate a production build in `dist/` and `npm run preview` to preview that build.

## Project structure

- `src/main.jsx` mounts the React application.
- `src/App.jsx` is the root component.
- `src/pages/` holds page-level components. Start with `HomePage.jsx`.
- `src/components/` holds reusable UI components.
- `src/styles/` holds the global stylesheet.

## Vercel

Import the repository into Vercel and select the repository root as the Root Directory. Use Node.js 24.x and set the Production Branch to `main`. The checked-in `vercel.json` sets the Vite preset, installs with `npm ci`, builds with `npm run build`, and publishes `dist/`.

The SPA rewrite serves the application's entry point for direct links and refreshes on routes such as `/admin/profile`. No environment variables are required.
