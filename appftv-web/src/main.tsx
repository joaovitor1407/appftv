import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

// 1. Importe o ApolloProvider e o cliente que criamos
import { ApolloProvider } from "@apollo/client/react";
import { client } from "./services/apollo";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* 2. Envolva o App com o ApolloProvider passando o client */}
    <ApolloProvider client={client}>
      <App />
    </ApolloProvider>
  </StrictMode>,
);
