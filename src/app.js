//importamos todas la librerias para configurar nuestro proyecto 
import express from "express";
import cors from "cors";

//crear instancia para express 
const app = express();
//configura cors para configurar la s respuesta para permitr las peticiones desde el fronted 
app.use(cors());
//configurar el express para que pueda recibir datos en formato json 
app.use(express.json());

const partidas = [
    {
        id: 1,
        jugador: "Carlos",
        numeroSecreto: 7,
        intentos: 0,
        estado: "EN_CURSO",
        ganado: false
    },
    {
        id: 2,
        jugador: "Ana",
        numeroSecreto: 3,
        intentos: 2,
        estado: "FINALIZADA",
        ganado: true
    }
];

let siguienteId = Math.max(0, ...partidas.map((p) => p.id)) + 1;

function generarId() {
    return siguienteId++;
}

function generarNumeroSecreto() {
    return Math.floor(Math.random() * 10) + 1;
}

function obtenerId(idTexto) {
    if (!/^\d+$/.test(idTexto)) return null;
    const id = Number(idTexto);
    return id > 0 ? id : null;
}

app.get("/", (req, res) => {
    res.send("API del juego de adivinanzas");
});

app.post("/partidas", (req, res) => {
    const { jugador } = req.body ?? {};

    if (jugador === undefined) {
        return res.status(400).json({ mensaje: "El jugador es obligatorio" });
    }
    if (typeof jugador !== "string") {
        return res.status(400).json({ mensaje: "El jugador debe ser texto" });
    }
    if (jugador.trim().length === 0) {
        return res.status(400).json({ mensaje: "El jugador no puede estar vacio" });
    }

    const nuevaPartida = {
        id: generarId(),
        jugador: jugador.trim(),
        numeroSecreto: generarNumeroSecreto(),
        intentos: 0,
        estado: "EN_CURSO",
        ganado: false
    };
    partidas.push(nuevaPartida);

    res.status(201).json({ mensaje: "Partida registrada", partida: nuevaPartida });
});

app.get("/partidas", (req, res) => {
    res.json(partidas);
});

app.post("/partidas/:id/adivinar", (req, res) => {
    const id = obtenerId(req.params.id);
    if (id === null) {
        return res.status(400).json({ mensaje: "El id debe ser un numero entero positivo" });
    }

    const partida = partidas.find((p) => p.id === id);
    if (!partida) {
        return res.status(404).json({ mensaje: `No existe la partida con id ${id}` });
    }

    if (partida.estado === "FINALIZADA") {
        return res.status(400).json({ mensaje: "La partida ya esta finalizada, no se puede seguir jugando" });
    }

    const { numero } = req.body ?? {};
    if (numero === undefined) {
        return res.status(400).json({ mensaje: "El numero es obligatorio" });
    }
    if (!Number.isInteger(numero) || numero < 1 || numero > 10) {
        return res.status(400).json({ mensaje: "El numero debe ser un entero entre 1 y 10" });
    }

    partida.intentos++;

    if (numero < partida.numeroSecreto) {
        return res.json({ mensaje: "El número secreto es mayor", intentos: partida.intentos });
    }
    if (numero > partida.numeroSecreto) {
        return res.json({ mensaje: "El número secreto es menor", intentos: partida.intentos });
    }

    partida.estado = "FINALIZADA";
    partida.ganado = true;
    res.json({ mensaje: "¡Felicidades, adivinaste el número!", partida });
});

app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ mensaje: "El cuerpo de la peticion no es un JSON valido" });
    }
    res.status(500).json({ mensaje: "Error interno del servidor" });
});

export default app;
