const actividadModel = require('../models/actividad');

const prioridadesPermitidas = new Set(['alta', 'media', 'baja']);

function errorDeValidacion(message) {
    const error = new Error(message);
    error.status = 400;
    return error;
}

function validarActividad(body) {
    const nombre = typeof body.nombre === 'string' ? body.nombre.trim() : '';
    const materia = typeof body.materia === 'string' ? body.materia.trim() : '';
    const prioridad = typeof body.prioridad === 'string' ? body.prioridad : '';

    if (!nombre || nombre.length > 150) {
        throw errorDeValidacion('El nombre es obligatorio y debe tener máximo 150 caracteres.');
    }
    if (!materia || materia.length > 100) {
        throw errorDeValidacion('La materia es obligatoria y debe tener máximo 100 caracteres.');
    }
    if (!prioridadesPermitidas.has(prioridad)) {
        throw errorDeValidacion('Selecciona una prioridad válida.');
    }

    return { nombre, materia, prioridad };
}

function responderError(res, error) {
    if (error.status === 400) {
        return res.status(400).json({ error: error.message });
    }
    console.error('Error al procesar la solicitud:', error);
    res.status(500).json({ error: 'Ocurrió un error interno. Intenta de nuevo.' });
}

async function listar(req, res) {
    try {
        const actividades = await actividadModel.obtenerTodas();
        res.json(actividades);
    } catch (error) {
        responderError(res, error);
    }
}

async function registrar(req, res) {
    try {
        const actividad = validarActividad(req.body || {});
        const id = await actividadModel.crear(actividad);
        res.status(201).json({ id, ...actividad });
    } catch (error) {
        responderError(res, error);
    }
}

async function borrar(req, res) {
    try {
        if (!/^[1-9]\d*$/.test(req.params.id)) {
            throw errorDeValidacion('El identificador de la actividad no es válido.');
        }
        const eliminada = await actividadModel.eliminar(Number(req.params.id));
        if (!eliminada) {
            return res.status(404).json({ error: 'La actividad ya no existe.' });
        }
        res.status(204).end();
    } catch (error) {
        responderError(res, error);
    }
}

module.exports = { listar, registrar, borrar };
