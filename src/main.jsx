import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.jsx";
import { ProveedorPokedex } from "./contexto/Pokedex.jsx";
import "./estilos.css";

// El proveedor envuelve a toda la app: así cualquier parte puede leer
// los favoritos, el modo shiny o la comparación sin pasar props.
createRoot(document.getElementById("raiz")).render(
  <StrictMode>
    <ProveedorPokedex>
      <App />
    </ProveedorPokedex>
  </StrictMode>
);
