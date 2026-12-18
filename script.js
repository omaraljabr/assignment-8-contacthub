
const contactForm = document.getElementById('contactForm');
const contactName = document.getElementById('contactName');
const contactPhone = document.getElementById('contactPhone');
const contactEmail = document.getElementById('contactEmail');
const contactAddress = document.getElementById('contactAddress');
const contactGroup = document.getElementById('contactGroup');
const isFavorite = document.getElementById('isFavorite');
const isEmergency = document.getElementById('isEmergency');
const contactPhoto = document.getElementById('contactPhoto');
const photoPreview = document.getElementById('photoPreview');
const searchInput = document.getElementById('searchInput');
const contactsContainer = document.getElementById('contactsContainer');
const favoritesContainer = document.getElementById('favoritesContainer');
const emergencyContainer = document.getElementById('emergencyContainer');
const totalContacts = document.getElementById('totalContacts');
const totalFavorites = document.getElementById('totalFavorites');
const totalEmergency = document.getElementById('totalEmergency');
const contactsCount = document.getElementById('contactsCount');
const editContactId = document.getElementById('editContactId');
const modalTitle = document.getElementById('modalTitle');

const contactModal = new bootstrap.Modal(
  document.getElementById('contactModal')
);

let contacts = [];

try {
  contacts = JSON.parse(localStorage.getItem('contacts')) || [];
} catch {
  contacts = [];
}

let currentPhoto = '';

function saveToLocalStorage() {
  try {
    localStorage.setItem('contacts', JSON.stringify(contacts));
  } catch (error) {
    Swal.fire({
      icon: 'error',
      title: 'Storage is full',
      text: 'The selected photo may be too large. Please choose a smaller image.'
    });
  }
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

function initials(name) {
  return String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0] || '')
    .join('')
    .toUpperCase();
}

function avatarMarkup(contact, side = false) {
  const cls = side ? 'side-avatar' : 'contact-avatar';

  return `
    <div class="${cls}">
      ${
        contact.photo
          ? `<img src="${contact.photo}" alt="">`
          : escapeHTML(initials(contact.name))
      }
    </div>
  `;
}

