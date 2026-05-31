# Poke Scroll Dex

A modern, scroll-driven Pokédex web app. Scroll to discover a random Pokémon, view their stats, and enjoy smooth, animated transitions. Built with React, Vite, TypeScript, GraphQL, and a custom Node/Express backend.

## Features

- Scroll or use buttons to explore random Pokémon
- Animated card transitions (responsive for all devices)
- Pokémon stats, sprites, and type badges
- Fast, modern UI with Framer Motion and Tailwind CSS
- Powered by a custom GraphQL API

## Getting Started

### Prerequisites

- Node.js (v20+ recommended)
- npm (comes with Node.js)

### 1. Clone the repository

```sh
git clone https://github.com/VRGunnar/poke-scroll-index.git
cd poke-scroll-dex
```

### 2. Install dependencies

I would advise to open 2 terminals, split view is always easy. One terminal for your client side, one terminal for your server side.
Terminal 1:

```sh
cd server
npm install
```

Terminal 2:

```sh
cd client
npm install
```

### 3. Run the backend server

Terminal 1:

```sh
npm run dev
```

The server will start on [http://localhost:4000](http://localhost:4000) by default.

### 4. Run the frontend client

Terminal 2:

```sh
npm run dev
```

The app will be available at [http://localhost:5173](http://localhost:5173) (or as shown in your terminal).

## Development

- The client is a Vite + React + TypeScript app in `/client`
- The server is a Node.js + Express + Apollo GraphQL API in `/server`
- Code generation for GraphQL types is handled via `npm run codegen` in `/client`
- Styling uses Tailwind CSS

## Testing

Run tests in separate terminals for backend and frontend:

Backend (`/server`):

```sh
npm test
```

Frontend (`/client`):

```sh
npm run test
```

Useful validation commands before opening a PR:

Backend (`/server`):

```sh
npm run build
npm test
```

Frontend (`/client`):

```sh
npm run codegen
npm run lint
npm run build
npm run test
```

## CI Workflow

This repository now includes a GitHub Actions workflow at `.github/workflows/pr-ci.yml` that runs on pull requests to `main` (and on pushes to `main`).

The workflow:

- Runs client checks on Node 20 and 22:
  - install
  - GraphQL code generation
  - generated file consistency check
  - lint
  - build
  - tests
- Runs server checks on Node 20 and 22:
  - install
  - build
  - tests

Use this workflow as a required branch protection check so PRs can only merge when all tests and builds pass.

## Customization

- To change the GraphQL API or add new features, edit files in `/server/src`
- To update the UI or animations, edit files in `/client/src`

## License

MIT

TESTING NEW WORKFLOW