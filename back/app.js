const express = require('express');
const path = require('node:path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const { inicializarBaseDeDatos } = require('./config/db');
const actividadesRoutes = require('./routes/actividades');

const app = express();
const frontendPath = path.join(__dirname, '..', 'front');

app.use(express.json({ limit: '10kb' }));
app.use('/api/actividades', actividadesRoutes);
app.use(express.static(frontendPath));

app.get('/', (req, res) => {
    res.sendFile(path.join(frontendPath, 'registro.html'));
});

app.get('/registro', (req, res) => {
    res.sendFile(path.join(frontendPath, 'registro.html'));
});

app.get('/actividades', (req, res) => {
    res.sendFile(path.join(frontendPath, 'vista_tareas.html'));
});

app.use((req, res) => {
    res.status(404).json({ error: 'Recurso no encontrado.' });
});

app.use((error, req, res, next) => {
    console.error('Error al procesar la solicitud:', error);
    const status = Number.isInteger(error.status) ? error.status : 500;
    const message = status < 500 ? error.message : 'Ocurrió un error interno. Intenta de nuevo.';
    res.status(status).json({ error: message });
});

async function iniciarServidor() {
    await inicializarBaseDeDatos();
    const port = Number(process.env.PORT) || 3000;
    app.listen(port, () => {
        console.log(`Agenda disponible en http://localhost:${port}`);
    });
}

if (require.main === module) {
    iniciarServidor().catch((error) => {
        console.error('No se pudo iniciar la aplicación:', error.message);
        process.exitCode = 1;
    });
}

module.exports = app;
