# Poke Scroll Dex

A modern, scroll-driven Pokédex web app. Scroll to discover a random Pokémon, view their stats, and enjoy smooth, animated transitions. Built with React, Vite, TypeScript, GraphQL, and a custom Node/Express backend.

## Project log

I kept a little log, tracking my workflow, this can be found in client/public/Pokemon scroll-dex assignment log.pdf. There is also a link to be found within the PDF that links to my JIRA board. You'll require to request access however to be able to access the board.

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
cd poke-scroll-index
```

### 2. Configure environment variables

Copy the client environment example and adjust if needed:

```sh
cp client/.env.example client/.env
```

The defaults work for local development. Available variables:

| Variable            | Default                         | Description                                        |
| ------------------- | ------------------------------- | -------------------------------------------------- |
| `VITE_API_URL`      | `http://localhost:4000/graphql` | Full GraphQL endpoint URL                          |
| `VITE_API_ORIGIN`   | `http://localhost:4000`         | API origin (used when `VITE_API_URL` is not set)   |
| `VITE_GRAPHQL_PATH` | `/graphql`                      | GraphQL path (used when `VITE_API_URL` is not set) |
| `VITE_PORT`         | `5173`                          | Vite dev server port                               |

The server reads optional variables from `/server/.env`. Copy the example:

```sh
cp server/.env.example server/.env
```

| Variable                          | Default                                                                                         | Description                                                                                                                       |
| --------------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `PORT`                            | `4000`                                                                                          | Port the GraphQL server listens on                                                                                                |
| `GRAPHQL_PATH`                    | `/graphql`                                                                                      | Path for the GraphQL endpoint                                                                                                     |
| `POKEAPI_BASE_URL`                | `https://pokeapi.co/api/v2/`                                                                    | PokeAPI base URL                                                                                                                  |
| `REDIS_URL`                       | `redis://default:s87QxbBPhGkr0Xo6kSZgWooqN4QL1DTy@letter-satinwood-wax-70446.db.redis.io:10422` | Shared Redis connection URL for caching. This value is intentionally committed for this assignment so reviewers can run it as-is. |
| `POKEMON_CACHE_TTL_SECONDS`       | `604800` (7 days)                                                                               | TTL in seconds for individual Pokémon responses cached in Redis.                                                                  |
| `POKEMON_COUNT_CACHE_TTL_SECONDS` | `604800` (7 days)                                                                               | TTL in seconds for the Pokémon count cache entry.                                                                                 |
| `POKEMON_INDEX_CACHE_TTL_SECONDS` | `604800` (7 days)                                                                               | TTL in seconds for the full Pokémon ID index cached in Redis.                                                                     |
| `POKEMON_INDEX_LIMIT`             | `2000`                                                                                          | Maximum number of Pokémon fetched when building the random-pick index.                                                            |

For this assignment only, the Redis URL is intentionally public and committed so the cache works without extra setup. In a real project, this would live in a secret manager or untracked environment file.

### 3. Install dependencies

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

### 4. Run the backend server

Terminal 1:

```sh
npm run dev
```

The server will start on [http://localhost:4000](http://localhost:4000) by default.

### 5. Run the frontend client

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

This repository includes a GitHub Actions workflow at `.github/workflows/pr-ci.yml` that runs on pull requests to `master` (and on pushes to `master`).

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
  - lint
  - build
  - tests

Use this workflow as a required branch protection check so PRs can only merge when all tests and builds pass.

## Customization

- To change the GraphQL API or add new features, edit files in `/server/src`
- To update the UI or animations, edit files in `/client/src`

## License

MIT
