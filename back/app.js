const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const { inicializarBaseDeDatos } = require('./config/db');
const actividadesRoute = require('./routes/actividades');
const { sendJson } = require('./utils/http');

const frontendDirectory = path.resolve(__dirname, '..', 'front');

const contentTypes = {
    '.css': 'text/css; charset=utf-8',
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.png': 'image/png'
};

// Rutas de páginas que no coinciden con el nombre del archivo.
const paginas = {
    '/': 'registro.html',
    '/registro': 'registro.html',
    '/actividades': 'vista_tareas.html'
};

function sendText(response, statusCode, message) {
    response.writeHead(statusCode, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end(message);
}

async function handleRequest(request, response) {
    const requestUrl = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
    const pathname = requestUrl.pathname;

    if (await actividadesRoute(request, response, pathname)) {
        return;
    }

    if (pathname.startsWith('/api/')) {
        sendJson(response, 404, { error: 'No se encontró el recurso solicitado.' });
        return;
    }

    if (request.method !== 'GET') {
        response.writeHead(405, { 'Allow': 'GET', 'Content-Type': 'text/plain; charset=utf-8' });
        response.end('Método no permitido');
        return;
    }

    let relativePath;
    try {
        relativePath = paginas[pathname] || decodeURIComponent(pathname).replace(/^\/+/, '');
    } catch {
        sendText(response, 400, 'La ruta contiene caracteres no válidos');
        return;
    }

    // Evita que se pidan archivos fuera de la carpeta front/.
    const filePath = path.resolve(frontendDirectory, relativePath);
    if (!filePath.startsWith(`${frontendDirectory}${path.sep}`)) {
        sendText(response, 403, 'Acceso denegado');
        return;
    }

    fs.readFile(filePath, function(error, content) {
        if (error) {
            const notFound = error.code === 'ENOENT' || error.code === 'EISDIR';
            sendText(response, notFound ? 404 : 500,
                notFound ? 'No se encontró la página solicitada' : 'Error al leer el archivo');
            return;
        }

        const contentType = contentTypes[path.extname(filePath)] || 'application/octet-stream';
        response.writeHead(200, { 'Content-Type': contentType });
        response.end(content);
    });
}

const server = http.createServer(function(request, response) {
    // Convierte los errores de validación o de MySQL en respuestas JSON.
    handleRequest(request, response).catch(function(error) {
        const statusCode = error.statusCode || 500;
        if (statusCode >= 500) {
            console.error('Error procesando la solicitud:', error);
        }
        if (!response.headersSent) {
            const message = statusCode >= 500 ? 'Ocurrió un error interno. Intenta de nuevo.' : error.message;
            sendJson(response, statusCode, { error: message });
        } else {
            response.destroy();
        }
    });
});

async function iniciarServidor() {
    await inicializarBaseDeDatos();
    const port = Number(process.env.PORT) || 3000;
    server.listen(port, function() {
        console.log(`Agenda disponible en http://localhost:${port}`);
    });
}

if (require.main === module) {
    iniciarServidor().catch(function(error) {
        console.error('No se pudo iniciar la aplicación:', error.message);
        process.exitCode = 1;
    });
}

module.exports = server;
