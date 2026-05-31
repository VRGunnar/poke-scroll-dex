import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ApolloProvider } from "@apollo/client/react";
import { apolloClient } from "./lib/apolloClient";
import "./index.css";
import App from "./App.tsx";
import { MotionConfig } from "framer-motion";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ApolloProvider client={apolloClient}>
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
    </ApolloProvider>
  </StrictMode>,
);
