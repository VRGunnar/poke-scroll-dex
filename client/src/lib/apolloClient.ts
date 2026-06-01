import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";

const explicitApiUrl = import.meta.env.VITE_API_URL;
const apiOrigin = import.meta.env.VITE_API_ORIGIN ?? "http://localhost:4000";
const rawGraphqlPath = import.meta.env.VITE_GRAPHQL_PATH ?? "/graphql";
const graphqlPath = rawGraphqlPath.startsWith("/")
  ? rawGraphqlPath
  : `/${rawGraphqlPath}`;

const graphqlEndpoint =
  explicitApiUrl ?? new URL(graphqlPath, apiOrigin).toString();

const httpLink = new HttpLink({
  uri: graphqlEndpoint,
});

export const apolloClient = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
});
