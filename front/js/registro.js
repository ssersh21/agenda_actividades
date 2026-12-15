const activityForm = document.querySelector('#activityForm');
const formMessage = document.querySelector('#formMessage');
const submitButton = document.querySelector('#submitButton');
const pageTitle = document.querySelector('#pageTitle');
const pageDescription = document.querySelector('#pageDescription');

// Si la página se abre como /registro?id=5, el formulario sirve para modificar.
const editId = new URLSearchParams(window.location.search).get('id');

async function cargarActividad(id) {
    document.title = 'Modificar actividad';
    pageTitle.textContent = 'Modificar actividad';
    pageDescription.textContent = 'Cambia los datos de la actividad y guarda los cambios.';
    submitButton.textContent = 'Guardar cambios';
    submitButton.disabled = true;

    try {
        const response = await fetch(`/api/actividades/${encodeURIComponent(id)}`);
        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.error || 'No se pudo cargar la actividad.');
        }

        document.querySelector('#nombre').value = result.nombre;
        document.querySelector('#materia').value = result.materia;
        document.querySelector('#prioridad').value = result.prioridad;
        submitButton.disabled = false;
    } catch (error) {
        formMessage.textContent = error.message || 'No se pudo conectar con el servidor.';
    }
}

activityForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    formMessage.textContent = '';
    formMessage.classList.remove('form-message-success');
    submitButton.disabled = true;

    const activity = {
        nombre: document.querySelector('#nombre').value,
        materia: document.querySelector('#materia').value,
        prioridad: document.querySelector('#prioridad').value
    };
    const url = editId ? `/api/actividades/${encodeURIComponent(editId)}` : '/api/actividades';
    const method = editId ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(activity)
        });
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'No se pudo guardar la actividad.');
        }

        window.location.assign(editId ? '/actividades?actualizada=1' : '/actividades?registrada=1');
    } catch (error) {
        formMessage.textContent = error.message || 'No se pudo conectar con el servidor.';
        submitButton.disabled = false;
    }
});

if (editId) {
    cargarActividad(editId);
}
