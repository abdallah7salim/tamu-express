import { nodes, toast } from './dom.js';
import { state } from './state.js';

export function updateAuthUi() {
  const user = state.session?.user;
  nodes.accountLabel.textContent = user?.email || 'Guest';
  nodes.logoutButton.classList.toggle('hidden', !user);
  nodes.authEmail.value = user?.email || nodes.authEmail.value;
}

export async function login() {
  if (!state.supabase) return toast('Connect Supabase first.');

  const email = nodes.authEmail.value.trim();
  const password = nodes.authPassword.value;
  if (!email || !password) return toast('Email and password are required.');

  const { error } = await state.supabase.auth.signInWithPassword({ email, password });
  if (error) return toast(error.message);
  toast('Signed in.');
}

export async function register() {
  if (!state.supabase) return toast('Connect Supabase first.');

  const email = nodes.authEmail.value.trim();
  const password = nodes.authPassword.value;
  const fullName = nodes.authName.value.trim();
  if (!email || !password) return toast('Email and password are required.');

  const { data, error } = await state.supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });

  if (error) return toast(error.message);

  if (data.user) {
    await state.supabase.from('profiles').upsert({ id: data.user.id, full_name: fullName, role: 'landlord' });
  }

  toast('Registration created. Check email confirmation settings in Supabase.');
}

export async function logout() {
  if (!state.supabase) return;
  await state.supabase.auth.signOut();
  toast('Signed out.');
}
