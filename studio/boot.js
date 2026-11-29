// First thing the page runs: puts the name on the loading screen, checks that 3D can start, then loads the room.
// If 3D cannot start (old device, blocked graphics) the visitor gets a plain page with the same facts instead of nothing.
import { PROFILE, WORKS, LINKS, INTRO, HELLO, CERTS, QUOTES } from './content.js';

const veil = document.getElementById('veil');
veil.querySelector('.who').textContent = PROFILE.name;
veil.querySelector('.role').textContent = PROFILE.role;
const bar = veil.querySelector('.bar i'), pct = veil.querySelector('.pct');
window.__progress = (k) => { const v = Math.round(Math.max(0, Math.min(1, k)) * 100); bar.style.width = v + '%'; pct.textContent = INTRO.loading + ' ' + v + '%'; };
window.__progress(0);
// The wait is the longest look anyone gives this page on a slow line, so it already shows the results and two ways out.
{
  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const box = veil.querySelector('.in');
  if (INTRO.proof) { const row = mk('div', 'proof'); for (const [n, what] of INTRO.proof) { const it = mk('span'); it.append(mk('b', '', n), ' ' + what); row.append(it); } box.append(row); }
  const out = mk('div', 'out');
  const cv = mk('a', '', INTRO.resume); cv.href = LINKS.resume; cv.target = '_blank'; cv.rel = 'noopener';
  const short = mk('a', '', INTRO.short); short.href = '?plain';
  out.append(cv, short); box.append(out);
}

const chosen = new URLSearchParams(location.search).has('plain');
function fallback() {
  // The short version (rebuilt 2026-11-29, visual audit V8): one glance instead of eight cards to read.
  // Who she is and five results first; then the five games as pictures that open their case study; one voice; the other three pieces.
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const link = (label, href, pri) => { const a = el('a', pri ? 'pri' : '', label); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };
  const root = el('main'); root.id = 'plain';
  const top = el('header', 'top'), id = el('div');
  if (PROFILE.portrait) { const im = el('img', 'me'); im.src = PROFILE.portrait; im.alt = 'Portrait of ' + PROFILE.name; top.append(im); }
  id.append(el('div', 'status', HELLO.open || INTRO.status), el('h1', '', PROFILE.name), el('div', 'role', PROFILE.role));
  top.append(id); root.append(top, el('p', 'line', PROFILE.line));
  if (!chosen) root.append(el('p', 'note', INTRO.plain)); // the apology is only for a real failure, not for a visitor who asked for the short version
  if (INTRO.proof) { const row = el('div', 'proof'); for (const [n, what] of INTRO.proof) { const it = el('div'); it.append(el('b', '', n), el('span', '', what)); row.append(it); } root.append(row); }
  const links = el('div', 'links');
  links.append(link('Contact me', LINKS.contact, true), link('Résumé (PDF)', LINKS.resume), link(INTRO.caseStudies, LINKS.site), link('LinkedIn', LINKS.linkedin));
  if (chosen) { const back = el('a', '', INTRO.room); back.href = location.pathname; links.append(back); }
  root.append(links);
  const games = el('div', 'games'), also = el('div', 'also');
  for (const w of WORKS) {
    if (w.wins) { // a game: its picture, its name and its first two results; the whole picture opens the case study
      const a = link('', w.link); a.className = 'game' + (/icon/.test(w.img) ? ' icon' : '');
      const i = el('img'); i.src = w.img; i.alt = ''; i.loading = 'lazy'; if (/icon/.test(w.img)) a.style.setProperty('--img', 'url("../' + w.img + '")');
      const cap = el('span', 'cap'); cap.append(el('small', '', w.kind), el('b', '', w.title), el('em', '', w.wins.slice(0, 2).join(' · ')));
      a.append(i, cap); games.append(a);
    } else { // the other pieces: a small tile and a name
      const a = link('', w.link); a.className = 'row';
      const t = el('span', 'tile'), add = (src, cls, alt) => { const i = el('img', cls); i.src = src; i.alt = alt || ''; i.loading = 'lazy'; t.append(i); };
      if (w.badge) add(w.badge, 'badge'); else if (w.art === 'logos') for (const x of CERTS) add(x.img, 'logo', x.by); else if (w.img) add(w.img, 'pic');
      const tx = el('span'); tx.append(el('small', '', w.kind), el('b', '', w.title));
      a.append(t, tx); also.append(a);
    }
  }
  root.append(games);
  const q = QUOTES && QUOTES[0];
  if (q) { // one voice; the rest are in the room and on the case-studies page
    const f = el('figure', 'quote'), im = el('img'), tx = el('div'); im.src = q.img; im.alt = ''; im.loading = 'lazy';
    tx.append(el('blockquote', '', '“' + q.q + '”'), el('figcaption', '', q.by + ' · ' + q.role));
    f.append(im, tx); root.append(f);
  }
  root.append(also);
  const end = el('div', 'end'); end.append(el('h2', '', HELLO.title), el('p', '', HELLO.text));
  const fin = el('div', 'links'); fin.style.justifyContent = 'center'; fin.append(link('Contact me', LINKS.contact, true)); end.append(fin);
  root.append(end);
  document.documentElement.classList.add('plain'); // the room locks page scrolling on <html>; this page has to scroll
  document.body.classList.add('plain');
  document.body.append(root);
}

let ok = false;
try {
  const c = document.createElement('canvas');
  ok = !chosen && !!c.getContext('webgl2');
} catch (e) { ok = false; }
if (ok) import('./main.js').catch((e) => { console.error(e); fallback(); });
else fallback();
