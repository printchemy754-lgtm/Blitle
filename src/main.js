import { createClient } from '@supabase/supabase-js';
import './style.css';

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const MAX_PHOTO_SIZE = 2 * 1024 * 1024;
let confirmationNoticePending = window.location.hash.includes('type=signup');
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

const state = {
  apps: [...demoApps],
  profiles: new Map(),
  profile: null,
  user: null,
  category: 'All',
  query: '',
  popular: true,
  authMode: 'signup',
  photoPreviewUrl: null
};
const $ = (selector) => document.querySelector(selector);
const appGrid = $('#app-grid');
function showConfirmationNotice(session) {
  if (!confirmationNoticePending || !session?.user) return;
  confirmationNoticePending = false;
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
  toast('Email confirmed! You are signed in. Set up your developer profile to get started.');
}

const toast = (message) => {
  const node = $('#toast');
  node.textContent = message;
  node.classList.add('visible');
  window.setTimeout(() => node.classList.remove('visible'), 3200);
};

function priceLabel(price) {
  return Number(price) === 0 ? 'FREE' : `$${Number(price).toFixed(2)}`;
}

function storageFailureMessage(action, bucket, error) {
  const missingBucket = error.statusCode === 404 || error.message.toLowerCase().includes('bucket not found');
  if (missingBucket) {
    return `${action} failed: Supabase Storage bucket "${bucket}" is missing. Run supabase/schema.sql in the Supabase SQL Editor, then try again.`;
  }
  return `${action} failed: ${error.message}`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function profileFor(app) {
  return (app.user_id && state.profiles.get(app.user_id)) || {
    display_name: app.author || 'blitle maker',
    bio: 'A member of the Blitle community.',
    accent: app.accent || 'mint'
  };
}

function avatarUrl(profile) {
  if (profile?.avatar_url) return profile.avatar_url;
  if (!supabase || !profile?.avatar_path) return '';
  return supabase.storage.from('profile-photos').getPublicUrl(profile.avatar_path).data.publicUrl;
}

function avatarMarkup(profile, className = '') {
  const imageUrl = avatarUrl(profile);
  const initial = (profile?.display_name || 'B').trim().slice(0, 1).toUpperCase() || 'B';
  return `<span class="creator-avatar ${escapeHtml(profile?.accent || 'mint')} ${escapeHtml(className)}">${imageUrl
    ? `<img src="${escapeHtml(imageUrl)}" alt="" loading="lazy" />`
    : escapeHtml(initial)}</span>`;
}

function renderApps() {
  const apps = state.apps
    .filter((app) => state.category === 'All' || app.category === state.category)
    .filter((app) => {
      const author = profileFor(app).display_name;
      return `${app.title} ${app.description} ${app.category} ${author}`.toLowerCase().includes(state.query);
    })
    .sort((a, b) => state.popular ? (b.downloads ?? 0) - (a.downloads ?? 0) : a.title.localeCompare(b.title));
  appGrid.innerHTML = apps.map((app) => {
    const profile = profileFor(app);
    return `
    <article class="app-card">
      <div class="card-art ${escapeHtml(app.accent || 'mint')}"><span class="card-category">${escapeHtml(app.category)}</span><span class="card-art-icon">${escapeHtml(app.icon || '✳')}</span><span class="card-art-orbit"></span></div>
      <div class="card-content"><div class="card-title-row"><h3>${escapeHtml(app.title)}</h3><span class="card-price">${priceLabel(app.price)}</span></div><p class="card-description">${escapeHtml(app.description)}</p><div class="card-footer">${avatarMarkup(profile)}<span class="creator-name">by <button class="creator-link" data-profile-user-id="${escapeHtml(app.user_id || '')}" data-profile-name="${escapeHtml(profile.display_name)}">${escapeHtml(profile.display_name)}</button></span><button class="card-buy" data-app-id="${escapeHtml(app.id)}" aria-label="${Number(app.price) === 0 ? 'Get' : 'Buy'} ${escapeHtml(app.title)}">${Number(app.price) === 0 ? 'Get app ↗' : `Get for ${priceLabel(app.price)} ↗`}</button></div></div>
    </article>`;
  }).join('');
  $('#empty-state').classList.toggle('hidden', apps.length > 0);
  appGrid.classList.toggle('hidden', apps.length === 0);
  $('#app-count').textContent = String(state.apps.length).padStart(2, '0');
}

function setProfileAvatar(node, profile) {
  node.replaceChildren();
  const imageUrl = avatarUrl(profile);
  if (imageUrl) {
    const image = document.createElement('img');
    image.src = imageUrl;
    image.alt = `${profile.display_name || 'Developer'} profile`;
    image.className = 'profile-avatar-photo';
    node.append(image);
  } else {
    node.textContent = (profile?.display_name || 'B').trim().slice(0, 1).toUpperCase() || 'B';
  }
}

function setHeaderAvatar() {
  const button = $('#account-button');
  if (!state.user) return;
  button.replaceChildren();
  const imageUrl = avatarUrl(state.profile);
  if (imageUrl) {
    const image = document.createElement('img');
    image.src = imageUrl;
    image.alt = '';
    button.append(image);
  } else {
    button.textContent = (state.profile?.display_name || state.user.email || 'B').trim().slice(0, 1).toUpperCase();
  }
  button.setAttribute('aria-label', `Open ${state.profile?.display_name || 'your'} developer profile`);
}

function setUser(user) {
  state.user = user;
  if (!user) state.profile = null;
  $('#login-button').classList.toggle('hidden', Boolean(user));
  $('#signup-button').classList.toggle('hidden', Boolean(user));
  $('#account-button').classList.toggle('hidden', !user);
  if (user) setHeaderAvatar();
}

async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('user_id,display_name,bio,avatar_path')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) {
    toast(`Could not load developer profile: ${error.message}`);
    return null;
  }
  if (data) state.profiles.set(userId, data);
  return data;
}

