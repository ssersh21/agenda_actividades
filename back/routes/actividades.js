const controller = require('../controllers/actividadesController');

// Atiende las rutas /api/actividades. Regresa true si la petición era suya.
async function actividadesRoute(request, response, pathname) {
    if (pathname === '/api/actividades') {
        if (request.method === 'GET') {
            await controller.listar(request, response);
            return true;
        }
        if (request.method === 'POST') {
            await controller.registrar(request, response);
            return true;
        }
        return false;
    }

    const coincidencia = pathname.match(/^\/api\/actividades\/([^/]+)$/);
    if (coincidencia) {
        const id = coincidencia[1];
        if (request.method === 'GET') {
            await controller.obtener(request, response, id);
            return true;
        }
        if (request.method === 'PUT') {
            await controller.actualizar(request, response, id);
            return true;
        }
        if (request.method === 'DELETE') {
            await controller.borrar(request, response, id);
            return true;
        }
    }

    return false;
}

module.exports = actividadesRoute;
