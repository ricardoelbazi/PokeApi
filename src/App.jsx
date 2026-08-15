import { useEffect, useState } from "react";

import Cabecera from "./partes/Cabecera.jsx";
import Lateral from "./partes/Lateral.jsx";
import Rejilla from "./partes/Rejilla.jsx";
import Tarjeta from "./partes/Tarjeta.jsx";
import Ficha from "./partes/Ficha.jsx";
import Comparador from "./partes/Comparador.jsx";
import Paginador from "./partes/Paginador.jsx";
import { Cargando, Fallo } from "./partes/comunes.jsx";

import { usePeticion } from "./ganchos/usePeticion.js";
import { useRetraso } from "./ganchos/useRetraso.js";
import { usePokedex } from "./contexto/Pokedex.jsx";
import { API, POR_PAGINA } from "./lib/pokeapi.js";

export default function App() {

  /* ---------- Estado de la pantalla ---------- */

  const [consulta, setConsulta] = useState("");
  const [seccion, setSeccion] = useState("todos"); // todos | favoritos
  const [tipo, setTipo] = useState(null);
  const [pagina, setPagina] = useState(0);
  const [abierto, setAbierto] = useState(null);    // nombre del Pokémon en pantalla completa

  const { favoritos, vaciarFavoritos } = usePokedex();


  /* ---------- Buscador con retraso ---------- */

  // La petición no sale hasta 400 ms después de la última tecla
  const buscado = useRetraso(consulta, 400).trim().toLowerCase();
  const buscando = buscado !== "";

  const busqueda = usePeticion(buscando ? `${API}/pokemon/${buscado}` : null);


  /* ---------- De dónde sale la lista ---------- */

  let urlLista = null;

  if (!buscando && seccion === "todos") {
    urlLista = tipo
      ? `${API}/type/${tipo}`                                              // todos los de un tipo
      : `${API}/pokemon?limit=${POR_PAGINA}&offset=${pagina * POR_PAGINA}`; // página normal
  }

  const lista = usePeticion(urlLista);

  // Las dos respuestas tienen forma distinta, así que miro cuál llegó:
  // /type trae "pokemon" y la lista general trae "results".
  let urls = [];
  let totalPaginas = 1;
  let cuantos = 0;

  if (seccion === "favoritos") {
    urls = favoritos.map((f) => `${API}/pokemon/${f.id}`);
    cuantos = favoritos.length;

  } else if (lista.datos?.pokemon) {
    // El filtro por tipo los devuelve todos de golpe: parto la página aquí
    const todas = lista.datos.pokemon.map((e) => e.pokemon.url);

    cuantos = todas.length;
    totalPaginas = Math.ceil(cuantos / POR_PAGINA);
    urls = todas.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA);

  } else if (lista.datos?.results) {
    urls = lista.datos.results.map((r) => r.url);
    cuantos = lista.datos.count;
    totalPaginas = Math.ceil(cuantos / POR_PAGINA);
  }


  /* ---------- Efectos ---------- */

  // Al cambiar de página o abrir una ficha, subo al principio
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pagina, abierto]);


  /* ---------- Acciones ---------- */

  function elegirTipo(nuevo) {
    setTipo(nuevo);
    setPagina(0); // cada filtro empieza por su primera página
  }

  function cambiarSeccion(nueva) {
    setSeccion(nueva);
    setPagina(0);
  }

  let titulo = "Todos los Pokémon";
  if (buscando) titulo = `Resultado de "${buscado}"`;
  else if (seccion === "favoritos") titulo = "Mis favoritos";
  else if (tipo) titulo = "Tipo " + tipo;


  /* ---------- Pantalla ---------- */

  return (
    <>
      <Cabecera />

      <div className="tablero">
        <Lateral
          consulta={consulta}
          alEscribir={setConsulta}
          esperandoTecleo={consulta.trim().toLowerCase() !== buscado}
          seccion={seccion}
          alCambiarSeccion={cambiarSeccion}
          tipo={tipo}
          alElegirTipo={elegirTipo}
        />

        <main className="principal">

          {abierto ? (
            /* Vista de un Pokémon concreto */
            <Ficha
              nombre={abierto}
              alVolver={() => setAbierto(null)}
              alElegirOtro={setAbierto}
            />

          ) : (
            <>
              <Comparador />

              <div className="principal-cabecera">
                <h2 className={tipo && !buscando ? "cap" : ""}>{titulo}</h2>

                <div className="principal-derecha">
                  {cuantos > 0 && !buscando && <span className="contador">{cuantos} Pokémon</span>}

                  {seccion === "favoritos" && favoritos.length > 0 && (
                    <button className="boton fantasma" onClick={vaciarFavoritos}>
                      Vaciar favoritos
                    </button>
                  )}
                </div>
              </div>

              {buscando ? (
                /* Lo que encontró el buscador */
                <>
                  {busqueda.cargando && <Cargando />}
                  {busqueda.fallo && (
                    <Fallo mensaje={busqueda.fallo} alReintentar={busqueda.reintentar} />
                  )}

                  {busqueda.datos && (
                    <div className="rejilla">
                      <Tarjeta
                        pokemon={busqueda.datos}
                        alAbrir={() => setAbierto(busqueda.datos.name)}
                      />
                    </div>
                  )}
                </>

              ) : lista.cargando ? (
                <Cargando />

              ) : lista.fallo ? (
                <Fallo mensaje={lista.fallo} alReintentar={lista.reintentar} />

              ) : (
                <>
                  <Rejilla
                    urls={urls}
                    alAbrir={setAbierto}
                    vacio={
                      seccion === "favoritos" ? (
                        <p>Todavía no has guardado ninguno. Pulsa la ☆ de cualquier tarjeta.</p>
                      ) : null
                    }
                  />

                  {seccion === "todos" && (
                    <Paginador pagina={pagina} totalPaginas={totalPaginas} alCambiar={setPagina} />
                  )}
                </>
              )}
            </>
          )}
        </main>
      </div>

      <footer className="pie">
        Datos de la <a href="https://pokeapi.co" target="_blank" rel="noreferrer">PokéAPI</a> · Proyecto final de Ricardo
      </footer>
    </>
  );
}
