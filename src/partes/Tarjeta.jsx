import { usePokedex } from "../contexto/Pokedex.jsx";
import { bonito, estiloTipo, numero, spriteDe } from "../lib/pokeapi.js";

export default function Tarjeta({ pokemon, alAbrir }) {
  const { shiny, esFavorito, alternarFavorito, enComparacion, alternarComparacion } = usePokedex();

  const favorito = esFavorito(pokemon.id);
  const comparando = enComparacion(pokemon.id);

  return (
    <article className={`tarjeta ${comparando ? "marcada" : ""}`}>

      <button
        className={`estrella ${favorito ? "puesta" : ""}`}
        onClick={() => alternarFavorito(pokemon)}
        title={favorito ? "Quitar de favoritos" : "Guardar en favoritos"}
      >
        {favorito ? "★" : "☆"}
      </button>

      <button className="tarjeta-cuerpo" onClick={alAbrir}>
        <span className="numero">{numero(pokemon.id)}</span>
        <img src={spriteDe(pokemon, shiny)} alt={pokemon.name} loading="lazy" />
        <h3>{bonito(pokemon.name)}</h3>

        <div className="tipos">
          {pokemon.types.map(({ type }) => (
            <span key={type.name} className="tipo mini" style={estiloTipo(type.name)}>
              {type.name}
            </span>
          ))}
        </div>
      </button>

      <button className="tarjeta-comparar" onClick={() => alternarComparacion(pokemon)}>
        {comparando ? "− comparar" : "⇄ comparar"}
      </button>
    </article>
  );
}
