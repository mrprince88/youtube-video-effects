// Adds "Video effect" to YouTube's own settings (gear) menu, with a list that opens in the player.
// It only reads and writes the same local settings as the popup; content.js does the drawing.
(() => {
  'use strict';
  if (window.__shaderStudioMenuLoaded) return;
  window.__shaderStudioMenuLoaded = true;

  const NS = 'http://www.w3.org/2000/svg';
  const MUSIC = ['concert', 'ripple', 'beamer', 'spectrumtunnel', 'geometry'];
  const PICTURE = 12; // the first 12 built-in effects improve the picture
  const state = { mode: 'off', activeId: null, effects: SS.DEFAULT_EFFECTS };
  let panel = null, watched = null, watcher = null;

  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };
  const effectOn = () => state.mode === 'effect' || state.mode === 'both';
  const active = () => SS.pickActive(state.effects, state.activeId);
  const currentName = () => (effectOn() ? active().name : 'Off');

  const css = `
.ss-panel { position: absolute; z-index: 75; width: 280px; display: flex; flex-direction: column; overflow: hidden;
  background: rgba(15, 15, 15, .92); color: #eee; border-radius: 12px; font: 500 13px Roboto, Arial, sans-serif;
  text-align: left; text-shadow: none; cursor: default; }
.ss-panel button { all: unset; box-sizing: border-box; display: flex; align-items: center; width: 100%; cursor: pointer;
  color: inherit; font: inherit; }
.ss-panel button:hover, .ss-panel button:focus-visible { background: rgba(255, 255, 255, .12); }
.ss-panel .ss-head { flex: none; height: 44px; padding: 0 12px; font-size: 14px; border-bottom: 1px solid rgba(255, 255, 255, .2); }
.ss-panel .ss-head::before { content: '\\2039'; font-size: 24px; line-height: 1; width: 22px; margin-top: -4px; }
.ss-panel .ss-list { overflow-y: auto; overscroll-behavior: contain; padding: 6px 0; scrollbar-width: thin; scrollbar-color: #666 transparent; }
.ss-panel .ss-group { padding: 10px 14px 4px 36px; font-size: 11px; color: #aaa; }
.ss-panel .ss-row { min-height: 34px; padding: 4px 14px 4px 36px; position: relative; }
.ss-panel .ss-row[aria-checked="true"]::before { content: '\\2713'; position: absolute; left: 14px; }`;

  function addStyle() {
    if (document.getElementById('shader-studio-menu-style')) return;
    const st = el('style');
    st.id = 'shader-studio-menu-style';
    st.textContent = css;
    document.head.appendChild(st);
  }

  // ---------- the list ----------
  function choose(id) {
    if (id === null) {
      state.mode = 'off';
      chrome.storage.local.set({ mode: 'off' });
    } else {
      state.activeId = id;
      if (state.mode === 'off') state.mode = 'effect';
      else if (state.mode === 'ambient') state.mode = 'both';
      chrome.storage.local.set({ activeId: id, mode: state.mode });
    }
    refresh();
  }

  function refresh() {
    document.querySelectorAll('.ss-menuitem .ytp-menuitem-content').forEach((c) => {
      if (c.textContent !== currentName()) c.textContent = currentName();
    });
    if (!panel) return;
    const on = effectOn() ? active().id : '';
    panel.querySelectorAll('.ss-row').forEach((r) => r.setAttribute('aria-checked', String(r.dataset.id === on)));
  }

  function closePanel() {
    if (panel) panel.remove();
    panel = null;
  }

  function openPanel(player, right, bottom) {
    closePanel();
    addStyle();
    panel = el('div', 'ss-panel');
    panel.setAttribute('role', 'menu');
    panel.style.right = right + 'px';
    panel.style.bottom = bottom + 'px';
    panel.style.maxHeight = Math.max(160, Math.min(460, player.clientHeight - bottom - 12)) + 'px';

    const head = el('button', 'ss-head', 'Video effect');
    head.title = 'Back to settings';
    head.addEventListener('click', () => {
      closePanel();
      const gear = player.querySelector('.ytp-settings-button');
      if (gear) gear.click();
    });
    const list = el('div', 'ss-list');
    const row = (id, name) => {
      const b = el('button', 'ss-row', name);
      b.dataset.id = id || '';
      b.setAttribute('role', 'menuitemradio');
      b.addEventListener('click', () => choose(id));
      list.appendChild(b);
    };
    const group = (title, items) => {
      if (!items.length) return;
      list.appendChild(el('div', 'ss-group', title));
      items.forEach((e) => row(e.id, e.name));
    };
    row(null, 'Off');
    const picture = SS.DEFAULT_EFFECTS.slice(0, PICTURE).map((e) => e.id);
    group('My effects', state.effects.filter((e) => !e.builtin));
    group('Better picture', state.effects.filter((e) => e.builtin && picture.includes(e.id)));
    group('Fun', state.effects.filter((e) => e.builtin && !picture.includes(e.id) && !MUSIC.includes(e.id)));
    group('Reacts to music', state.effects.filter((e) => e.builtin && MUSIC.includes(e.id)));

    panel.append(head, list);
    // keep clicks, scrolling and typing in the list away from the player underneath
    ['click', 'dblclick', 'mousedown', 'pointerdown', 'mouseup', 'pointerup', 'wheel', 'contextmenu'].forEach((t) =>
      panel.addEventListener(t, (e) => e.stopPropagation()));
    panel.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closePanel();
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const all = [...panel.querySelectorAll('button')];
        const i = all.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1);
        all[Math.max(0, Math.min(all.length - 1, i))].focus();
        e.preventDefault();
      }
      e.stopPropagation();
    });
    player.appendChild(panel);
    refresh();
    const on = panel.querySelector('[aria-checked="true"]') || list.firstChild;
    list.scrollTop = on.offsetTop - list.offsetTop - 60;
  }

  // ---------- the entry in YouTube's menu ----------
  function icon() {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '24');
    svg.setAttribute('height', '24');
    svg.setAttribute('fill', 'none');
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', 'M4 20 15 9M13 7l4 4M18 3v4M16 5h4M7 4v3M5.500 5.500h3M19 14v3M17.500 15.500h3');
    p.setAttribute('stroke', '#fff');
    p.setAttribute('stroke-width', '1.800');
    p.setAttribute('stroke-linecap', 'round');
    svg.appendChild(p);
    return svg;
  }

  function makeItem(player, menu) {
    const item = el('div', 'ytp-menuitem ss-menuitem');
    item.setAttribute('role', 'menuitem');
    item.setAttribute('aria-haspopup', 'true');
    item.tabIndex = 0;
    const ic = el('div', 'ytp-menuitem-icon');
    ic.appendChild(icon());
    item.append(ic, el('div', 'ytp-menuitem-label', 'Video effect'), el('div', 'ytp-menuitem-content', currentName()));
    const open = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const m = menu.getBoundingClientRect(), p = player.getBoundingClientRect();
      const right = Math.max(8, Math.round(p.right - m.right)), bottom = Math.max(8, Math.round(p.bottom - m.bottom));
      const gear = player.querySelector('.ytp-settings-button');
      if (gear) gear.click(); // closes YouTube's menu
      openPanel(player, right, bottom);
    };
    item.addEventListener('click', open);
    item.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') open(e); });
    return item;
  }

  function addItem(player, menu) {
    // the main page of the menu is the one without a "back" header
    const main = [...menu.querySelectorAll('.ytp-panel')].find((p) => !p.querySelector('.ytp-panel-header') && p.querySelector('.ytp-menuitem'));
    const box = main && main.querySelector('.ytp-panel-menu');
    if (!box) return;
    let item = box.querySelector('.ss-menuitem');
    if (!item) {
      item = makeItem(player, menu);
      box.appendChild(item);
    }
    // YouTube fixes the height before our entry exists: make room for it if it is cut off
    if (menu.style.display === 'none' || !item.offsetHeight) return;
    const missing = Math.max(...[menu, main, box].map((e) => e.scrollHeight - e.clientHeight));
    if (missing > 1) {
      const room = player.clientHeight - 80 - menu.offsetHeight;
      const add = Math.min(missing, Math.max(0, room));
      if (add > 1) [menu, main, box].forEach((e) => { if (e.style.height) e.style.height = parseFloat(e.style.height) + add + 'px'; });
    }
  }

  function ensure() {
    const player = document.querySelector('#movie_player');
    const menu = player && player.querySelector('.ytp-settings-menu');
    if (!menu || menu === watched) return;
    if (watcher) watcher.disconnect();
    watched = menu;
    watcher = new MutationObserver(() => addItem(player, menu));
    watcher.observe(menu, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'aria-hidden'] });
    addItem(player, menu);
  }

  // clicking anywhere else, or opening another video, closes the list
  window.addEventListener('pointerdown', (e) => { if (panel && !panel.contains(e.target)) closePanel(); }, true);
  window.addEventListener('yt-navigate-start', closePanel, true);

  // ---------- settings shared with the popup ----------
  const KEYS = ['mode', 'activeId', 'effects', 'ambient', 'enabled'];
  chrome.storage.local.get(KEYS).then((s) => {
    state.mode = SS.resolveMode(s);
    if (s.activeId) state.activeId = s.activeId;
    state.effects = SS.syncEffects(s.effects).effects;
    ensure();
    setInterval(ensure, 1000);
  });
  chrome.storage.onChanged.addListener((c, area) => {
    if (area !== 'local') return;
    if (c.mode && SS.MODES.includes(c.mode.newValue)) state.mode = c.mode.newValue;
    if (c.activeId && c.activeId.newValue) state.activeId = c.activeId.newValue;
    if (c.effects && Array.isArray(c.effects.newValue)) state.effects = SS.syncEffects(c.effects.newValue).effects;
    refresh();
  });
})();
