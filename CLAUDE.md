# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A single-page React 18 + TypeScript treasure-hunt game built with Vite (originally exported from Figma Make). Three chests are shown; one holds treasure (+$100), the others a skeleton (-$50). The game ends when the treasure is found or all chests are open.

## Commands

```bash
npm install
npm run dev     # Vite dev server on http://localhost:3000 (auto-opens browser)
npm run build   # Production build to ./build (not ./dist)
```

There is no test runner, linter, or `tsconfig.json` configured. Vite (SWC plugin) transpiles TypeScript without type-checking, so type errors will not fail the build.

## Architecture

- **All game logic and UI live in [src/App.tsx](src/App.tsx)** — state (`boxes`, `score`, `gameEnded`), `initializeGame` (randomly places the treasure), `openBox` (scores and detects game end inside the `setBoxes` updater), and the rendering with `motion/react` animations.
- Entry: [index.html](index.html) → [src/main.tsx](src/main.tsx) → `App`, importing [src/index.css](src/index.css).
- Static assets are imported as ES modules: images in [src/assets/](src/assets/) (closed/opened/skeleton chest, `key.png`), sounds in [src/audios/](src/audios/). `src/results/` holds reference screenshots, not runtime assets. Asset sources are credited in [Attributions.md](Attributions.md).
- [src/components/ui/](src/components/ui/) is a shadcn/ui component library (Radix + `class-variance-authority`, `cn()` helper in `ui/utils.ts`). Most components are unused; only `Button` is used by `App`.

## Styling gotcha

[src/index.css](src/index.css) is **pre-compiled Tailwind v4 output** — Tailwind itself is not installed and there is no PostCSS/Tailwind build step. Only utility classes that already exist in `index.css` will work; adding a new Tailwind class in JSX will silently have no effect. For new styles, either use classes already present (grep `index.css`), inline styles, or add plain CSS. [src/styles/globals.css](src/styles/globals.css) (theme tokens) is not imported anywhere.

## Vite config notes

[vite.config.ts](vite.config.ts) contains version-pinned aliases (e.g. `'sonner@2.0.3': 'sonner'`) so Figma-exported imports with version suffixes resolve, plus `@` → `./src`.
