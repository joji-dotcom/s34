const STORAGE_KEYS = {
  PETS: 'patitas_felices_pets_v1',
  APPOINTMENTS: 'patitas_felices_appointments_v1'
};

// Datos iniciales de demostración
const DEFAULT_PETS = [
  {
    id: 'pet-1',
    name: 'Canela',
    species: 'Perro',
    breed: 'Mestiza',
    age: '1 año',
    size: 'Mediano',
    gender: 'Hembra',
    image: '',
    description: 'Muy cariñosa, juguetona y sociable con otros perros. Ya cuenta con todas sus vacunas y esterilización.'
  },
  {
    id: 'pet-2',
    name: 'Oliver',
    species: 'Gato',
    breed: 'Atigrado Naranja',
    age: '8 meses',
    size: 'Pequeño',
    gender: 'Macho',
    image: '',
    description: 'Tranquilo, curioso y amante de las siestas junto a la ventana. Ideal para departamento.'
  },
  {
    id: 'pet-3',
    name: 'Bruno',
    species: 'Perro',
    breed: 'Labrador Mix',
    age: '2 años',
    size: 'Grande',
    gender: 'Macho',
    image: '',
    description: 'Energético y leal. Le encanta caminar al aire libre y aprende trucos muy rápido.'
  },
  {
    id: 'pet-4',
    name: 'Mía',
    species: 'Gato',
    breed: 'Carey',
    age: '1.5 años',
    size: 'Pequeño',
    gender: 'Hembra',
    image: '',
    description: 'Dulce y ronroneadora cuando toma confianza. Esterilizada y desparasitada.'
  }
];

// Estado de la aplicación
let pets = loadFromStorage(STORAGE_KEYS.PETS, DEFAULT_PETS);
let appointments = loadFromStorage(STORAGE_KEYS.APPOINTMENTS, []);

// Referencias DOM
const petsGrid = document.getElementById('pets-grid');
const emptyCatalog = document.getElementById('empty-catalog');
const appointmentsList = document.getElementById('appointments-list');
const emptyAppointments = document.getElementById('empty-appointments');
const appointmentsCount = document.getElementById('appointments-count');
const statAvailable = document.getElementById('stat-available');
const statBooked = document.getElementById('stat-booked');

const searchInput = document.getElementById('search-input');
const filterSpecies = document.getElementById('filter-species');
const filterSize = document.getElementById('filter-size');

const petForm = document.getElementById('pet-form');
const bookingModal = document.getElementById('booking-modal');
const bookingForm = document.getElementById('booking-form');
const modalPetName = document.getElementById('modal-pet-name');
const bookingPetIdInput = document.getElementById('booking-pet-id');
const bookingDateInput = document.getElementById('booking-date');
const toastEl = document.getElementById('toast');

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
  setMinBookingDate();
  renderAll();
});

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [...fallback];
  } catch (e) {
    console.warn('Error leyendo localStorage:', e);
    return [...fallback];
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('Error guardando en localStorage:', e);
  }
}

function setMinBookingDate() {
  const today = new Date().toISOString().split('T')[0];
  bookingDateInput.min = today;
  bookingDateInput.value = today;
}

function getSpeciesEmoji(species) {
  if (species === 'Perro') return '🐶';
  if (species === 'Gato') return '🐱';
  return '🐰';
}

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// Renderizado principal
function renderAll() {
  renderPets();
  renderAppointments();
  updateStats();
}

function updateStats() {
  statAvailable.textContent = pets.length;
  const uniqueBookedPets = new Set(appointments.map(a => a.petId));
  statBooked.textContent = uniqueBookedPets.size;
  appointmentsCount.textContent = appointments.length;
}

