import { createClient } from '@supabase/supabase-js';
import './style.css';

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

const demoApps = [
  { id: 'demo-1', title: 'Graph Buddy', description: 'Plot it, tweak it, understand it. Your graphing sidekick.', category: 'Study', price: 0, author: 'julesmakes', accent: 'mint', icon: '⌁', downloads: 1200 },
  { id: 'demo-2', title: 'Pocket Sudoku', description: 'A whole brain break, tucked right into your calculator.', category: 'Games', price: 1.99, author: 'mika.dev', accent: 'orange', icon: '▦', downloads: 980 },
  { id: 'demo-3', title: 'Formula Flow', description: 'The formulas you need, right when you need them.', category: 'Study', price: 0, author: 'algebra.alex', accent: 'lavender', icon: 'π', downloads: 870 },
  { id: 'demo-4', title: 'Pixel Quest', description: 'A tiny adventure for the long gaps between classes.', category: 'Games', price: 2.5, author: 'tinybyte', accent: 'pink', icon: '✳', downloads: 760 },
  { id: 'demo-5', title: 'Unit Switch', description: 'Convert units in a blink. No more second guessing.', category: 'Tools', price: 0, author: 'calcclub', accent: 'blue', icon: '↔', downloads: 690 },
  { id: 'demo-6', title: 'Study Sprint', description: 'A no-fuss timer for getting into your focus zone.', category: 'Study', price: 0.99, author: 'julesmakes', accent: 'yellow', icon: '◷', downloads: 610 },
  { id: 'demo-7', title: 'Maze Runner', description: 'Find your way out. Then do it again, a little faster.', category: 'Games', price: 1.5, author: 'mika.dev', accent: 'green', icon: '⌗', downloads: 540 },
  { id: 'demo-8', title: 'Number Notes', description: 'A handy notepad for your thoughts and calculations.', category: 'Tools', price: 0, author: 'calcclub', accent: 'coral', icon: '✎', downloads: 430 }
];

const state = { apps: [...demoApps], category: 'All', query: '', popular: true, user: null, authMode: 'signup' };
const $ = (selector) => document.querySelector(selector);
const appGrid = $('#app-grid');
const toast = (message) => {
  const node = $('#toast');
  node.textContent = message;
  node.classList.add('visible');
  window.setTimeout(() => node.classList.remove('visible'), 3200);
};

function priceLabel(price) {
  return Number(price) === 0 ? 'FREE' : `$${Number(price).toFixed(2)}`;
}

