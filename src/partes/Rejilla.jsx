import Tarjeta from "./Tarjeta.jsx";
import { usePeticionMultiple } from "../ganchos/usePeticion.js";
import { Cargando, Fallo, Vacio } from "./comunes.jsx";

/* La rejilla recibe urls, no Pokémon: es ella la que pide los detalles.
   Así App no tiene que preocuparse de dónde salen esas urls (lista
   normal, filtro por tipo o favoritos). */
export default function Rejilla({ urls, alAbrir, vacio }) {
  const { datos, cargando, fallo } = usePeticionMultiple(urls);

  if (cargando) return <Cargando />;
  if (fallo) return <Fallo mensaje={fallo} />;

  if (datos.length === 0) {
    return <Vacio>{vacio || <p>No hay nada que mostrar aquí.</p>}</Vacio>;
  }

  return (
    <div className="rejilla">
      {datos.map((pokemon) => (
        <Tarjeta key={pokemon.id} pokemon={pokemon} alAbrir={() => alAbrir(pokemon.name)} />
      ))}
    </div>
  );
}
