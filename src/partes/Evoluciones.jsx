import { usePeticion } from "../ganchos/usePeticion.js";
import { usePokedex } from "../contexto/Pokedex.jsx";
import { aplanarEvoluciones, bonito, numero, spritePorId } from "../lib/pokeapi.js";
import { Cargando, Fallo } from "./comunes.jsx";

/* Las evoluciones piden dos cosas seguidas, las dos con el mismo gancho:

     species.url  →  trae la url de la cadena
     evolution_chain.url  →  trae la cadena entera

   Uso la species.url que ya viene dentro del Pokémon en lugar de armarla
   con el id, porque las formas especiales tienen números altísimos
   (charizard-mega-x es el 10034) que no existen como especie. */
export default function Evoluciones({ urlEspecie, alElegir }) {
  const { shiny } = usePokedex();

  const especie = usePeticion(urlEspecie);
  const cadena = usePeticion(especie.datos ? especie.datos.evolution_chain.url : null);

  if (especie.cargando || cadena.cargando) return <Cargando texto="Cargando evoluciones..." />;
  if (especie.fallo) return <Fallo mensaje={especie.fallo} alReintentar={especie.reintentar} />;
  if (cadena.fallo) return <Fallo mensaje={cadena.fallo} alReintentar={cadena.reintentar} />;
  if (!cadena.datos) return null;

  const eslabones = aplanarEvoluciones(cadena.datos.chain);

  if (eslabones.length === 1) {
    return <p className="sin-evo">Este Pokémon no evoluciona.</p>;
  }

  return (
    <div className="evoluciones">
      {eslabones.map((evo, i) => (
        <div className="evo-hueco" key={evo.id}>
          {i > 0 && <span className="evo-flecha">→</span>}

          <button
            className={`evo ${evo.id === especie.datos.id ? "actual" : ""}`}
            onClick={() => alElegir(evo.nombre)}
          >
            <img src={spritePorId(evo.id, shiny)} alt={evo.nombre} />
            <span className="evo-nombre">{bonito(evo.nombre)}</span>
            <span className="numero">{numero(evo.id)}</span>
          </button>
        </div>
      ))}
    </div>
  );
}
