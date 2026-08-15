import { usePokedex } from "../contexto/Pokedex.jsx";

export default function Cabecera() {
  // Nada de props: la cabecera se sirve sola del contexto
  const { shiny, alternarShiny, tema, alternarTema, favoritos, servidorVivo } = usePokedex();

  return (
    <header className="cabecera">
      <div className="titulo">
        <span className="chapa">RE</span>
        <div>
          <h1>Pokédex</h1>
        </div>
      </div>

      <div className="cabecera-acciones">
        <span className={`enchufe ${servidorVivo ? "vivo" : ""}`}>
          {servidorVivo
            ? `Servidor FastAPI conectado · ${favoritos.length} guardados`
            : "Guardando solo en este navegador"}
        </span>

        <button
          className={`interruptor ${shiny ? "activo" : ""}`}
          onClick={alternarShiny}
          title="Cambia los sprites de toda la aplicación"
        >
          <span className="bolita" />
          {shiny ? "Shiny" : "Normal"}
        </button>

        <button className="boton fantasma" onClick={alternarTema}>
          {tema === "oscuro" ? "Modo claro" : "Modo oscuro"}
        </button>
      </div>
    </header>
  );
}