function renderPets() {
  const query = searchInput.value.trim().toLowerCase();
  const species = filterSpecies.value;
  const size = filterSize.value;

  const filtered = pets.filter(pet => {
    const matchesQuery =
      pet.name.toLowerCase().includes(query) ||
      pet.breed.toLowerCase().includes(query);
    const matchesSpecies = species === 'todos' || pet.species === species;
    const matchesSize = size === 'todos' || pet.size === size;
    return matchesQuery && matchesSpecies && matchesSize;
  });

  petsGrid.innerHTML = '';

  if (filtered.length === 0) {
    emptyCatalog.classList.remove('hidden');
    return;
  }

  emptyCatalog.classList.add('hidden');

  filtered.forEach(pet => {
    const petAppointments = appointments.filter(a => a.petId === pet.id);
    const card = document.createElement('article');
    card.className = 'pet-card';

    const mediaContent = pet.image
      ? `<img src="${escapeHTML(pet.image)}" alt="Foto de ${escapeHTML(pet.name)}" onerror="this.outerHTML='<span class=\'pet-avatar-emoji\'>${getSpeciesEmoji(pet.species)}</span>'">`
      : `<span class="pet-avatar-emoji" aria-hidden="true">${getSpeciesEmoji(pet.species)}</span>`;

    const bookedBadge = petAppointments.length > 0
      ? `<span class="pet-booked-badge">📅 ${petAppointments.length} cita(s)</span>`
      : '';

    card.innerHTML = `
      <div class="pet-media">
        <span class="pet-tag">${escapeHTML(pet.species)}</span>
        ${bookedBadge}
        ${mediaContent}
      </div>
      <div class="pet-body">
        <div class="pet-title-row">
          <h3>${escapeHTML(pet.name)}</h3>
          <span class="pet-gender">${escapeHTML(pet.gender)}</span>
        </div>
        <div class="pet-meta">
          <span>🏷️ ${escapeHTML(pet.breed)}</span>
          <span>•</span>
          <span>🎂 ${escapeHTML(pet.age)}</span>
          <span>•</span>
          <span>📏 ${escapeHTML(pet.size)}</span>
        </div>
        <p class="pet-desc">${escapeHTML(pet.description)}</p>
        <div class="pet-actions">
          <button type="button" class="btn btn-primary btn-sm" data-action="book" data-id="${pet.id}">
            Agendar Cita
          </button>
          <button type="button" class="btn btn-danger-outline btn-sm" data-action="delete" data-id="${pet.id}" title="Eliminar ficha">
            Eliminar
          </button>
        </div>
      </div>
    `;
    petsGrid.appendChild(card);
  });
}

function renderAppointments() {
  appointmentsList.innerHTML = '';

  if (appointments.length === 0) {
    emptyAppointments.classList.remove('hidden');
    return;
  }

  emptyAppointments.classList.add('hidden');

  appointments.forEach(app => {
    const card = document.createElement('article');
    card.className = 'appointment-card';
    card.innerHTML = `
      <div class="appointment-header">
        <div>
          <span class="pill pill-sm">${escapeHTML(app.type)}</span>
          <h4>Visita para ${escapeHTML(app.petName)}</h4>
        </div>
        <button type="button" class="btn btn-danger-outline btn-sm" data-cancel-app="${app.id}">
          Cancelar
        </button>
      </div>
      <div class="appointment-details">
        <div><strong>Adoptante:</strong> ${escapeHTML(app.adopterName)}</div>
        <div><strong>Fecha y hora:</strong> ${escapeHTML(app.date)} a las ${escapeHTML(app.time)}</div>
        <div><strong>Contacto:</strong> ${escapeHTML(app.email)} | ${escapeHTML(app.phone)}</div>
        ${app.notes ? `<div><strong>Notas:</strong> ${escapeHTML(app.notes)}</div>` : ''}
      </div>
    `;
    appointmentsList.appendChild(card);
  });
}

// Eventos de filtros
searchInput.addEventListener('input', renderPets);
filterSpecies.addEventListener('change', renderPets);
filterSize.addEventListener('change', renderPets);

// Registrar nueva mascota
petForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const newPet = {
    id: 'pet-' + Date.now(),
    name: document.getElementById('pet-name').value.trim(),
    species: document.getElementById('pet-species').value,
    breed: document.getElementById('pet-breed').value.trim(),
    age: document.getElementById('pet-age').value.trim(),
    size: document.getElementById('pet-size').value,
    gender: document.getElementById('pet-gender').value,
    image: document.getElementById('pet-image').value.trim(),
    description: document.getElementById('pet-description').value.trim()
  };

  pets.unshift(newPet);
  saveToStorage(STORAGE_KEYS.PETS, pets);
  petForm.reset();
  renderAll();
  showToast(`🐾 ¡${newPet.name} ha sido registrado en el catálogo!`);
  document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth' });
});

