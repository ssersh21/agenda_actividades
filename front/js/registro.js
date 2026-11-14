const activityForm = document.querySelector('#activityForm');
const formMessage = document.querySelector('#formMessage');
const submitButton = document.querySelector('#submitButton');

activityForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    formMessage.textContent = '';
    formMessage.classList.remove('form-message-success');
    submitButton.disabled = true;

    const activity = Object.fromEntries(new FormData(activityForm).entries());

    try {
        const response = await fetch('/api/actividades', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(activity)
        });
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || 'No se pudo guardar la actividad.');
        }

        window.location.assign('/actividades?registrada=1');
    } catch (error) {
        formMessage.textContent = error.message || 'No se pudo conectar con el servidor.';
        submitButton.disabled = false;
    }
});