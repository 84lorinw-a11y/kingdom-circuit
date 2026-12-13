'use strict';

const byId = id => document.getElementById(id);
const parameters = new URLSearchParams(location.hash.slice(1));
const modes = ['confirm', 'manage', 'unsubscribe'].filter(mode => parameters.has(mode));
const mode = modes.length === 0 && !location.hash ? 'signup' : modes.length === 1 ? modes[0] : 'invalid';
const token = parameters.get(mode);
const selected = new Set();
const artistNames = new Map();
let artists = [];
let matchLimit = 12;

function tell(id, message = '') {
  const region = byId(id);
  region.textContent = message;
  region.hidden = !message;
}

async function api(path, data) {
  const options = {cache: 'no-store', referrerPolicy: 'no-referrer'};
  if (data !== undefined) {
    options.method = 'POST';
    options.headers = {'Content-Type': 'application/json'};
    options.body = JSON.stringify(data);
  }
  let response;
  try {
    response = await fetch('/api/' + path, options);
  } catch {
    throw new Error('Could not reach Kingdom Circuit. Check your connection and try again.');
  }
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.ok === false) {
    throw new Error(typeof result.error === 'string' ? result.error : 'The request could not be completed. Please try again.');
  }
  return result;
}

function setTitle(heading, intro) {
  byId('heading').textContent = heading;
  document.title = heading + ' | Kingdom Circuit';
  byId('intro').textContent = intro;
}

function showAccountLink(action, privateToken) {
  if (typeof privateToken !== 'string' || !privateToken) return;
  const link = byId('next-action');
  link.href = '/#' + action + '=' + encodeURIComponent(privateToken);
  link.textContent = action === 'manage' ? 'Manage my alerts' : 'Unsubscribe from alerts';
  byId('link-actions').hidden = false;
}

function normalized(value) {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('en').replace(/[^\p{L}\p{N}]+/gu, '');
}

function renderSelected() {
  const list = byId('picked');
  list.replaceChildren();
  byId('picked-label').textContent = selected.size ? 'Selected artists (' + selected.size + ')' : 'No artists selected yet.';
  for (const artistId of selected) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    const name = artistNames.get(artistId) || artistId;
    button.type = 'button';
    button.textContent = name + ' ×';
    button.setAttribute('aria-label', 'Remove ' + name);
    button.addEventListener('click', () => {
      selected.delete(artistId);
      renderSelected();
      renderMatches();
      byId('search').focus();
    });
    item.append(button);
    list.append(item);
  }
}

function renderMatches() {
  const query = normalized(byId('search').value.trim());
  const matches = artists.filter(artist => artist.search.includes(query));
  const shown = matches.slice(0, matchLimit);
  const results = byId('results');
  results.replaceChildren();
  byId('match-count').textContent = matches.length
    ? 'Showing ' + shown.length + ' of ' + matches.length + (matches.length === 1 ? ' artist.' : ' artists.')
    : 'No artists match this search.';
  byId('more').hidden = shown.length === matches.length;
  for (const artist of shown) {
    const label = document.createElement('label');
    label.className = 'choice';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = selected.has(artist.id);
    checkbox.addEventListener('change', () => {
      if (checkbox.checked && selected.size >= 50) {
        checkbox.checked = false;
        tell('error', 'You can follow up to 50 artists. Remove one to add another.');
        return;
      }
      tell('error');
      if (checkbox.checked) selected.add(artist.id);
      else selected.delete(artist.id);
      renderSelected();
    });
    label.append(checkbox, document.createTextNode(artist.name));
    results.append(label);
  }
}

