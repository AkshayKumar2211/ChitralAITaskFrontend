# Chitralaifrontend

A Next.js + TypeScript frontend for the Chitrala AI project.

## Quick start

Prerequisites:
- Node.js 18+ (or a recent LTS)
- npm (or pnpm/yarn)

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
npm run start
```

Run the linter:

```bash
npm run lint
```

Open http://localhost:3000 in your browser.

## Project structure

Top-level files and folders (key items):

- `app/` — Next.js App Router pages and layouts.
	- `app/page.tsx` — main landing page.
	- `app/layout.tsx` — root layout used across pages.
	- `app/globals.css` — global styles.
	- `app/analyze/[jdId]/page.tsx` — analyze page for a JD id.
	- `app/jds/` — JD listing, create, and edit pages.
	- `app/resumes/` — resume listing and edit pages.
- `src/components/` — UI components (`AppShell.tsx`, `Button.tsx`, `Header.tsx`, etc.).
- `src/lib/` — shared library code (`api.ts`, `types.ts`).
- `public/` — static assets.
- `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `postcss.config.mjs` — project config files.

This project uses Next.js (App Router), React, TypeScript, Tailwind CSS, and SWR for data fetching.

## Scripts (from package.json)

- `dev`: starts the dev server (`next dev`).
- `build`: build the production bundle (`next build`).
- `start`: start the production server (`next start`).
- `lint`: run ESLint.

## Notes for contributors

- Add environment variables in a `.env.local` file at the project root as needed by `src/lib/api.ts` or other libs.
- Follow the existing component and folder conventions under `src/components` and `app/`.

## Where to look next

- UI components: `src/components`.
- API helpers and types: `src/lib`.
- Page layouts and routes: `app/`.

If you'd like, I can also:

- add a short development setup script,
- add example `.env.local` entries, or
- run the linter and fix minor formatting issues.

