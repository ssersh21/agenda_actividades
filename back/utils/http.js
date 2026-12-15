function crearError(statusCode, message) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

function sendJson(response, statusCode, data) {
    response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify(data));
}

function readJsonBody(request) {
    return new Promise(function(resolve, reject) {
        let body = '';

        request.setEncoding('utf8');
        request.on('data', function(chunk) {
            body += chunk;
        });
        request.on('end', function() {
            try {
                resolve(body ? JSON.parse(body) : {});
            } catch {
                reject(crearError(400, 'Los datos enviados no son un JSON válido.'));
            }
        });
        request.on('error', reject);
    });
}

module.exports = { crearError, sendJson, readJsonBody };
