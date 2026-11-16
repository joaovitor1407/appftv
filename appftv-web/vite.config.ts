import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path"; // Se precisar, ou apenas use os aliases abaixo
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      // Força o Apollo a enxergar a mesma instância do React da aplicação
      react: path.resolve(__dirname, "./node_modules/react"),
      "react-dom": path.resolve(__dirname, "./node_modules/react-dom"),
    },
  },
});
