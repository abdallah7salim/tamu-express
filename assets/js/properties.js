import { openBooking } from './bookings.js';
import { nodes, toast } from './dom.js';
import { renderMarkers } from './map.js';
import { PLACEHOLDER_IMAGE, state } from './state.js';
import { escapeAttr, escapeHtml, money, numberOrNull, truncate } from './utils.js';

export async function loadProperties() {
  if (!state.supabase) return;

  const { data, error } = await state.supabase
    .from('properties')
    .select('*')
    .eq('status', 'available')
    .order('created_at', { ascending: false });

  if (error) return toast(error.message);

  state.properties = data || [];
  renderProperties();
}

export function renderProperties() {
  const properties = filteredProperties();
  nodes.propertyGrid.innerHTML = properties.map(renderPropertyCard).join('');
  nodes.emptyListings.classList.toggle('hidden', properties.length > 0);
  renderMarkers(properties);

  nodes.propertyGrid.querySelectorAll('[data-book]').forEach((button) => {
    button.addEventListener('click', () => openBooking(button.dataset.book));
  });
}

export async function saveProperty(event) {
  event.preventDefault();
  if (!state.supabase) return toast('Connect Supabase first.');

  const user = state.session?.user;
  if (!user) return toast('Sign in as a landlord first.');

  const imageUrls = await uploadImages(user.id);
  const existing = nodes.propertyId.value;
  const payload = {
    landlord_id: user.id,
    title: nodes.titleInput.value.trim(),
    rent: Number(nodes.rentInput.value),
    deposit: Number(nodes.depositInput.value || 0),
    campus: nodes.campusInput.value.trim() || null,
    location: nodes.locationInput.value.trim(),
    description: nodes.descriptionInput.value.trim() || null,
    latitude: numberOrNull(nodes.latInput.value),
    longitude: numberOrNull(nodes.lngInput.value),
    status: 'available',
  };

  if (!payload.title || !payload.rent || !payload.location) {
    return toast('Title, rent, and location are required.');
  }

  if (imageUrls.length) payload.image_urls = imageUrls;

  const query = existing
    ? state.supabase.from('properties').update(payload).eq('id', existing)
    : state.supabase.from('properties').insert(payload);

  const { error } = await query;
  if (error) return toast(error.message);

  clearPropertyForm();
  await loadProperties();
  await loadOwnerProperties();
  toast(existing ? 'Property updated.' : 'Property saved.');
}

export async function loadOwnerProperties() {
  if (!state.supabase || !state.session?.user) {
    nodes.ownerProperties.innerHTML = '<p class="empty">Sign in to manage your listings.</p>';
    return;
  }

  const { data, error } = await state.supabase
    .from('properties')
    .select('*')
    .eq('landlord_id', state.session.user.id)
    .order('created_at', { ascending: false });

  if (error) return toast(error.message);

  nodes.ownerProperties.innerHTML = (data || []).map(renderOwnerItem).join('') || '<p class="empty">No properties added yet.</p>';

  nodes.ownerProperties.querySelectorAll('[data-edit]').forEach((button) => {
    button.addEventListener('click', () => editProperty(data.find((item) => item.id === button.dataset.edit)));
  });
  nodes.ownerProperties.querySelectorAll('[data-delete]').forEach((button) => {
    button.addEventListener('click', () => deleteProperty(button.dataset.delete));
  });
}

export function clearPropertyForm() {
  nodes.propertyForm.reset();
  nodes.propertyId.value = '';
  nodes.photoPreview.innerHTML = '';
}

export function previewPhotos() {
  const files = [...nodes.photoInput.files].slice(0, 6);
  nodes.photoPreview.innerHTML = '';
  files.forEach((file) => {
    const image = document.createElement('img');
    image.src = URL.createObjectURL(file);
    image.alt = file.name;
    nodes.photoPreview.appendChild(image);
  });
}

function filteredProperties() {
  const query = nodes.searchInput.value.trim().toLowerCase();
  const maxRent = Number(nodes.priceFilter.value || 0);

  return state.properties.filter((property) => {
    const text = [property.title, property.campus, property.location, property.description].filter(Boolean).join(' ').toLowerCase();
    const matchesText = !query || text.includes(query);
    const matchesPrice = !maxRent || Number(property.rent) <= maxRent;
    return matchesText && matchesPrice;
  });
}

function renderPropertyCard(property) {
  const image = property.image_urls?.[0] || PLACEHOLDER_IMAGE;
  const campus = property.campus || 'Near campus';

  return `
    <article class="property-card">
      <img src="${escapeAttr(image)}" alt="${escapeAttr(property.title || 'Rental property')}">
      <div class="property-body">
        <div class="meta-row">
          <span class="tag">${escapeHtml(campus)}</span>
          <span class="price">${money(property.rent)}</span>
        </div>
        <h3>${escapeHtml(property.title || 'Untitled property')}</h3>
        <p class="muted">${escapeHtml(property.location || 'Location not added')}</p>
        <p>${escapeHtml(truncate(property.description || 'Contact the landlord for viewing details.', 110))}</p>
        <button class="primary-button" type="button" data-book="${property.id}">Request booking</button>
      </div>
    </article>
  `;
}

function renderOwnerItem(property) {
  return `
    <article class="owner-item">
      <strong>${escapeHtml(property.title)}</strong>
      <span class="muted">${escapeHtml(property.location || '')} | ${money(property.rent)}</span>
      <div class="owner-actions">
        <button class="secondary-button" type="button" data-edit="${property.id}">Edit</button>
        <button class="danger-button" type="button" data-delete="${property.id}">Delete</button>
      </div>
    </article>
  `;
}

function editProperty(property) {
  if (!property) return;

  window.location.hash = 'landlord';
  nodes.propertyId.value = property.id;
  nodes.titleInput.value = property.title || '';
  nodes.rentInput.value = property.rent || '';
  nodes.depositInput.value = property.deposit || '';
  nodes.campusInput.value = property.campus || '';
  nodes.locationInput.value = property.location || '';
  nodes.descriptionInput.value = property.description || '';
  nodes.latInput.value = property.latitude || '';
  nodes.lngInput.value = property.longitude || '';
  nodes.photoPreview.innerHTML = (property.image_urls || []).map((src) => `<img src="${escapeAttr(src)}" alt="">`).join('');
}

async function deleteProperty(id) {
  if (!confirm('Delete this property?')) return;

  const { error } = await state.supabase.from('properties').delete().eq('id', id);
  if (error) return toast(error.message);

  await loadProperties();
  await loadOwnerProperties();
  toast('Property deleted.');
}

async function uploadImages(userId) {
  const files = [...nodes.photoInput.files].slice(0, 6);
  if (!files.length) return [];

  const urls = [];
  for (const file of files) {
    const safeName = file.name.replace(/[^a-z0-9._-]/gi, '-').toLowerCase();
    const path = `${userId}/${crypto.randomUUID()}-${safeName}`;
    const { error } = await state.supabase.storage.from('property-images').upload(path, file, { upsert: false });
    if (error) {
      toast(error.message);
      continue;
    }

    const { data } = state.supabase.storage.from('property-images').getPublicUrl(path);
    urls.push(data.publicUrl);
  }

  return urls;
}
