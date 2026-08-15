import { useEffect, useState } from "react";

/* Devuelve el valor "con retraso" (debounce).

   Sin esto, escribir "charizard" lanzaría nueve peticiones, una por letra.
   Con esto solo se lanza cuando pasan `ms` sin teclear nada. */
export function useRetraso(valor, ms = 400) {
  const [retrasado, setRetrasado] = useState(valor);

  useEffect(() => {
    const reloj = setTimeout(() => setRetrasado(valor), ms);

    // Si el valor vuelve a cambiar antes de tiempo, este temporizador se tira
    // a la basura y empieza uno nuevo.
    return () => clearTimeout(reloj);
  }, [valor, ms]);

  return retrasado;
}
