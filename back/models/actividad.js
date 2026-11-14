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

module.exports = { obtenerTodas, crear, eliminar };
