import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Uso el puerto 5174 para que no choque con otros proyectos de Vite
export default defineConfig({
  plugins: [react()],
  base: "./", // rutas relativas: el dist/ también funciona abriéndolo a mano
  server: { port: 5174, open: true }
});
