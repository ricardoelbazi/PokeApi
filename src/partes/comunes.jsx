/* Piezas pequeñas que se repiten por toda la aplicación */

export function Cargando({ texto = "Cargando..." }) {
  return (
    <div className="aviso">
      <div className="pelota" />
      <p>{texto}</p>
    </div>
  );
}

export function Fallo({ mensaje, alReintentar }) {
  return (
    <div className="aviso malo">
      <div>
        <p className="aviso-titulo">Algo no salió bien</p>
        <p>{mensaje}</p>
      </div>

      {alReintentar && (
        <button className="boton fantasma" onClick={alReintentar}>
          Reintentar
        </button>
      )}
    </div>
  );
}

export function Vacio({ children }) {
  return <div className="aviso">{children}</div>;
}
