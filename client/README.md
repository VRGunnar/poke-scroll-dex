# Client App

Frontend for the Poke Scroll Dex project, built with React, Vite, TypeScript, Apollo Client, and Tailwind CSS.

## Scripts

- `npm run dev`: start the Vite dev server and GraphQL codegen watch process.
- `npm run build`: TypeScript project build + Vite production build.
- `npm run lint`: run ESLint.
- `npm run codegen`: regenerate GraphQL typed documents.
- `npm run test`: run Vitest in CI mode.
- `npm run test:watch`: run Vitest in watch mode.

## Test Stack

- Vitest
- jsdom
- React Testing Library
- jest-dom matchers

## Pre-PR Validation

Run this sequence before opening a pull request:

```sh
npm run codegen
npm run lint
npm run build
npm run test
```
