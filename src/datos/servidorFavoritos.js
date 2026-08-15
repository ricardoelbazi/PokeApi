/* Cliente del servidor de favoritos (la carpeta servidor/, en FastAPI).

   Es opcional: si no está encendido, todas estas funciones fallan y
   useFavoritos se queda funcionando solo con localStorage. */

export const SERVIDOR = "http://127.0.0.1:8000/api";

async function llamar(ruta, opciones = {}) {
  const respuesta = await fetch(SERVIDOR + ruta, {
    headers: { "Content-Type": "application/json" },
    ...opciones
  });

  if (!respuesta.ok) {
    throw new Error("El servidor respondió " + respuesta.status);
  }

  // El DELETE contesta 204, que viene sin cuerpo
  return respuesta.status === 204 ? null : respuesta.json();
}

export const servidorFavoritos = {
  estado: () => llamar("/estado"),
  listar: () => llamar("/favoritos"),

  agregar: (favorito) =>
    llamar("/favoritos", { method: "POST", body: JSON.stringify(favorito) }),

  quitar: (id) => llamar("/favoritos/" + id, { method: "DELETE" }),

  vaciar: () => llamar("/favoritos", { method: "DELETE" })
};
