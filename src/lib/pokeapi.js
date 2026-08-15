/* Todo lo que tiene que ver con la PokéAPI y con dar formato a sus datos.
   Lo tengo aquí suelto para que los componentes solo se ocupen de pintar. */

export const API = "https://pokeapi.co/api/v2";
export const POR_PAGINA = 20;

const TOPE = 200; // tope de la barra de stats

export const TONOS = {
  normal: "#a8a77a", fire: "#ee8130", water: "#6390f0", electric: "#f7d02c",
  grass: "#7ac74c", ice: "#96d9d6", fighting: "#c22e28", poison: "#a33ea1",
  ground: "#e2bf65", flying: "#a98ff3", psychic: "#f95587", bug: "#a6b91a",
  rock: "#b6a136", ghost: "#735797", dragon: "#6f35fc", dark: "#705746",
  steel: "#b7b7ce", fairy: "#d685ad"
};

export const TIPOS = Object.keys(TONOS);

const NOMBRES_STATS = {
  "hp": "Salud",
  "attack": "Ataque",
  "defense": "Defensa",
  "special-attack": "Ataque esp.",
  "special-defense": "Defensa esp.",
  "speed": "Velocidad"
};


export function tono(tipo) {
  return TONOS[tipo] || "#8a8a8a";
}

// Los tipos van con el texto del color y el fondo del mismo color casi transparente
export function estiloTipo(tipo) {
  const color = tono(tipo);
  return { color, background: color + "22", borderColor: color + "55" };
}

export function estiloBarra(valor) {
  let color = "#d4614b";
  if (valor >= 120) color = "#2f8f5b";
  else if (valor >= 90) color = "#8bb524";
  else if (valor >= 60) color = "#e0a922";

  return { width: Math.min((valor / TOPE) * 100, 100) + "%", background: color };
}

export function numero(id) {
  return "N.º " + String(id).padStart(3, "0");
}

export function bonito(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1).replace(/-/g, " ");
}

export function nombreStat(clave) {
  return NOMBRES_STATS[clave] || clave;
}

export function spriteDe(pokemon, shiny) {
  if (shiny && pokemon.sprites.front_shiny) return pokemon.sprites.front_shiny;
  return pokemon.sprites.front_default;
}

// De las evoluciones solo conozco el número, así que armo la url del sprite a mano
export function spritePorId(id, shiny) {
  const carpeta = shiny ? "shiny/" : "";
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${carpeta}${id}.png`;
}

export function suma(pokemon) {
  return pokemon.stats.reduce((total, s) => total + s.base_stat, 0);
}

// Las urls de la API acaban en el número: .../pokemon-species/143/
function idDeUrl(url) {
  const trozos = url.split("/").filter(Boolean);
  return Number(trozos[trozos.length - 1]);
}

/* La cadena de evolución llega anidada: cada eslabón tiene dentro al
   siguiente en `evolves_to`. Esto la deja en una lista plana para
   poder recorrerla con un map. */
export function aplanarEvoluciones(cadena) {
  const plana = [];
  const pendientes = [cadena];

  while (pendientes.length > 0) {
    const eslabon = pendientes.shift();

    plana.push({ id: idDeUrl(eslabon.species.url), nombre: eslabon.species.name });
    pendientes.push(...eslabon.evolves_to);
  }

  return plana;
}
