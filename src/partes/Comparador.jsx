import { usePokedex } from "../contexto/Pokedex.jsx";
import {
  bonito,
  estiloBarra,
  estiloTipo,
  nombreStat,
  numero,
  spriteDe,
  suma
} from "../lib/pokeapi.js";

function Columna({ pokemon, rival, shiny, alQuitar }) {
  // ¿Esta stat le gana a la del otro? (solo si hay otro)
  const ganaEn = (clave, valor) => {
    if (!rival) return false;

    const suya = rival.stats.find((s) => s.stat.name === clave);
    return suya ? valor > suya.base_stat : false;
  };

  return (
    <div className="duelo-lado">
      <button className="cerrar pequeno" onClick={alQuitar} aria-label="Quitar">×</button>

      <img src={spriteDe(pokemon, shiny)} alt={pokemon.name} />
      <span className="numero">{numero(pokemon.id)}</span>
      <h3>{bonito(pokemon.name)}</h3>

      <div className="tipos">
        {pokemon.types.map(({ type }) => (
          <span key={type.name} className="tipo mini" style={estiloTipo(type.name)}>
            {type.name}
          </span>
        ))}
      </div>

      <ul className="stats">
        {pokemon.stats.map(({ stat, base_stat }) => (
          <li className={`stat ${ganaEn(stat.name, base_stat) ? "gana" : ""}`} key={stat.name}>
            <span className="stat-nombre">{nombreStat(stat.name)}</span>
            <span className="stat-cifra">{base_stat}</span>
            <span className="stat-riel">
              <span className="stat-barra" style={estiloBarra(base_stat)} />
            </span>
          </li>
        ))}
      </ul>

      <p className="duelo-total">Total: <strong>{suma(pokemon)}</strong></p>
    </div>
  );
}

export default function Comparador() {
  const { comparacion, shiny, alternarComparacion, vaciarComparacion } = usePokedex();

  if (comparacion.length === 0) return null;

  return (
    <section className="comparador">
      <div className="comparador-cabecera">
        <h2>Cara a cara</h2>
        <button className="boton fantasma" onClick={vaciarComparacion}>Vaciar</button>
      </div>

      <div className="duelo">
        {comparacion.map((pokemon, i) => (
          <Columna
            key={pokemon.id}
            pokemon={pokemon}
            rival={comparacion[1 - i]}
            shiny={shiny}
            alQuitar={() => alternarComparacion(pokemon)}
          />
        ))}

        {comparacion.length === 1 && (
          <div className="duelo-lado hueco">
            <p>Marca otro Pokémon con <strong>⇄ comparar</strong> para verlos enfrentados.</p>
          </div>
        )}
      </div>
    </section>
  );
}
