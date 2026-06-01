# poke-scroll-index Server

Backend for the Poke Scroll Dex project, built with Apollo Server, TypeScript, and RESTDataSource for PokeAPI.

## Scripts

- `npm run dev`: start the dev server with auto-reload
- `npm run build`: TypeScript build (outputs to dist/)
- `npm run start`: run the production build
- `npm run test`: run Vitest in CI mode
- `npm run test:watch`: run Vitest in watch mode

## Test Stack

- Vitest
- Apollo Server testing utilities

## Pre-PR Validation

Run this sequence before opening a pull request:

```sh
npm run lint
npm run build
npm run test
```

## Project Structure

```
server/
  src/
    datasources/         # RESTDataSource for PokeAPI
    helpers/             # Utility functions
    lib/                 # library setups (such as Redis)
    modules/             # GraphQL schema's and resolvers
    types/               # TypeScript type definitions
    schema.graphql       # Base GraphQL Types
    index.ts             # Apollo Server setup
  package.json           # Project metadata and scripts
  tsconfig.json          # TypeScript configuration
  vitest.config.ts       # Vitest test configuration
```

## GraphQL API

- Main schema: `src/schema.graphql`
- Additional types: `src/modules/pokemon/pokemon.graphql`
- Resolvers: `src/modules/pokemon/pokemon.resolvers.ts`

## CI/CD

- PRs are gated by a GitHub Actions workflow that runs lint, build, and all tests on Node 20 and 22.
- Redis is intentionally not required for the default PR test job.

## Redis Note

The repository intentionally includes a shared Redis URL for this assignment. That is only acceptable here because the Redis instance is dedicated to the assignment and meant to be public for evaluation. In a normal project, move it to secrets or a private environment file.

## Contributing

- Please lint and test your code before submitting a PR.
- Ensure all tests pass and no dead code remains.

---

For more details, see the main project [README.md](../README.md).
