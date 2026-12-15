const { pool } = require('../config/db');

async function obtenerTodas() {
    const [rows] = await pool.execute(`
        SELECT
            id,
            nombre,
            materia,
            prioridad
        FROM actividades
        ORDER BY id DESC
    `);
    return rows;
}

async function obtenerPorId(id) {
    const [rows] = await pool.execute(
        'SELECT id, nombre, materia, prioridad FROM actividades WHERE id = ?',
        [id]
    );
    return rows[0] || null;
}

async function actualizar(id, { nombre, materia, prioridad }) {
    await pool.execute(
        'UPDATE actividades SET nombre = ?, materia = ?, prioridad = ? WHERE id = ?',
        [nombre, materia, prioridad, id]
    );
}

async function crear({ nombre, materia, prioridad }) {
    const [result] = await pool.execute(
        `INSERT INTO actividades (nombre, materia, prioridad)
         VALUES (?, ?, ?)`,
        [nombre, materia, prioridad]
    );
    return result.insertId;
}

async function eliminar(id) {
    const [result] = await pool.execute('DELETE FROM actividades WHERE id = ?', [id]);
    return result.affectedRows > 0;
}

module.exports = { obtenerTodas, obtenerPorId, crear, actualizar, eliminar };
