export default function Paginador({ pagina, totalPaginas, alCambiar }) {
  if (totalPaginas <= 1) return null;

  const primera = pagina === 0;
  const ultima = pagina >= totalPaginas - 1;

  return (
    <nav className="paginador">
      <button className="boton fantasma" onClick={() => alCambiar(0)} disabled={primera}>«</button>

      <button className="boton fantasma" onClick={() => alCambiar(pagina - 1)} disabled={primera}>
        Anterior
      </button>

      <span className="paginador-cuenta">
        <strong>{pagina + 1}</strong> / {totalPaginas}
      </span>

      <button className="boton fantasma" onClick={() => alCambiar(pagina + 1)} disabled={ultima}>
        Siguiente
      </button>

      <button
        className="boton fantasma"
        onClick={() => alCambiar(totalPaginas - 1)}
        disabled={ultima}
      >
        »
      </button>
    </nav>
  );
}
