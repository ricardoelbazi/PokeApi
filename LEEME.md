# Nivel 3 — cómo funciona

React 18 con Vite. Lo que este nivel añade de verdad son tres cosas:
**ganchos propios**, **contexto** y el **servidor de favoritos**.

```bash
npm install
npm run dev         # http://localhost:5174
npm run build       # dist/
npm run empaquetar  # unico/index.html, la app entera en un archivo
```

---

## 1. `usePeticion`, mi gancho de fetch

Está en `src/ganchos/usePeticion.js` y lo usan la rejilla, el buscador, la
ficha y las evoluciones. Se llama igual en todos:

```jsx
const { datos, cargando, fallo, reintentar } = usePeticion(url);
```

Lo que resuelve:

**a) Si la url es `null`, no pide nada.** Así el buscador vacío no hace ninguna
petición, y las evoluciones esperan a que llegue la url de la especie:

```jsx
const cadena = usePeticion(especie.datos ? especie.datos.evolution_chain.url : null);
```

**b) Cancela lo que ya no interesa.** Si escribo `pika` y luego `pikachu`, la
primera petición ya no sirve. Con `AbortController` se corta:

```jsx
const control = new AbortController();
fetch(url, { signal: control.signal });
...
return () => control.abort();   // se ejecuta al cambiar la url o al desmontar
```

Sin esto puede pasar lo típico: llega tarde una respuesta vieja y machaca en
pantalla el resultado bueno.

**c) `reintentar()`.** Subo un contador que está en las dependencias del
efecto, y el efecto se vuelve a ejecutar. Es lo que hace el botón *Reintentar*
del cuadro de error.

También está `usePeticionMultiple(urls)` para los 20 detalles de la rejilla.
Ahí hay un detalle importante: `useEffect` compara sus dependencias con `===`,
y **un array recién creado nunca es igual a otro**, aunque tenga lo mismo
dentro. Si le pasara el array directamente, se repetiría en cada render (bucle
infinito). Por eso la dependencia es el texto:

```jsx
const clave = urls.join("|");
useEffect(() => { ... }, [clave]);
```

---

## 2. `useRetraso`, el debounce

```jsx
const buscado = useRetraso(consulta, 400).trim().toLowerCase();
```

`consulta` cambia con cada tecla, pero `buscado` solo cambia cuando pasan 400 ms
sin escribir. Como la url del buscador se arma con `buscado`, escribir
"charizard" hace **una** petición y no nueve.

Por dentro es un `setTimeout` que se cancela solo:

```jsx
useEffect(() => {
  const reloj = setTimeout(() => setRetrasado(valor), ms);
  return () => clearTimeout(reloj);   // llega otra tecla: se tira este y empieza otro
}, [valor, ms]);
```

La pista *"escribiendo..."* del lateral no es adorno, es esa diferencia:
`consulta !== buscado` significa que la petición todavía no ha salido.

---

## 3. El contexto

`src/contexto/Pokedex.jsx` guarda lo que necesita media aplicación: el shiny,
los favoritos, la comparación y el tema.

Sin contexto, para que una tarjeta pudiera marcar un favorito habría que ir
pasando la función por props desde `App` → `Rejilla` → `Tarjeta`, y encima
`Rejilla` no la usa para nada (a eso se le llama *prop drilling*). Con el
contexto, cada componente pide lo que necesita y ya:

```jsx
const { shiny, esFavorito, alternarFavorito } = usePokedex();
```

El `usePokedex()` avisa con un error claro si alguien lo usa fuera del
proveedor, que si no es un `undefined` difícil de encontrar.

---

## 4. Favoritos: navegador y servidor

`useFavoritos` guarda en `localStorage` en cada cambio:

```jsx
useEffect(() => {
  localStorage.setItem(CAJON, JSON.stringify(favoritos));
}, [favoritos]);
```

y al arrancar pregunta si el servidor de FastAPI está encendido. Si contesta,
manda él y se marca `servidorVivo` (la cabecera lo enseña). Si no contesta, no
pasa nada: `.catch(() => {})` y se sigue con el navegador.

O sea: **la aplicación funciona igual con el servidor apagado**, que era la
idea; el servidor es un extra, no un requisito.

---

## 5. Las evoluciones

Hacen falta dos peticiones encadenadas, las dos con el mismo gancho:

```
pokemon.species.url  →  species.evolution_chain.url  →  la cadena
```

Uso la `species.url` que ya viene dentro del Pokémon en vez de montarla con el
id, porque las formas especiales tienen números altísimos (charizard-mega-x es
el 10034) que no existen como especie.

La cadena llega **anidada**: cada eslabón lleva dentro a los siguientes en
`evolves_to`. Para poder recorrerla con un `map` la aplano con una cola:

```js
const pendientes = [cadena];
while (pendientes.length > 0) {
  const eslabon = pendientes.shift();
  plana.push({ id: idDeUrl(eslabon.species.url), nombre: eslabon.species.name });
  pendientes.push(...eslabon.evolves_to);
}
```

Sirve igual para una cadena recta (bulbasaur → ivysaur → venusaur) que para una
ramificada como la de eevee, que tiene ocho.

---

## 6. La paginación

Hay dos casos distintos:

- **Lista normal:** la PokéAPI ya la parte. Le paso `offset` y me dice el
  `count` total → `Math.ceil(count / 20)` páginas.
- **Filtro por tipo:** `/type/fire` devuelve **todos** de golpe, así que la
  página la corto yo:

```jsx
urls = todas.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA);
```

Para saber en cuál estoy no miro el filtro sino **la forma de la respuesta**
(`datos.pokemon` o `datos.results`), porque justo al cambiar de filtro todavía
tengo en la mano la respuesta anterior.

---

## 7. El servidor (`servidor/app.py`)

FastAPI con SQLite. La tabla se crea sola la primera vez:

```sql
CREATE TABLE IF NOT EXISTS favoritos (
  id       INTEGER PRIMARY KEY,
  nombre   TEXT NOT NULL,
  guardado TEXT NOT NULL
)
```

Dos cosas que merece la pena mirar:

- **CORS.** El front va en el puerto 5174 y el servidor en el 8000. Para el
  navegador son dos sitios distintos y bloquea las peticiones si el servidor no
  da permiso, de ahí el `CORSMiddleware`.
- **`INSERT OR REPLACE`.** Guardar dos veces el mismo Pokémon no da error ni lo
  duplica, porque `id` es la clave primaria: simplemente se actualiza.

Al borrar, `cursor.rowcount` dice cuántas filas cayeron; si es 0 es que no
estaba y devuelvo un 404 en condiciones.
