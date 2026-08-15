"""Servidor de favoritos de la Pokédex (el extra del Nivel 3).

Guarda los favoritos en una base de datos SQLite, así siguen ahí
aunque se reinicie el servidor o se cambie de navegador.

Para arrancarlo:
    pip install -r requirements.txt
    uvicorn app:app --reload

La documentación automática queda en http://127.0.0.1:8000/docs
"""

import sqlite3
from contextlib import closing
from datetime import datetime
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE_DATOS = Path(__file__).parent / "favoritos.db"

app = FastAPI(
    title="Pokédex de Ricardo · favoritos",
    description="Guarda y devuelve los Pokémon favoritos del Nivel 3.",
    version="1.0.0",
)

# El front corre en el puerto 5174; sin CORS el navegador bloquea las peticiones
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class Favorito(BaseModel):
    id: int = Field(..., ge=1, description="Número del Pokémon en la PokéAPI")
    nombre: str = Field(..., min_length=1)


def conectar():
    conexion = sqlite3.connect(BASE_DATOS)
    conexion.row_factory = sqlite3.Row  # para poder leer las filas como diccionarios
    return conexion


def preparar_tabla():
    with closing(conectar()) as conexion:
        conexion.execute(
            """
            CREATE TABLE IF NOT EXISTS favoritos (
                id       INTEGER PRIMARY KEY,
                nombre   TEXT NOT NULL,
                guardado TEXT NOT NULL
            )
            """
        )
        conexion.commit()


# Se ejecuta una sola vez, al arrancar el servidor: si la base de datos
# todavía no existe, sqlite3 la crea sola con este CREATE TABLE.
preparar_tabla()


@app.get("/", tags=["info"])
def portada():
    return {
        "servidor": "favoritos de la Pokédex",
        "rutas": [
            "GET    /api/estado",
            "GET    /api/favoritos",
            "POST   /api/favoritos",
            "DELETE /api/favoritos/{id}",
            "DELETE /api/favoritos",
        ],
    }


@app.get("/api/estado", tags=["info"])
def estado():
    with closing(conectar()) as conexion:
        cuantos = conexion.execute("SELECT COUNT(*) FROM favoritos").fetchone()[0]

    return {"encendido": True, "guardados": cuantos}


@app.get("/api/favoritos", tags=["favoritos"])
def listar():
    with closing(conectar()) as conexion:
        filas = conexion.execute(
            "SELECT id, nombre FROM favoritos ORDER BY id"
        ).fetchall()

    return [dict(fila) for fila in filas]


@app.post("/api/favoritos", status_code=201, tags=["favoritos"])
def guardar(favorito: Favorito):
    with closing(conectar()) as conexion:
        # INSERT OR REPLACE: si ya estaba guardado, simplemente se actualiza
        conexion.execute(
            "INSERT OR REPLACE INTO favoritos (id, nombre, guardado) VALUES (?, ?, ?)",
            (favorito.id, favorito.nombre, datetime.now().isoformat(timespec="seconds")),
        )
        conexion.commit()

    return favorito


@app.delete("/api/favoritos/{pokemon_id}", status_code=204, tags=["favoritos"])
def borrar(pokemon_id: int):
    with closing(conectar()) as conexion:
        cursor = conexion.execute("DELETE FROM favoritos WHERE id = ?", (pokemon_id,))
        conexion.commit()

    # rowcount dice cuántas filas se borraron: 0 significa que no estaba
    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Ese Pokémon no estaba en favoritos.")


@app.delete("/api/favoritos", status_code=204, tags=["favoritos"])
def vaciar():
    with closing(conectar()) as conexion:
        conexion.execute("DELETE FROM favoritos")
        conexion.commit()
