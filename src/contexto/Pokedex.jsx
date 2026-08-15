import { createContext, useContext, useEffect, useState } from "react";
import { useFavoritos } from "../ganchos/useFavoritos.js";

/* Contexto de la aplicación.

   Sin esto tendría que ir pasando `shiny`, `favoritos` y `comparacion`
   por props desde App hasta la última tarjeta. Con el contexto cada
   componente pide lo que necesita con usePokedex(). */

const ContextoPokedex = createContext(null);

export function ProveedorPokedex({ children }) {
  const [shiny, setShiny] = useState(false);
  const [comparacion, setComparacion] = useState([]);
  const [tema, setTema] = useState(() => localStorage.getItem("tema-pokedex") || "claro");

  const favoritos = useFavoritos();

  useEffect(() => {
    document.documentElement.dataset.tema = tema;
    localStorage.setItem("tema-pokedex", tema);
  }, [tema]);

  const enComparacion = (id) => comparacion.some((p) => p.id === id);

  function alternarComparacion(pokemon) {
    setComparacion((antes) => {
      if (antes.some((p) => p.id === pokemon.id)) {
        return antes.filter((p) => p.id !== pokemon.id);
      }

      // Solo caben dos: el nuevo empuja fuera al más antiguo
      return antes.length < 2 ? [...antes, pokemon] : [antes[1], pokemon];
    });
  }

  const valor = {
    shiny,
    alternarShiny: () => setShiny((s) => !s),

    tema,
    alternarTema: () => setTema((t) => (t === "oscuro" ? "claro" : "oscuro")),

    comparacion,
    enComparacion,
    alternarComparacion,
    vaciarComparacion: () => setComparacion([]),

    ...favoritos
  };

  return <ContextoPokedex.Provider value={valor}>{children}</ContextoPokedex.Provider>;
}

export function usePokedex() {
  const valor = useContext(ContextoPokedex);

  if (!valor) {
    throw new Error("usePokedex solo funciona dentro de <ProveedorPokedex>.");
  }

  return valor;
}