function renderApps() {
  const apps = state.apps
    .filter((app) => state.category === 'All' || app.category === state.category)
    .filter((app) => `${app.title} ${app.description} ${app.category} ${app.author}`.toLowerCase().includes(state.query))
    .sort((a, b) => state.popular ? (b.downloads ?? 0) - (a.downloads ?? 0) : a.title.localeCompare(b.title));
  appGrid.innerHTML = apps.map((app) => `
    <article class="app-card">
      <div class="card-art ${escapeHtml(app.accent || 'mint')}"><span class="card-category">${escapeHtml(app.category)}</span><span class="card-art-icon">${escapeHtml(app.icon || '✳')}</span><span class="card-art-orbit"></span></div>
      <div class="card-content"><div class="card-title-row"><h3>${escapeHtml(app.title)}</h3><span class="card-price">${priceLabel(app.price)}</span></div><p class="card-description">${escapeHtml(app.description)}</p><div class="card-footer"><span class="creator-avatar ${escapeHtml(app.accent || 'mint')}">${escapeHtml((app.author || 'B').slice(0, 1).toUpperCase())}</span><span class="creator-name">by <b>${escapeHtml(app.author || 'blitle maker')}</b></span><button class="card-buy" data-app-id="${escapeHtml(app.id)}" aria-label="${Number(app.price) === 0 ? 'Get' : 'Buy'} ${escapeHtml(app.title)}">${Number(app.price) === 0 ? 'Get app ↗' : `Get for ${priceLabel(app.price)} ↗`}</button></div></div>
    </article>`).join('');
  $('#empty-state').classList.toggle('hidden', apps.length > 0);
  appGrid.classList.toggle('hidden', apps.length === 0);
  $('#app-count').textContent = String(state.apps.length).padStart(2, '0');
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function setUser(user) {
  state.user = user;
  $('#login-button').classList.toggle('hidden', Boolean(user));
  $('#signup-button').classList.toggle('hidden', Boolean(user));
  $('#account-button').classList.toggle('hidden', !user);
  $('#account-button').textContent = user?.email?.slice(0, 1).toUpperCase() || 'B';
}

async function loadApps() {
  if (!supabase) return;
  const { data, error } = await supabase.from('apps').select('id,title,description,category,price,author,file_path,created_at').eq('status', 'published').order('created_at', { ascending: false });
  if (error) {
    toast(`Could not load community apps: ${error.message}`);
    return;
  }
  if (data?.length) state.apps = [...data.map((app) => ({ ...app, downloads: 0, accent: 'mint', icon: app.category === 'Games' ? '✳' : app.category === 'Study' ? 'π' : '⌁' })), ...demoApps];
  renderApps();
}

function openAuth(mode = 'signup') {
  state.authMode = mode;
  updateAuthCopy();
  $('#auth-message').textContent = '';
  $('#auth-modal').showModal();
}

function updateAuthCopy() {
  const signup = state.authMode === 'signup';
  $('#auth-title').textContent = signup ? 'Make yourself at home.' : 'Good to have you back.';
  $('#auth-description').textContent = signup ? 'Create an account to share your app with the community.' : 'Log in to manage your apps and share something new.';
  $('#auth-submit').innerHTML = `${signup ? 'Create account' : 'Log in'} <span>↗</span>`;
  $('#auth-toggle-copy').innerHTML = signup ? 'Already have an account? <button type="button" class="inline-button" id="auth-toggle">Log in</button>' : 'New to Blitle? <button type="button" class="inline-button" id="auth-toggle">Create account</button>';
  $('#auth-form [name="password"]').autocomplete = signup ? 'new-password' : 'current-password';
  $('#auth-toggle').addEventListener('click', () => {
    state.authMode = signup ? 'login' : 'signup';
    $('#auth-message').textContent = '';
    updateAuthCopy();
  }, { once: true });
}

function openListing() {
  if (!state.user && supabase) {
    toast('Create an account or log in before listing an app.');
    openAuth();
    return;
  }
  if (!supabase) {
    toast('Connect Supabase to publish and store your app.');
    return;
  }
  $('#listing-message').textContent = '';
  $('#listing-modal').showModal();
}

async function handleAuth(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const email = String(form.get('email'));
  const password = String(form.get('password'));
  const submit = $('#auth-submit');
  const message = $('#auth-message');
  if (!supabase) {
    message.textContent = 'Add your Supabase URL and publishable key to enable accounts.';
    return;
  }
  submit.disabled = true;
  message.textContent = 'One moment...';
  const result = state.authMode === 'signup'
    ? await supabase.auth.signUp({ email, password })
    : await supabase.auth.signInWithPassword({ email, password });
  submit.disabled = false;
  if (result.error) {
    message.textContent = result.error.message;
    return;
  }
  if (state.authMode === 'signup' && !result.data.session) {
    message.textContent = 'Check your email for a confirmation link, then come back to log in.';
    return;
  }
  setUser(result.data.user);
  $('#auth-modal').close();
  toast(state.authMode === 'signup' ? 'Welcome to Blitle! You can list your first app.' : 'Welcome back!');
}

async function handleListing(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const file = form.get('file');
  const message = $('#listing-message');
  const submit = $('#listing-submit');
  if (!(file instanceof File) || !file.name.toLowerCase().endsWith('.g3a')) {
    message.textContent = 'Please choose a .g3a file.';
    return;
  }
  if (file.size > MAX_FILE_SIZE) {
    message.textContent = 'That file is over 2 MB. Please choose a smaller .g3a file.';
    return;
  }
  if (!supabase || !state.user) {
    message.textContent = 'Connect Supabase and log in to publish your app.';
    return;
  }
  submit.disabled = true;
  message.textContent = 'Uploading your app...';
  const objectPath = `${state.user.id}/${crypto.randomUUID()}.g3a`;
  const { error: uploadError } = await supabase.storage.from('app-files').upload(objectPath, file, { contentType: 'application/octet-stream', upsert: false });
  if (uploadError) {
    submit.disabled = false;
    message.textContent = `Upload failed: ${uploadError.message}`;
    return;
  }
  const listing = {
    user_id: state.user.id,
    title: String(form.get('title')).trim(),
    description: String(form.get('description')).trim(),
    category: String(form.get('category')),
    price: Number(form.get('price')),
    file_path: objectPath,
    author: state.user.email?.split('@')[0] || 'blitle maker',
    status: 'published'
  };
  const { data, error: insertError } = await supabase.from('apps').insert(listing).select().single();
  if (insertError) {
    const { error: cleanupError } = await supabase.storage.from('app-files').remove([objectPath]);
    submit.disabled = false;
    message.textContent = cleanupError
      ? `Listing failed: ${insertError.message}. The uploaded file also needs cleanup: ${cleanupError.message}`
      : `Listing failed: ${insertError.message}`;
    return;
  }
  state.apps.unshift({ ...data, downloads: 0, accent: 'mint', icon: '✳' });
  renderApps();
  event.currentTarget.reset();
  $('#upload-title').textContent = 'Choose your .g3a file';
  $('#upload-hint').textContent = 'Up to 2 MB · .g3a files only';
  $('#listing-modal').close();
  submit.disabled = false;
  toast('Your app is live on Blitle. Nice work!');
}

$('#login-button').addEventListener('click', () => openAuth('login'));
$('#signup-button').addEventListener('click', () => openAuth('signup'));
$('#account-button').addEventListener('click', async () => {
  if (state.user && confirm(`Logged in as ${state.user.email}. Sign out?`)) {
    const { error } = await supabase.auth.signOut();
    if (error) toast(`Could not sign out: ${error.message}`);
    else { setUser(null); toast('You are signed out.'); }
  }
});
['#hero-create-button', '#bottom-create-button', '#creator-button'].forEach((selector) => $(selector).addEventListener('click', openListing));
$('#auth-form').addEventListener('submit', handleAuth);
$('#listing-form').addEventListener('submit', handleListing);
document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => button.closest('dialog').close()));
document.querySelectorAll('.modal').forEach((modal) => modal.addEventListener('click', (event) => {
  if (event.target === modal) modal.close();
}));
document.querySelectorAll('.category-pill').forEach((button) => button.addEventListener('click', () => {
  document.querySelector('.category-pill.selected').classList.remove('selected');
  button.classList.add('selected');
  state.category = button.dataset.category;
  renderApps();
}));
$('#search-input').addEventListener('input', (event) => { state.query = event.target.value.trim().toLowerCase(); renderApps(); });
$('#search-input').addEventListener('keydown', (event) => {
  if (event.key === 'Escape') { event.target.value = ''; state.query = ''; renderApps(); }
});
document.addEventListener('keydown', (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    $('#search-input').focus();
    $('#search-input').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
});
$('#sort-button').addEventListener('click', (event) => {
  state.popular = !state.popular;
  event.currentTarget.innerHTML = `${state.popular ? '✦ &nbsp; Popular' : 'A–Z &nbsp; Name'}`;
  renderApps();
});
$('#app-grid').addEventListener('click', (event) => {
  const button = event.target.closest('[data-app-id]');
  if (!button) return;
  const app = state.apps.find((item) => item.id === button.dataset.appId);
  if (app?.file_path && supabase && Number(app.price) === 0) {
    const { data } = supabase.storage.from('app-files').getPublicUrl(app.file_path);
    window.open(data.publicUrl, '_blank', 'noopener,noreferrer');
    return;
  }
  $('#buy-modal').showModal();
});
$('#g3a-file').addEventListener('change', (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  $('#upload-title').textContent = file.name;
  $('#upload-hint').textContent = `${(file.size / (1024 * 1024)).toFixed(2)} MB · ${file.size > MAX_FILE_SIZE ? 'Too large — maximum is 2 MB' : 'Looks good'}`;
});

renderApps();
if (supabase) {
  supabase.auth.getSession().then(({ data, error }) => {
    if (error) toast(`Could not restore your session: ${error.message}`);
    setUser(data?.session?.user || null);
  });
  supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user || null));
  loadApps();
}
