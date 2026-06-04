import { el } from './dom.js';
import { state } from './state.js';

export function initRouter() {
  const links = [...document.querySelectorAll('[data-route]')];
  const views = {
    home: el('homeView'),
    landlord: el('landlordView'),
    bookings: el('bookingsView'),
  };

  function route() {
    const name = window.location.hash.replace('#', '') || 'home';
    Object.entries(views).forEach(([key, view]) => view.classList.toggle('active-view', key === name));
    links.forEach((link) => link.classList.toggle('active', link.dataset.route === name));
    if (name === 'home') window.setTimeout(() => state.map?.invalidateSize(), 120);
  }

  window.addEventListener('hashchange', route);
  route();
}
