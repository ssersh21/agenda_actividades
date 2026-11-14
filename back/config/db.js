const mysql = require('mysql2/promise');

const requiredVariables = ['DB_HOST', 'DB_USER', 'DB_NAME'];
const missingVariables = requiredVariables.filter((name) => !process.env[name]);

if (missingVariables.length > 0) {
    throw new Error(`Faltan variables requeridas en back/.env: ${missingVariables.join(', ')}`);
}

const dbPort = Number(process.env.DB_PORT || 3306);
if (!Number.isInteger(dbPort) || dbPort < 1 || dbPort > 65535) {
    throw new Error('DB_PORT debe ser un puerto válido entre 1 y 65535.');
}

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: dbPort,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    charset: 'utf8mb4'
});

async function inicializarBaseDeDatos() {
    await pool.execute(`
        CREATE TABLE IF NOT EXISTS actividades (
            id INT UNSIGNED NOT NULL AUTO_INCREMENT,
            nombre VARCHAR(150) NOT NULL,
            materia VARCHAR(100) NOT NULL,
            prioridad ENUM('alta', 'media', 'baja') NOT NULL,
            creada_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
}

module.exports = { pool, inicializarBaseDeDatos };
