import { usePokedex } from "../contexto/Pokedex.jsx";
import { TIPOS, tono } from "../lib/pokeapi.js";

/* Columna izquierda: buscador, secciones y filtro por tipo */
export default function Lateral({
  consulta,
  alEscribir,
  esperandoTecleo,
  seccion,
  alCambiarSeccion,
  tipo,
  alElegirTipo
}) {
  const { favoritos } = usePokedex();

  return (
    <aside className="lateral">

      <div className="campo">
        <span className="campo-icono">🔍</span>
        <input
          type="text"
          value={consulta}
          onChange={(e) => alEscribir(e.target.value)}
          placeholder="Nombre o número..."
          aria-label="Buscar Pokémon por nombre o número"
          autoComplete="off"
        />

        {consulta && (
          <button className="campo-limpiar" onClick={() => alEscribir("")} aria-label="Limpiar">
            ×
          </button>
        )}
      </div>

      {/* El debounce espera a que dejes de teclear; esto lo hace visible */}
      <p className={`pista ${esperandoTecleo ? "visible" : ""}`}>escribiendo...</p>

      <div className="secciones">
        <button
          className={`seccion ${seccion === "todos" ? "activa" : ""}`}
          onClick={() => alCambiarSeccion("todos")}
        >
          Todos
        </button>

        <button
          className={`seccion ${seccion === "favoritos" ? "activa" : ""}`}
          onClick={() => alCambiarSeccion("favoritos")}
        >
          ★ Favoritos ({favoritos.length})
        </button>
      </div>

      <h2 className="lateral-titulo">Filtrar por tipo</h2>

      <div className="lista-tipos">
        <button
          className={`fila-tipo ${tipo === null ? "activo" : ""}`}
          onClick={() => alElegirTipo(null)}
        >
          <span className="punto" style={{ background: "#4356c9" }} /> Todos
        </button>

        {TIPOS.map((t) => (
          <button
            key={t}
            className={`fila-tipo ${tipo === t ? "activo" : ""}`}
            onClick={() => alElegirTipo(t)}
          >
            <span className="punto" style={{ background: tono(t) }} />
            {t}
          </button>
        ))}
      </div>
    </aside>
  );
}
