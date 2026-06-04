import { SUPABASE_CONFIG_URL } from './state.js';

export async function getConfig() {
  if (window.CAMPUSRENT_CONFIG?.supabaseUrl && window.CAMPUSRENT_CONFIG?.supabaseAnonKey) {
    return window.CAMPUSRENT_CONFIG;
  }

  try {
    const response = await fetch(SUPABASE_CONFIG_URL);
    if (response.ok) return response.json();
  } catch {
    await loadLocalConfigScript();
    return window.CAMPUSRENT_CONFIG || {};
  }

  await loadLocalConfigScript();
  return window.CAMPUSRENT_CONFIG || {};
}

function loadLocalConfigScript() {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'assets/js/config.local.js';
    script.onload = resolve;
    script.onerror = resolve;
    document.head.appendChild(script);
  });
}
