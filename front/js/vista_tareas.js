const activitiesList = document.querySelector('#activitiesList');
const emptyState = document.querySelector('#emptyState');
const emptyTitle = document.querySelector('#emptyTitle');
const emptyCopy = document.querySelector('#emptyCopy');
const viewMessage = document.querySelector('#viewMessage');
const priorityFilter = document.querySelector('#priorityFilter');
const totalCount = document.querySelector('#totalCount');
const highCount = document.querySelector('#highCount');
const visibleCount = document.querySelector('#visibleCount');

let activities = [];

function crearActividadCard(activity) {
    const item = document.createElement('li');
    item.className = 'activity-card';

    const main = document.createElement('div');
    main.className = 'activity-main';

    const titleRow = document.createElement('div');
    titleRow.className = 'activity-title-row';

    const title = document.createElement('h3');
    title.className = 'activity-title';
    title.textContent = activity.nombre;

    const priority = document.createElement('span');
    priority.className = `priority-badge priority-${activity.prioridad}`;
    priority.textContent = activity.prioridad;
    titleRow.append(title, priority);

    const subject = document.createElement('p');
    subject.className = 'activity-subtitle';
    subject.textContent = activity.materia;
    main.append(titleRow, subject);

    const actions = document.createElement('div');
    actions.className = 'activity-actions';

    const editLink = document.createElement('a');
    editLink.className = 'edit-button';
    editLink.href = `/registro?id=${activity.id}`;
    editLink.textContent = 'Editar';
    editLink.setAttribute('aria-label', `Editar ${activity.nombre}`);

    const removeButton = document.createElement('button');
    removeButton.className = 'delete-button';
    removeButton.type = 'button';
    removeButton.textContent = 'Eliminar';
    removeButton.setAttribute('aria-label', `Eliminar ${activity.nombre}`);
    removeButton.addEventListener('click', () => eliminarActividad(activity, removeButton));
    actions.append(editLink, removeButton);

    item.append(main, actions);
    return item;
}

function renderizarActividades() {
    const selectedPriority = priorityFilter.value;
    const filtered = activities.filter((activity) =>
        !selectedPriority || activity.prioridad === selectedPriority
    );

    activitiesList.innerHTML = '';
    for (const activity of filtered) {
        activitiesList.appendChild(crearActividadCard(activity));
    }
    visibleCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'actividad' : 'actividades'}`;
    emptyState.hidden = filtered.length !== 0;

    if (activities.length === 0) {
        emptyTitle.textContent = 'Aún no tienes actividades';
        emptyCopy.textContent = 'Agrega tu primera actividad y aparecerá aquí.';
    } else if (filtered.length === 0) {
        emptyTitle.textContent = 'No hay actividades con esta prioridad';
        emptyCopy.textContent = 'Selecciona otra prioridad para ver más actividades.';
    }
}

function actualizarResumen() {
    totalCount.textContent = String(activities.length);
    highCount.textContent = String(activities.filter((activity) => activity.prioridad === 'alta').length);
}

async function cargarActividades() {
    viewMessage.classList.remove('success-message');
    viewMessage.textContent = '';
    try {
        const response = await fetch('/api/actividades');
        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.error || 'No se pudieron cargar las actividades.');
        }
        activities = result;
        actualizarResumen();
        renderizarActividades();

        const params = new URLSearchParams(window.location.search);
        if (params.has('registrada') || params.has('actualizada')) {
            viewMessage.classList.add('success-message');
            viewMessage.textContent = params.has('actualizada')
                ? 'Actividad modificada correctamente.'
                : 'Actividad guardada correctamente.';
        }
    } catch (error) {
        activities = [];
        actualizarResumen();
        renderizarActividades();
        viewMessage.textContent = error.message || 'No se pudieron cargar las actividades.';
    }
}

async function eliminarActividad(activity, button) {
    if (!window.confirm(`¿Quieres eliminar "${activity.nombre}"?`)) {
        return;
    }

    button.disabled = true;
    viewMessage.classList.remove('success-message');
    viewMessage.textContent = '';
    try {
        const response = await fetch(`/api/actividades/${activity.id}`, { method: 'DELETE' });
        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.error || 'No se pudo eliminar la actividad.');
        }
        activities = activities.filter((item) => item.id !== activity.id);
        actualizarResumen();
        renderizarActividades();
    } catch (error) {
        button.disabled = false;
        viewMessage.textContent = error.message || 'No se pudo eliminar la actividad.';
    }
}

priorityFilter.addEventListener('change', renderizarActividades);
cargarActividades();