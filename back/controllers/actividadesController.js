const actividadModel = require('../models/actividad');
const { crearError, sendJson, readJsonBody } = require('../utils/http');

const prioridadesPermitidas = new Set(['alta', 'media', 'baja']);

function validarActividad(body) {
    const nombre = typeof body.nombre === 'string' ? body.nombre.trim() : '';
    const materia = typeof body.materia === 'string' ? body.materia.trim() : '';
    const prioridad = typeof body.prioridad === 'string' ? body.prioridad : '';

    if (!nombre || nombre.length > 150) {
        throw crearError(400, 'El nombre es obligatorio y debe tener máximo 150 caracteres.');
    }
    if (!materia || materia.length > 100) {
        throw crearError(400, 'La materia es obligatoria y debe tener máximo 100 caracteres.');
    }
    if (!prioridadesPermitidas.has(prioridad)) {
        throw crearError(400, 'Selecciona una prioridad válida.');
    }

    return { nombre, materia, prioridad };
}

async function listar(request, response) {
    const actividades = await actividadModel.obtenerTodas();
    sendJson(response, 200, actividades);
}

async function registrar(request, response) {
    const body = await readJsonBody(request);
    const actividad = validarActividad(body || {});
    const id = await actividadModel.crear(actividad);
    sendJson(response, 201, { id, ...actividad });
}

function validarId(id) {
    if (!/^[1-9]\d*$/.test(id)) {
        throw crearError(400, 'El identificador de la actividad no es válido.');
    }
    return Number(id);
}

async function obtener(request, response, id) {
    const actividad = await actividadModel.obtenerPorId(validarId(id));
    if (!actividad) {
        throw crearError(404, 'La actividad ya no existe.');
    }
    sendJson(response, 200, actividad);
}

async function actualizar(request, response, id) {
    const idActividad = validarId(id);
    const body = await readJsonBody(request);
    const actividad = validarActividad(body || {});
    const existe = await actividadModel.obtenerPorId(idActividad);
    if (!existe) {
        throw crearError(404, 'La actividad ya no existe.');
    }
    await actividadModel.actualizar(idActividad, actividad);
    sendJson(response, 200, { id: idActividad, ...actividad });
}

async function borrar(request, response, id) {
    validarId(id);
    const eliminada = await actividadModel.eliminar(Number(id));
    if (!eliminada) {
        throw crearError(404, 'La actividad ya no existe.');
    }
    response.writeHead(204);
    response.end();
}

module.exports = { listar, obtener, registrar, actualizar, borrar };
