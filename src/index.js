import app from "./app.js";

const PUERTO = 3000;

//arrancar el servidor 
app.listen(PUERTO, () => {
    console.log(`El servidor esta corriendo en el puerto ${PUERTO}`);
});
