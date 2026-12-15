const LIMITE_CUERPO = 10 * 1024; 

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
        let demasiadoGrande = false;

        request.setEncoding('utf8');
        request.on('data', function(chunk) {
            if (demasiadoGrande) {
                return;
            }
            body += chunk;
            if (body.length > LIMITE_CUERPO) {
                demasiadoGrande = true;
                body = '';
            }
        });
        request.on('end', function() {
            if (demasiadoGrande) {
                reject(crearError(413, 'Los datos enviados son demasiado grandes.'));
                return;
            }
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
