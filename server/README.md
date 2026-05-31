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
    schema/              # GraphQL schema and resolvers
    types/               # TypeScript type definitions
  package.json           # Project metadata and scripts
  tsconfig.json          # TypeScript configuration
  vitest.config.ts       # Vitest test configuration
```

## GraphQL API

- Main schema: `src/schema/schema.graphql`
- Additional types: `src/schema/pokemon/pokemon.graphql`
- Resolvers: `src/schema/pokemon/pokemon.resolvers.ts`

## CI/CD

- PRs are gated by a GitHub Actions workflow that runs lint, build, and all tests on Node 20 and 22.

## Contributing

- Please lint and test your code before submitting a PR.
- Ensure all tests pass and no dead code remains.

---

For more details, see the main project [README.md](../README.md).