// Acciones en tarjetas de mascotas (Agendar / Eliminar)
petsGrid.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;

  const petId = btn.dataset.id;
  const action = btn.dataset.action;
  const pet = pets.find(p => p.id === petId);
  if (!pet) return;

  if (action === 'book') {
    openBookingModal(pet);
  } else if (action === 'delete') {
    if (confirm(`¿Deseas eliminar la ficha de ${pet.name}?`)) {
      pets = pets.filter(p => p.id !== petId);
      appointments = appointments.filter(a => a.petId !== petId);
      saveToStorage(STORAGE_KEYS.PETS, pets);
      saveToStorage(STORAGE_KEYS.APPOINTMENTS, appointments);
      renderAll();
      showToast(`Ficha de ${pet.name} eliminada.`);
    }
  }
});

// Modal de Agendamiento
function openBookingModal(pet) {
  bookingPetIdInput.value = pet.id;
  modalPetName.textContent = `${pet.name} (${pet.species})`;
  bookingModal.classList.remove('hidden');
  document.getElementById('adopter-name').focus();
}

function closeBookingModal() {
  bookingModal.classList.add('hidden');
  bookingForm.reset();
  setMinBookingDate();
}

document.getElementById('close-modal').addEventListener('click', closeBookingModal);
document.getElementById('cancel-modal').addEventListener('click', closeBookingModal);

bookingModal.addEventListener('click', (e) => {
  if (e.target === bookingModal) closeBookingModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !bookingModal.classList.contains('hidden')) {
    closeBookingModal();
  }
});

// Confirmar cita
bookingForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const petId = bookingPetIdInput.value;
  const pet = pets.find(p => p.id === petId);
  if (!pet) return;

  const newAppointment = {
    id: 'app-' + Date.now(),
    petId: pet.id,
    petName: pet.name,
    adopterName: document.getElementById('adopter-name').value.trim(),
    email: document.getElementById('adopter-email').value.trim(),
    phone: document.getElementById('adopter-phone').value.trim(),
    date: document.getElementById('booking-date').value,
    time: document.getElementById('booking-time').value,
    type: document.getElementById('booking-type').value,
    notes: document.getElementById('booking-notes').value.trim()
  };

  appointments.unshift(newAppointment);
  saveToStorage(STORAGE_KEYS.APPOINTMENTS, appointments);
  closeBookingModal();
  renderAll();
  showToast(`📅 ¡Cita agendada para conocer a ${pet.name}!`);
});

// Cancelar cita
appointmentsList.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-cancel-app]');
  if (!btn) return;

  const appId = btn.dataset.cancelApp;
  if (confirm('¿Seguro que deseas cancelar esta cita?')) {
    appointments = appointments.filter(a => a.id !== appId);
    saveToStorage(STORAGE_KEYS.APPOINTMENTS, appointments);
    renderAll();
    showToast('Cita cancelada.');
  }
});

// Exportar JSON y Restaurar Demo
document.getElementById('btn-export-json').addEventListener('click', () => {
  const payload = {
    exportedAt: new Date().toISOString(),
    pets,
    appointments
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'patitas-felices-respaldo.json';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Archivo JSON descargado.');
});

document.getElementById('btn-reset-demo').addEventListener('click', () => {
  if (confirm('¿Restaurar las mascotas de ejemplo y limpiar las citas actuales?')) {
    pets = [...DEFAULT_PETS];
    appointments = [];
    saveToStorage(STORAGE_KEYS.PETS, pets);
    saveToStorage(STORAGE_KEYS.APPOINTMENTS, appointments);
    renderAll();
    showToast('Datos de demostración restaurados.');
  }
});

// Notificación Toast
let toastTimer;
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add('hidden');
  }, 3400);
}