function createContactCard(contact) {
  const id = escapeHTML(contact.id);
  const name = escapeHTML(contact.name);
  const phone = escapeHTML(contact.phone);
  const email = escapeHTML(contact.email || 'No email address');
  const group = escapeHTML(contact.group || 'Other');

  const safePhone = String(contact.phone || '')
    .replace(/[^\d+*#,;]/g, '');

  const safeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email || '')
    ? contact.email
    : '';

  return `
    <article class="contact-card">

      <div class="contact-card-top">
        ${avatarMarkup(contact)}

        <div class="contact-main">
          <h3>${name}</h3>
          <p class="phone-line">
            <i class="bi bi-telephone"></i> ${phone}
          </p>
        </div>

        <button
          class="favorite-toggle ${contact.favorite ? 'active' : ''}"
          data-action="favorite"
          data-id="${id}"
          title="Toggle favorite"
        >
          <i class="bi ${contact.favorite ? 'bi-star-fill' : 'bi-star'}"></i>
        </button>
      </div>

      <div class="contact-tags">
        <span class="badge">${group}</span>

        ${
          contact.emergency
            ? '<span class="badge emergency-badge"><i class="bi bi-heart-pulse-fill"></i> Emergency</span>'
            : ''
        }
      </div>

      ${
        safeEmail
          ? `<p class="contact-email"><i class="bi bi-envelope"></i> ${email}</p>`
          : ''
      }

      <div class="contact-footer">

        <div class="contact-actions">
          <a class="call-action" href="tel:${safePhone}" title="Call">
            <i class="bi bi-telephone-fill"></i>
          </a>

          ${
            safeEmail
              ? `<a class="email-action" href="mailto:${encodeURIComponent(safeEmail)}" title="Email">
                   <i class="bi bi-envelope-fill"></i>
                 </a>`
              : ''
          }
        </div>

        <div class="contact-actions">
          <button class="edit-action" data-action="edit" data-id="${id}" title="Edit">
            <i class="bi bi-pencil-fill"></i>
          </button>

          <button class="delete-action" data-action="delete" data-id="${id}" title="Delete">
            <i class="bi bi-trash-fill"></i>
          </button>
        </div>

      </div>
    </article>
  `;
}

function createSideContact(contact, emergency = false) {
  const safePhone = String(contact.phone || '')
    .replace(/[^\d+*#,;]/g, '');

  return `
    <div class="side-contact">
      ${avatarMarkup(contact, true)}

      <div class="side-contact-info">
        <strong>${escapeHTML(contact.name)}</strong>
        <small>${escapeHTML(contact.phone)}</small>
      </div>

      <a
        class="side-call"
        href="tel:${safePhone}"
        title="Call ${escapeHTML(contact.name)}"
      >
        <i class="bi bi-telephone-fill"></i>
      </a>
    </div>
  `;
}

function renderSideList(container, data, emptyText, emergency = false) {
  container.innerHTML = data.length
    ? data.map(contact => createSideContact(contact, emergency)).join('')
    : `<p class="side-empty">${emptyText}</p>`;
}

function updateStatistics() {
  totalContacts.textContent = contacts.length;

  totalFavorites.textContent =
    contacts.filter(c => c.favorite).length;

  totalEmergency.textContent =
    contacts.filter(c => c.emergency).length;

  contactsCount.textContent =
    `${contacts.length} contact${contacts.length === 1 ? '' : 's'}`;
}

function displayContacts(data = contacts) {
  contactsContainer.innerHTML = data.length
    ? data.map(createContactCard).join('')
    : `
      <div class="empty-state">
        <span class="empty-icon">
          <i class="bi bi-person-vcard"></i>
        </span>

        <strong>
          ${contacts.length ? 'No matching contacts' : 'No contacts found'}
        </strong>

        <p>
          ${contacts.length
            ? 'Try another search term.'
            : 'Add a contact to get started.'}
        </p>
      </div>
    `;

  renderSideList(
    favoritesContainer,
    contacts.filter(c => c.favorite),
    'No favorites yet'
  );

  renderSideList(
    emergencyContainer,
    contacts.filter(c => c.emergency),
    'No emergency contacts',
    true
  );

  updateStatistics();
}

function resetPhoto() {
  currentPhoto = '';
  photoPreview.innerHTML = '<i class="bi bi-person-fill"></i>';
  contactPhoto.value = '';
}

function openAddModal() {
  contactForm.reset();
  editContactId.value = '';
  resetPhoto();

  modalTitle.textContent = 'Add New Contact';

  contactForm.querySelector('[type="submit"]').innerHTML =
    '<i class="bi bi-check-lg"></i> Save Contact';

  contactModal.show();
}

window.openAddModal = openAddModal;

contactPhoto.addEventListener('change', () => {
  const file = contactPhoto.files?.[0];

  if (!file) return;

  if (!file.type.startsWith('image/')) {
    Swal.fire({
      icon: 'warning',
      title: 'Invalid file',
      text: 'Please select an image.'
    });
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    Swal.fire({
      icon: 'warning',
      title: 'Image is too large',
      text: 'Please choose an image smaller than 2 MB.'
    });

    contactPhoto.value = '';
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    currentPhoto = reader.result;

    photoPreview.innerHTML =
      `<img src="${currentPhoto}" alt="Contact photo">`;
  };

  reader.readAsDataURL(file);
});

function validateForm(name, phone, email) {
  if (name.length < 3) {
    Swal.fire({
      icon: 'warning',
      title: 'Invalid name',
      text: 'Name must contain at least 3 characters.'
    });
    return false;
  }

  if (!/^\+?[0-9\s\-()]{7,20}$/.test(phone)) {
    Swal.fire({
      icon: 'warning',
      title: 'Invalid phone number',
      text: 'Please enter a valid phone number.'
    });
    return false;
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    Swal.fire({
      icon: 'warning',
      title: 'Invalid email',
      text: 'Please enter a valid email address.'
    });
    return false;
  }

  return true;
}

contactForm.addEventListener('submit', event => {
  event.preventDefault();

  const name = contactName.value.trim();
  const phone = contactPhone.value.trim();
  const email = contactEmail.value.trim();

  if (!validateForm(name, phone, email)) return;

  const currentId = editContactId.value;

  const duplicate = contacts.some(c =>
    c.id !== currentId &&
    (
      c.phone.replace(/\D/g, '') === phone.replace(/\D/g, '') ||
      (
        email &&
        c.email &&
        c.email.toLowerCase() === email.toLowerCase()
      )
    )
  );

  if (duplicate) {
    Swal.fire({
      icon: 'warning',
      title: 'Contact already exists',
      text: 'This phone number or email is already saved.'
    });
    return;
  }

  const details = {
    name,
    phone,
    email,
    address: contactAddress.value.trim(),
    group: contactGroup.value,
    favorite: isFavorite.checked,
    emergency: isEmergency.checked,
    photo: currentPhoto
  };

  if (currentId) {
    const index = contacts.findIndex(c => c.id === currentId);

    if (index < 0) return;

    contacts[index] = {
      ...contacts[index],
      ...details
    };

  } else {
    contacts.push({
      id: (
        crypto.randomUUID
          ? crypto.randomUUID()
          : String(Date.now())
      ),
      ...details,
      createdAt: Date.now()
    });
  }

  saveToLocalStorage();
  displayContacts();

  contactModal.hide();
  contactForm.reset();
  editContactId.value = '';
  resetPhoto();

  Swal.fire({
    icon: 'success',
    title: currentId ? 'Contact updated!' : 'Contact added!',
    timer: 1400,
    showConfirmButton: false
  });
});

function editContact(id) {
  const contact = contacts.find(c => c.id === id);

  if (!contact) return;

  contactName.value = contact.name || '';
  contactPhone.value = contact.phone || '';
  contactEmail.value = contact.email || '';
  contactAddress.value = contact.address || '';
  contactGroup.value = contact.group || 'Other';

  isFavorite.checked = !!contact.favorite;
  isEmergency.checked = !!contact.emergency;

  editContactId.value = contact.id;
  currentPhoto = contact.photo || '';

  photoPreview.innerHTML = currentPhoto
    ? `<img src="${currentPhoto}" alt="Contact photo">`
    : '<i class="bi bi-person-fill"></i>';

  modalTitle.textContent = 'Edit Contact';

  contactForm.querySelector('[type="submit"]').innerHTML =
    '<i class="bi bi-check-lg"></i> Update Contact';

  contactModal.show();
}

function deleteContact(id) {
  const contact = contacts.find(c => c.id === id);

  if (!contact) return;

  Swal.fire({
    title: 'Delete contact?',
    text: `Do you want to delete ${contact.name}?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    cancelButtonColor: '#9299a8',
    confirmButtonText: 'Yes, delete',
    cancelButtonText: 'Cancel'
  }).then(result => {
    if (!result.isConfirmed) return;

    contacts = contacts.filter(c => c.id !== id);

    saveToLocalStorage();
    displayContacts();

    Swal.fire({
      icon: 'success',
      title: 'Deleted',
      timer: 1100,
      showConfirmButton: false
    });
  });
}

function toggleFavorite(id) {
  const c = contacts.find(item => item.id === id);

  if (!c) return;

  c.favorite = !c.favorite;

  saveToLocalStorage();
  filterAndDisplay();
}

function filterAndDisplay() {
  const term = searchInput.value.toLowerCase().trim();

  displayContacts(
    contacts.filter(c =>
      [c.name, c.phone, c.email, c.address, c.group]
        .some(value =>
          String(value || '').toLowerCase().includes(term)
        )
    )
  );
}

searchInput.addEventListener('input', filterAndDisplay);

document.addEventListener('keydown', event => {
  if (
    (event.ctrlKey || event.metaKey) &&
    event.key.toLowerCase() === 'k'
  ) {
    event.preventDefault();
    searchInput.focus();
  }
});

document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');

  if (!button) return;

  const { action, id } = button.dataset;

  if (action === 'edit') editContact(id);
  if (action === 'delete') deleteContact(id);
  if (action === 'favorite') toggleFavorite(id);
});

displayContacts();
