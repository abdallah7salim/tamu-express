import { login, logout, register } from './auth.js';
import { loadBookings, submitBooking } from './bookings.js';
import { nodes } from './dom.js';
import { initMap } from './map.js';
import { clearPropertyForm, previewPhotos, renderProperties, saveProperty } from './properties.js';
import { initRouter } from './router.js';
import { initSupabase } from './supabase-client.js';

function wireEvents() {
  nodes.searchInput.addEventListener('input', renderProperties);
  nodes.priceFilter.addEventListener('change', renderProperties);
  nodes.loginButton.addEventListener('click', login);
  nodes.registerButton.addEventListener('click', register);
  nodes.logoutButton.addEventListener('click', logout);
  nodes.propertyForm.addEventListener('submit', saveProperty);
  nodes.clearFormButton.addEventListener('click', clearPropertyForm);
  nodes.photoInput.addEventListener('change', previewPhotos);
  nodes.cancelBookingButton.addEventListener('click', () => nodes.bookingDialog.close());
  nodes.bookingForm.addEventListener('submit', submitBooking);
  nodes.loadBookingsButton.addEventListener('click', loadBookings);
}

initRouter();
initMap();
wireEvents();
initSupabase();