async function loadOwnProfile(user = state.user) {
  if (!supabase || !user) return;
  const existing = await fetchProfile(user.id);
  state.profile = existing || {
    user_id: user.id,
    display_name: user.email?.split('@')[0] || 'blitle maker',
    bio: '',
    avatar_path: null
  };
  state.profiles.set(user.id, state.profile);
  setHeaderAvatar();
  renderApps();
}

async function loadApps() {
  if (!supabase) return;
  const { data, error } = await supabase.from('apps')
    .select('id,user_id,title,description,category,price,author,file_path,created_at')
    .eq('status', 'published')
    .order('created_at', { ascending: false });
  if (error) {
    toast(`Could not load community apps: ${error.message}`);
    return;
  }
  const userIds = [...new Set((data || []).map((app) => app.user_id))];
  if (userIds.length) {
    const { data: profiles, error: profileError } = await supabase.from('profiles')
      .select('user_id,display_name,bio,avatar_path')
      .in('user_id', userIds);
    if (profileError) toast(`Could not load developer profiles: ${profileError.message}`);
    for (const profile of profiles || []) state.profiles.set(profile.user_id, profile);
  }
  const communityApps = (data || []).map((app) => {
    const profile = state.profiles.get(app.user_id);
    return {
      ...app,
      author: profile?.display_name || app.author,
      downloads: 0,
      accent: 'mint',
      icon: app.category === 'Games' ? '✳' : app.category === 'Study' ? 'π' : '⌁'
    };
  });
  state.apps = [...communityApps, ...demoApps];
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
    ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } })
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
  await loadOwnProfile(result.data.user);
  $('#auth-modal').close();
  toast(state.authMode === 'signup' ? 'Welcome to Blitle! Add your developer profile to get started.' : 'Welcome back!');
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
    message.textContent = storageFailureMessage('Upload', 'app-files', uploadError);
    return;
  }
  const listing = {
    user_id: state.user.id,
    title: String(form.get('title')).trim(),
    description: String(form.get('description')).trim(),
    category: String(form.get('category')),
    price: Number(form.get('price')),
    file_path: objectPath,
    author: state.profile?.display_name || state.user.email?.split('@')[0] || 'blitle maker',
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

function clearPhotoPreview() {
  if (state.photoPreviewUrl) URL.revokeObjectURL(state.photoPreviewUrl);
  state.photoPreviewUrl = null;
}

async function openDeveloperProfile(userId, name = '') {
  clearPhotoPreview();
  const isOwner = Boolean(userId && state.user?.id === userId);
  let profile = userId ? state.profiles.get(userId) : null;
  if (isOwner) profile = state.profile;
  if (userId && !profile && supabase) profile = await fetchProfile(userId);
  profile ||= {
    user_id: userId || null,
    display_name: name || 'Blitle developer',
    bio: 'A member of the Blitle community.',
    avatar_path: null
  };
  $('#profile-name').textContent = profile.display_name;
  $('#profile-bio').textContent = profile.bio || 'This developer has not added a bio yet.';
  setProfileAvatar($('#profile-avatar'), profile);
  $('#profile-edit-section').classList.toggle('hidden', !isOwner);
  $('#profile-signout').classList.toggle('hidden', !isOwner);
  $('#profile-name-input').value = profile.display_name || '';
  $('#profile-bio-input').value = profile.bio || '';
  $('#profile-photo').value = '';
  $('#profile-photo-title').textContent = profile.avatar_path ? 'Change profile photo' : 'Add a profile photo';
  $('#profile-message').textContent = '';
  const profileApps = userId
    ? state.apps.filter((app) => app.user_id === userId)
    : state.apps.filter((app) => !app.user_id && app.author === profile.display_name);
  $('#profile-apps-title').textContent = isOwner ? 'Your apps' : `${profile.display_name}’s apps`;
  $('#profile-app-count').textContent = String(profileApps.length);
  $('#profile-apps-list').innerHTML = profileApps.length
    ? profileApps.map((app) => `<article class="profile-app-row"><span class="profile-app-icon ${escapeHtml(app.accent || 'mint')}">${escapeHtml(app.icon || '✳')}</span><span><b>${escapeHtml(app.title)}</b><small>${escapeHtml(app.category)}</small></span><span class="profile-app-price">${priceLabel(app.price)}</span></article>`).join('')
    : '<p class="profile-no-apps">No apps listed yet.</p>';
  $('#profile-modal').showModal();
}

async function handleProfileSave(event) {
  event.preventDefault();
  if (!supabase || !state.user) {
    $('#profile-message').textContent = 'Log in to save your developer profile.';
    return;
  }
  const form = new FormData(event.currentTarget);
  const displayName = String(form.get('display_name')).trim();
  const bio = String(form.get('bio')).trim();
  const photo = form.get('avatar');
  const message = $('#profile-message');
  const submit = $('#profile-save-button');
  if (!displayName || displayName.length > 50 || bio.length > 240) {
    message.textContent = 'Please use a name up to 50 characters and a bio up to 240 characters.';
    return;
  }
  if (photo instanceof File && photo.size > 0) {
    if (photo.size > MAX_PHOTO_SIZE) {
      message.textContent = 'Profile photos must be 2 MB or smaller.';
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(photo.type)) {
      message.textContent = 'Choose a JPG, PNG, or WebP image.';
      return;
    }
  }
  submit.disabled = true;
  message.textContent = 'Saving your profile...';
  const previousPhoto = state.profile?.avatar_path || null;
  let avatarPath = previousPhoto;
  let uploadedPath = null;
  if (photo instanceof File && photo.size > 0) {
    const extension = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[photo.type];
    uploadedPath = `${state.user.id}/${crypto.randomUUID()}.${extension}`;
    const { error: uploadError } = await supabase.storage.from('profile-photos')
      .upload(uploadedPath, photo, { contentType: photo.type, upsert: false });
    if (uploadError) {
      submit.disabled = false;
      message.textContent = storageFailureMessage('Photo upload', 'profile-photos', uploadError);
      return;
    }
    avatarPath = uploadedPath;
  }
  const { data, error } = await supabase.from('profiles').upsert({
    user_id: state.user.id,
    display_name: displayName,
    bio,
    avatar_path: avatarPath
  }, { onConflict: 'user_id' }).select('user_id,display_name,bio,avatar_path').single();
  if (error) {
    let cleanupMessage = '';
    if (uploadedPath) {
      const { error: cleanupError } = await supabase.storage.from('profile-photos').remove([uploadedPath]);
      if (cleanupError) cleanupMessage = ` The new photo also needs cleanup: ${cleanupError.message}`;
    }
    submit.disabled = false;
    message.textContent = `Could not save your profile: ${error.message}.${cleanupMessage}`;
    return;
  }
  state.profile = data;
  state.profiles.set(data.user_id, data);
  setHeaderAvatar();
  renderApps();
  $('#profile-name').textContent = data.display_name;
  $('#profile-bio').textContent = data.bio || 'This developer has not added a bio yet.';
  setProfileAvatar($('#profile-avatar'), data);
  if (previousPhoto && previousPhoto !== avatarPath) {
    const { error: cleanupError } = await supabase.storage.from('profile-photos').remove([previousPhoto]);
    if (cleanupError) message.textContent = `Profile saved, but old photo cleanup failed: ${cleanupError.message}`;
  }
  submit.disabled = false;
  clearPhotoPreview();
  $('#profile-photo').value = '';
  $('#profile-photo-title').textContent = data.avatar_path ? 'Change profile photo' : 'Add a profile photo';
  if (!message.textContent.startsWith('Profile saved,')) message.textContent = 'Profile saved.';
  $('#profile-apps-title').textContent = 'Your apps';
  toast('Developer profile saved.');
}

async function signOut() {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut({ scope: 'global' });
  if (error) {
    toast(`Could not sign out: ${error.message}`);
    return;
  }
  setUser(null);
  renderApps();
  $('#profile-modal').close();
  toast('You are signed out.');
}

$('#login-button').addEventListener('click', () => openAuth('login'));
$('#signup-button').addEventListener('click', () => openAuth('signup'));
$('#account-button').addEventListener('click', () => openDeveloperProfile(state.user?.id));
$('#profile-signout').addEventListener('click', signOut);
$('#profile-form').addEventListener('submit', handleProfileSave);
['#hero-create-button', '#bottom-create-button', '#creator-button'].forEach((selector) => $(selector).addEventListener('click', openListing));
$('#auth-form').addEventListener('submit', handleAuth);
$('#listing-form').addEventListener('submit', handleListing);
document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => button.closest('dialog').close()));
document.querySelectorAll('.modal').forEach((modal) => modal.addEventListener('click', (event) => {
  if (event.target === modal) modal.close();
}));
$('#profile-modal').addEventListener('close', clearPhotoPreview);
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
  const profileButton = event.target.closest('[data-profile-name]');
  if (profileButton) {
    openDeveloperProfile(profileButton.dataset.profileUserId, profileButton.dataset.profileName);
    return;
  }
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
$('#profile-photo').addEventListener('change', (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (file.size > MAX_PHOTO_SIZE || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    $('#profile-message').textContent = 'Choose a JPG, PNG, or WebP photo no larger than 2 MB.';
    event.target.value = '';
    return;
  }
  clearPhotoPreview();
  state.photoPreviewUrl = URL.createObjectURL(file);
  setProfileAvatar($('#profile-avatar'), { display_name: $('#profile-name-input').value, avatar_url: state.photoPreviewUrl });
  $('#profile-photo-title').textContent = file.name;
  $('#profile-message').textContent = '';
});

renderApps();
if (supabase) {
  supabase.auth.getSession().then(async ({ data, error }) => {
    if (error) toast(`Could not restore your session: ${error.message}`);
    setUser(data?.session?.user || null);
    if (data?.session?.user) {
      await loadOwnProfile(data.session.user);
      showConfirmationNotice(data.session);
    }
  });
  supabase.auth.onAuthStateChange((event, session) => {
    setUser(session?.user || null);
    if (session?.user) {
      window.setTimeout(() => loadOwnProfile(session.user), 0);
      if (event === 'SIGNED_IN') showConfirmationNotice(session);
    } else {
      renderApps();
    }
  });
  loadApps();
}