async function loadForm() {
  byId('retry').hidden = true;
  tell('error');
  tell('message', 'Loading your artist directory…');
  try {
    const [roster, preferences] = await Promise.all([
      api('artists'),
      mode === 'manage' ? api('manage', {token}) : Promise.resolve(null)
    ]);
    if (!Array.isArray(roster.artists) || !roster.artists.length) {
      throw new Error('The artist directory is unavailable. Please try again.');
    }
    artistNames.clear();
    for (const row of roster.artists) {
      if (typeof row.id === 'string' && typeof row.name === 'string') artistNames.set(row.id, row.name);
    }
    artists = [...artistNames].map(([id, name]) => ({id, name, search: normalized(name)}))
      .sort((first, second) => first.name.localeCompare(second.name, 'en', {numeric: true}));
    if (preferences) {
      if (!Array.isArray(preferences.artistIds) || !preferences.zip || !preferences.radius) {
        throw new Error('Your saved preferences could not be loaded. Open the link from your latest email and try again.');
      }
      selected.clear();
      for (const artist of preferences.artistIds) selected.add(artist);
      byId('zip').value = preferences.zip;
      byId('radius').value = String(preferences.radius);
      byId('signup-fields').disabled = true;
      byId('signup-fields').hidden = true;
      byId('save').textContent = 'Save preferences';
      showAccountLink('unsubscribe', preferences.unsubscribeToken);
    } else if (mode === 'signup') {
      const requested = new URLSearchParams(location.search).getAll('artist');
      if (requested.length === 1) {
        const id = '/artists/' + requested[0] + '/';
        if (artistNames.has(id)) selected.add(id);
      }
    }
    renderMatches();
    renderSelected();
    tell('message');
    byId('settings').hidden = false;
  } catch (error) {
    tell('message');
    tell('error', error.message);
    byId('retry').hidden = false;
  }
}

byId('search').addEventListener('input', () => {
  matchLimit = 12;
  renderMatches();
});
byId('search').addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    event.preventDefault();
    byId('results').querySelector('input')?.focus();
  }
});
byId('more').addEventListener('click', () => {
  const firstNew = matchLimit;
  matchLimit += 12;
  renderMatches();
  byId('results').querySelectorAll('input')[firstNew]?.focus();
});
byId('retry').addEventListener('click', loadForm);

byId('settings').addEventListener('submit', async event => {
  event.preventDefault();
  if (byId('save').disabled) return;
  tell('error');
  tell('message');
  if (!selected.size) {
    tell('error', 'Choose at least one artist to follow.');
    byId('search').focus();
    return;
  }
  const preferences = {
    artistIds: [...selected], zip: byId('zip').value.trim(), radius: Number(byId('radius').value)
  };
  byId('save').disabled = true;
  try {
    if (mode === 'manage') {
      await api('preferences', {...preferences, token});
      tell('message', 'Your show alert preferences have been saved.');
    } else {
      await api('subscribe', {...preferences, email: byId('email').value.trim(), consent: byId('consent').checked});
      byId('settings').hidden = true;
      setTitle('Check your email', 'Use the link in your email to confirm your subscription or manage your existing alerts.');
      byId('heading').focus();
    }
  } catch (error) {
    tell('error', error.message);
    byId('error').scrollIntoView({block: 'nearest'});
  } finally {
    byId('save').disabled = false;
  }
});

async function completeAction() {
  const button = byId('action-button');
  button.disabled = true;
  tell('error');
  try {
    const result = await api(mode, {token});
    byId('action').hidden = true;
    history.replaceState(null, '', location.pathname);
    if (mode === 'confirm') {
      showAccountLink('manage', result.manageToken);
      setTitle('Your alerts are on', 'Look for an email when a new public show matches your artists and area.');
    } else {
      setTitle('You’re unsubscribed', 'You will no longer receive these concert alerts.');
    }
    byId('heading').focus();
  } catch (error) {
    tell('error', error.message);
    button.disabled = false;
  }
}

if (mode === 'invalid' || (mode !== 'signup' && (!token || token.length > 512))) {
  setTitle('This link is incomplete', 'Open the full link in your Kingdom Circuit email to continue.');
} else if (mode === 'signup' || mode === 'manage') {
  if (mode === 'manage') setTitle('Manage your alerts', 'Choose the artists and nearby shows you want to hear about.');
  loadForm();
} else {
  const confirming = mode === 'confirm';
  setTitle(confirming ? 'Confirm your show alerts' : 'Unsubscribe from alerts', confirming
    ? 'Confirm this email address to receive new show alerts for the artists and area you selected.'
    : 'Stop receiving Kingdom Circuit show alerts at this email address.');
  byId('action').hidden = false;
  byId('action-button').textContent = confirming ? 'Confirm subscription' : 'Unsubscribe';
  byId('action-button').addEventListener('click', completeAction);
}

// Opening a different email action in this same tab should use its own token.
window.addEventListener('hashchange', () => location.reload());
