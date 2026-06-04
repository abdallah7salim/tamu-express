export const el = (id) => document.getElementById(id);

export const nodes = {
  setupNotice: el('setupNotice'),
  accountLabel: el('accountLabel'),
  logoutButton: el('logoutButton'),
  propertyGrid: el('propertyGrid'),
  emptyListings: el('emptyListings'),
  searchInput: el('searchInput'),
  priceFilter: el('priceFilter'),
  authEmail: el('authEmail'),
  authPassword: el('authPassword'),
  authName: el('authName'),
  loginButton: el('loginButton'),
  registerButton: el('registerButton'),
  propertyForm: el('propertyForm'),
  propertyId: el('propertyId'),
  titleInput: el('titleInput'),
  rentInput: el('rentInput'),
  depositInput: el('depositInput'),
  campusInput: el('campusInput'),
  locationInput: el('locationInput'),
  descriptionInput: el('descriptionInput'),
  latInput: el('latInput'),
  lngInput: el('lngInput'),
  photoInput: el('photoInput'),
  photoPreview: el('photoPreview'),
  clearFormButton: el('clearFormButton'),
  ownerProperties: el('ownerProperties'),
  bookingDialog: el('bookingDialog'),
  bookingForm: el('bookingForm'),
  bookingPropertyId: el('bookingPropertyId'),
  tenantNameInput: el('tenantNameInput'),
  tenantEmailInput: el('tenantEmailInput'),
  tenantPhoneInput: el('tenantPhoneInput'),
  bookingMessageInput: el('bookingMessageInput'),
  cancelBookingButton: el('cancelBookingButton'),
  bookingEmailInput: el('bookingEmailInput'),
  loadBookingsButton: el('loadBookingsButton'),
  bookingList: el('bookingList'),
  toast: el('toast'),
};

export function toast(message) {
  nodes.toast.textContent = message;
  nodes.toast.classList.remove('hidden');
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => nodes.toast.classList.add('hidden'), 3600);
}
