import { useCallback, useEffect, useState } from "react";

/* ============================================================
   Mi gancho (hook) propio para pedir datos.
   Lo usan la rejilla, el buscador, la ficha y las evoluciones.

   Devuelve { datos, cargando, fallo, reintentar }.
   Si la url es null no pide nada (por ejemplo, buscador vacío).
   ============================================================ */

function traducirFallo(error) {
  if (error instanceof TypeError) {
    return "No se pudo hablar con la PokéAPI. Comprueba tu conexión a internet.";
  }
  return error.message;
}

async function pedirJson(url, senal) {
  const respuesta = await fetch(url, { signal: senal });

  if (respuesta.status === 404) {
    throw new Error("No existe ningún Pokémon con ese nombre o número.");
  }
  if (!respuesta.ok) {
    throw new Error(`La PokéAPI respondió con el código ${respuesta.status}.`);
  }

  return respuesta.json();
}


export function usePeticion(url) {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [fallo, setFallo] = useState(null);

  // Subir este número obliga al efecto a repetirse (el botón "Reintentar")
  const [intento, setIntento] = useState(0);
  const reintentar = useCallback(() => setIntento((n) => n + 1), []);

  useEffect(() => {
    if (!url) {
      setDatos(null);
      setCargando(false);
      setFallo(null);
      return;
    }

    // Si la url cambia antes de que llegue la respuesta, cancelo la petición
    // vieja: así no se pinta un resultado que ya no interesa.
    const control = new AbortController();

    setCargando(true);
    setFallo(null);
    setDatos(null);

    pedirJson(url, control.signal)
      .then((json) => {
        setDatos(json);
        setCargando(false);
      })
      .catch((error) => {
        if (error.name === "AbortError") return; // la cancelé yo, no es un fallo
        setFallo(traducirFallo(error));
        setCargando(false);
      });

    return () => control.abort();
  }, [url, intento]);

  return { datos, cargando, fallo, reintentar };
}


/* Igual que el anterior pero con muchas urls de golpe.
   Hace falta porque las listas de la PokéAPI solo traen nombre y url:
   para pintar las 20 tarjetas hay que pedir los 20 detalles. */
export function usePeticionMultiple(urls) {
  const [datos, setDatos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [fallo, setFallo] = useState(null);

  // useEffect compara con ===, y un array recién creado nunca es igual a otro.
  // Con el texto de las urls solo se repite cuando cambian de verdad.
  const clave = urls.join("|");

  useEffect(() => {
    if (clave === "") {
      setDatos([]);
      setCargando(false);
      setFallo(null);
      return;
    }

    const control = new AbortController();
    const lista = clave.split("|");

    setCargando(true);
    setFallo(null);

    Promise.all(lista.map((url) => pedirJson(url, control.signal)))
      .then((resultados) => {
        setDatos(resultados);
        setCargando(false);
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        setDatos([]);
        setFallo(traducirFallo(error));
        setCargando(false);
      });

    return () => control.abort();
  }, [clave]);

  return { datos, cargando, fallo };
}
