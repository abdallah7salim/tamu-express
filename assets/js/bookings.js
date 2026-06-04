import { nodes, toast } from './dom.js';
import { state } from './state.js';
import { escapeHtml, money } from './utils.js';

export function openBooking(propertyId) {
  nodes.bookingPropertyId.value = propertyId;
  nodes.bookingForm.reset();
  nodes.bookingPropertyId.value = propertyId;
  nodes.bookingDialog.showModal();
}

export async function submitBooking(event) {
  event.preventDefault();
  if (!state.supabase) return toast('Connect Supabase first.');

  const property = state.properties.find((item) => item.id === nodes.bookingPropertyId.value);
  if (!property) return toast('Property not found.');

  const payload = {
    property_id: property.id,
    landlord_id: property.landlord_id,
    tenant_name: nodes.tenantNameInput.value.trim(),
    tenant_email: nodes.tenantEmailInput.value.trim(),
    tenant_phone: nodes.tenantPhoneInput.value.trim(),
    message: nodes.bookingMessageInput.value.trim() || null,
    status: 'pending',
  };

  const { error } = await state.supabase.from('bookings').insert(payload);
  if (error) return toast(error.message);

  nodes.bookingDialog.close();
  toast('Booking request sent.');
}

export async function loadBookings() {
  if (!state.supabase) return toast('Connect Supabase first.');

  const email = nodes.bookingEmailInput.value.trim();
  let query = state.supabase.from('bookings').select('*, properties(title, location, rent)').order('created_at', { ascending: false });

  if (state.session?.user && !email) {
    query = query.eq('landlord_id', state.session.user.id);
  } else if (email) {
    query = query.eq('tenant_email', email);
  } else {
    return toast('Enter tenant email or sign in as a landlord.');
  }

  const { data, error } = await query;
  if (error) return toast(error.message);

  nodes.bookingList.innerHTML = (data || []).map(renderBooking).join('') || '<p class="empty">No booking requests found.</p>';
}

function renderBooking(booking) {
  return `
    <article class="booking-item">
      <strong>${escapeHtml(booking.properties?.title || 'Property')}</strong>
      <span class="muted">${escapeHtml(booking.properties?.location || '')} | ${money(booking.properties?.rent || 0)}</span>
      <span>${escapeHtml(booking.tenant_name)} | ${escapeHtml(booking.tenant_phone)} | ${escapeHtml(booking.status)}</span>
      <p>${escapeHtml(booking.message || 'No message added.')}</p>
    </article>
  `;
}
