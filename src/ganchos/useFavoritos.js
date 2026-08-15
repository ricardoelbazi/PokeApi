import { useEffect, useState } from "react";
import { servidorFavoritos } from "../datos/servidorFavoritos.js";

const CAJON = "pokedex-ricardo-favoritos";

/* Los favoritos viven en localStorage (siempre) y además en el servidor
   de FastAPI (si está encendido). El servidor manda cuando responde. */

function leerDelNavegador() {
  try {
    return JSON.parse(localStorage.getItem(CAJON)) || [];
  } catch {
    return []; // si lo guardado está roto, empiezo de cero
  }
}

export function useFavoritos() {
  const [favoritos, setFavoritos] = useState(leerDelNavegador);
  const [servidorVivo, setServidorVivo] = useState(false);

  // Cada cambio se guarda en el navegador
  useEffect(() => {
    localStorage.setItem(CAJON, JSON.stringify(favoritos));
  }, [favoritos]);

  // Al abrir la app pregunto si el servidor está levantado
  useEffect(() => {
    let vivo = true;

    servidorFavoritos
      .listar()
      .then((guardados) => {
        if (!vivo) return;
        setServidorVivo(true);
        setFavoritos(guardados);
      })
      .catch(() => {
        if (vivo) setServidorVivo(false); // no está: sigo con localStorage
      });

    return () => { vivo = false; };
  }, []);

  const esFavorito = (id) => favoritos.some((f) => f.id === id);

  function alternarFavorito(pokemon) {
    if (esFavorito(pokemon.id)) {
      setFavoritos((antes) => antes.filter((f) => f.id !== pokemon.id));
      servidorFavoritos.quitar(pokemon.id).catch(() => {}); // si no hay servidor, da igual
      return;
    }

    const nuevo = { id: pokemon.id, nombre: pokemon.name };

    setFavoritos((antes) => [...antes, nuevo]);
    servidorFavoritos.agregar(nuevo).catch(() => {});
  }

  function vaciarFavoritos() {
    setFavoritos([]);
    servidorFavoritos.vaciar().catch(() => {});
  }

  return { favoritos, esFavorito, alternarFavorito, vaciarFavoritos, servidorVivo };
}
