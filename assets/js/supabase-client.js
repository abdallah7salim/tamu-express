import { updateAuthUi } from './auth.js';
import { getConfig } from './config.js';
import { nodes } from './dom.js';
import { loadOwnerProperties, loadProperties } from './properties.js';
import { state } from './state.js';

export async function initSupabase() {
  const config = await getConfig();
  if (!config.supabaseUrl || !config.supabaseAnonKey || !window.supabase) {
    nodes.setupNotice.classList.remove('hidden');
    return;
  }

  state.supabase = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey);

  const { data } = await state.supabase.auth.getSession();
  state.session = data.session;
  updateAuthUi();

  state.supabase.auth.onAuthStateChange((_event, session) => {
    state.session = session;
    updateAuthUi();
    loadOwnerProperties();
  });

  await loadProperties();
  await loadOwnerProperties();
}
