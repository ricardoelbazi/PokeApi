import Evoluciones from "./Evoluciones.jsx";
import { usePeticion } from "../ganchos/usePeticion.js";
import { usePokedex } from "../contexto/Pokedex.jsx";
import { Cargando, Fallo } from "./comunes.jsx";
import {
  API,
  bonito,
  estiloBarra,
  estiloTipo,
  nombreStat,
  numero,
  spriteDe,
  suma,
  tono
} from "../lib/pokeapi.js";

/* Vista completa de un Pokémon. Sustituye a la rejilla en lugar de
   abrirse en una ventana encima, para que en el móvil se vea entero. */
export default function Ficha({ nombre, alVolver, alElegirOtro }) {
  const { shiny, esFavorito, alternarFavorito, enComparacion, alternarComparacion } = usePokedex();

  const { datos: pokemon, cargando, fallo, reintentar } = usePeticion(`${API}/pokemon/${nombre}`);

  if (cargando) return <Cargando />;
  if (fallo) return <Fallo mensaje={fallo} alReintentar={reintentar} />;
  if (!pokemon) return null;

  const favorito = esFavorito(pokemon.id);
  const comparando = enComparacion(pokemon.id);

  return (
    <article className="ficha">

      <button className="boton fantasma" onClick={alVolver}>← Volver a la lista</button>

      <div className="ficha-arriba">
        <div className="ficha-retrato" style={{ "--tinte": tono(pokemon.types[0].type.name) }}>
          <img src={spriteDe(pokemon, shiny)} alt={pokemon.name} />
        </div>

        <div className="ficha-datos">
          <span className="numero">{numero(pokemon.id)}</span>
          <h2>{bonito(pokemon.name)}</h2>

          <div className="tipos">
            {pokemon.types.map(({ type }) => (
              <span key={type.name} className="tipo" style={estiloTipo(type.name)}>
                {type.name}
              </span>
            ))}
          </div>

          <dl className="medidas">
            <div><dt>Altura</dt><dd>{(pokemon.height / 10).toFixed(1)} m</dd></div>
            <div><dt>Peso</dt><dd>{(pokemon.weight / 10).toFixed(1)} kg</dd></div>
            <div><dt>Total</dt><dd>{suma(pokemon)}</dd></div>
          </dl>

          <div className="ficha-botones">
            <button
              className={`boton ${favorito ? "primario" : "fantasma"}`}
              onClick={() => alternarFavorito(pokemon)}
            >
              {favorito ? "★ En favoritos" : "☆ Guardar en favoritos"}
            </button>

            <button
              className={`boton ${comparando ? "primario" : "fantasma"}`}
              onClick={() => alternarComparacion(pokemon)}
            >
              {comparando ? "− Quitar de la comparación" : "⇄ Comparar"}
            </button>
          </div>
        </div>
      </div>

      <h3 className="apartado">Estadísticas base</h3>
      <ul className="stats">
        {pokemon.stats.map(({ stat, base_stat }) => (
          <li className="stat" key={stat.name}>
            <span className="stat-nombre">{nombreStat(stat.name)}</span>
            <span className="stat-cifra">{base_stat}</span>
            <span className="stat-riel">
              <span className="stat-barra" style={estiloBarra(base_stat)} />
            </span>
          </li>
        ))}
      </ul>

      <h3 className="apartado">Evoluciones</h3>
      <Evoluciones urlEspecie={pokemon.species.url} alElegir={alElegirOtro} />
    </article>
  );
}
