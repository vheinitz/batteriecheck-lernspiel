/* BatterieCheck 2.0 – Forscher-Training: Rahmen (Navigation, Quiz, Töne, Sterne). */
'use strict';

const App = {
  stationen: [],
  speicherKey: 'batteriecheck-lernspiel-v1',
  stand: { sterne: {}, fertig: {} },

  start() {
    try { Object.assign(this.stand, JSON.parse(localStorage.getItem(this.speicherKey)) || {}); } catch (e) { /* egal */ }
    document.getElementById('btn-home').onclick = () => this.home();
    window.addEventListener('hashchange', () => this.route());
    this.zeigeSterne();
    this.route();
  },

  speichern() {
    try { localStorage.setItem(this.speicherKey, JSON.stringify(this.stand)); } catch (e) { /* egal */ }
    this.zeigeSterne();
  },

  zeigeSterne() {
    const n = Object.values(this.stand.sterne).reduce((a, b) => a + b, 0);
    document.getElementById('sterne').textContent = '★ ' + n;
  },

  sterneSetzen(key, anzahl) {
    if ((this.stand.sterne[key] || 0) < anzahl) this.stand.sterne[key] = anzahl;
    this.speichern();
  },

  schrittFertig(key) {
    this.stand.fertig[key] = true;
    this.speichern();
  },

  registriere(station) { this.stationen.push(station); },

  route() {
    const m = location.hash.match(/^#(s\d)(?:-(\d+))?$/);
    if (m) {
      const st = this.stationen.find(s => s.id === m[1]);
      if (st) return this.zeigeStation(st, m[2] ? +m[2] : 0);
    }
    if (location.hash === '#vorlagen') return this.vorlagen();
    this.startseite();
  },

  home() { location.hash = ''; this.startseite(); },

  startseite() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="karte">
        <h2>Willkommen, Forscherinnen und Forscher! 🔋</h2>
        <p>Letztes Jahr hat unser Batteriesortierer funktioniert – aber die Jury hat gefragt:
        <b>„Warum gerade 1,2 V?“</b> und <b>„Stimmt die Anzeige wirklich?“</b>
        Diesmal wollen wir es genau wissen. In drei Stationen trainiert ihr, was ihr für die Versuche braucht.</p>
      </div>
      <div class="stationen" id="liste"></div>
      <div class="karte">
        <h3>📄 Messvorlagen</h3>
        <p>Messblätter zum Ausdrucken und Tabellen zum Abtippen eurer Messwerte.</p>
        <button class="btn" onclick="location.hash='#vorlagen'">Zu den Messvorlagen</button>
      </div>`;
    const liste = app.querySelector('#liste');
    for (const st of this.stationen) {
      const sterne = st.schritte.reduce((a, s, i) => a + (this.stand.sterne[st.id + '-' + i] || 0), 0);
      const d = document.createElement('div');
      d.className = 'station';
      d.innerHTML = `<div class="icon">${st.icon}</div>
        <div class="nr">Station ${st.nr}</div><h3>${st.titel}</h3>
        <div class="leise">${st.beschreibung}</div>
        <div class="stern">${sterne ? '★ ' + sterne : ''}</div>`;
      d.onclick = () => { location.hash = '#' + st.id + '-0'; };
      liste.appendChild(d);
    }
  },

  zeigeStation(st, idx) {
    const app = document.getElementById('app');
    idx = Math.max(0, Math.min(idx, st.schritte.length - 1));
    app.innerHTML = `<h2>${st.icon} Station ${st.nr}: ${st.titel}</h2><div class="schritte"></div><div id="inhalt"></div>
      <div class="reihe noprint" id="nav"></div>`;
    const leiste = app.querySelector('.schritte');
    st.schritte.forEach((s, i) => {
      const b = document.createElement('button');
      b.textContent = (i + 1) + '. ' + s.titel;
      if (i === idx) b.classList.add('aktiv');
      if (this.stand.fertig[st.id + '-' + i]) b.classList.add('fertig');
      b.onclick = () => { location.hash = '#' + st.id + '-' + i; };
      leiste.appendChild(b);
    });
    const inhalt = app.querySelector('#inhalt');
    st.schritte[idx].render(inhalt, st.id + '-' + idx);
    const nav = app.querySelector('#nav');
    if (idx > 0) nav.appendChild(this.knopf('← Zurück', 'grau', () => { location.hash = '#' + st.id + '-' + (idx - 1); }));
    if (idx < st.schritte.length - 1) nav.appendChild(this.knopf('Weiter →', '', () => { location.hash = '#' + st.id + '-' + (idx + 1); }));
    else nav.appendChild(this.knopf('Station abschließen ✓', 'gruen', () => this.home()));
    window.scrollTo(0, 0);
  },

  knopf(text, klasse, onclick) {
    const b = document.createElement('button');
    b.className = 'btn ' + (klasse || '');
    b.textContent = text;
    b.onclick = onclick;
    return b;
  },

  /* ---------- Quiz ---------- */
  quiz(container, fragen, key) {
    let i = 0, punkte = 0;
    const zeige = () => {
      if (i >= fragen.length) {
        const sterne = punkte === fragen.length ? 3 : punkte >= fragen.length * 0.6 ? 2 : punkte > 0 ? 1 : 0;
        this.sterneSetzen(key, sterne);
        this.schrittFertig(key);
        container.innerHTML = `<div class="karte" style="text-align:center">
          <div style="font-size:48px">${'★'.repeat(sterne)}${'☆'.repeat(3 - sterne)}</div>
          <h3>${punkte} von ${fragen.length} richtig!</h3>
          <p>${sterne === 3 ? 'Super – ihr seid bereit für die Messungen!' : 'Gut! Wer mag, kann es nochmal versuchen.'}</p></div>`;
        container.firstChild.appendChild(this.knopf('Nochmal', 'grau', () => { i = 0; punkte = 0; zeige(); }));
        if (sterne === 3) this.ton('erfolg');
        return;
      }
      const f = fragen[i];
      container.innerHTML = `<div class="karte">
        <div class="fortschritt"><div style="width:${100 * i / fragen.length}%"></div></div>
        <div class="leise">Frage ${i + 1} von ${fragen.length}</div>
        <div class="frage">${f.frage}</div>
        <div class="antworten"></div>
        <div class="erklaerung"></div>
        <div class="reihe"></div></div>`;
      const ant = container.querySelector('.antworten');
      const erkl = container.querySelector('.erklaerung');
      const reihe = container.querySelector('.reihe');
      f.antworten.forEach((a, j) => {
        const b = document.createElement('button');
        b.innerHTML = a;
        b.onclick = () => {
          ant.querySelectorAll('button').forEach(x => { x.disabled = true; });
          if (j === f.richtig) { b.classList.add('richtig'); punkte++; this.ton('richtig'); }
          else { b.classList.add('falsch', 'wackeln'); ant.children[f.richtig].classList.add('richtig'); this.ton('falsch'); }
          erkl.innerHTML = (j === f.richtig ? '✅ ' : '💡 ') + f.erklaerung;
          erkl.classList.add('zeigen');
          reihe.appendChild(this.knopf(i + 1 < fragen.length ? 'Nächste Frage →' : 'Ergebnis', '', () => { i++; zeige(); }));
        };
        ant.appendChild(b);
      });
    };
    zeige();
  },

  /* ---------- Töne (Web Audio, ohne Dateien) ---------- */
  audio: null,
  ton(art) {
    try {
      if (!this.audio) this.audio = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = this.audio, t = ctx.currentTime;
      const piep = (freq, start, dauer, typ = 'sine', laut = 0.15) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = typ; o.frequency.value = freq;
        g.gain.setValueAtTime(laut, t + start);
        g.gain.exponentialRampToValueAtTime(0.0001, t + start + dauer);
        o.connect(g).connect(ctx.destination);
        o.start(t + start); o.stop(t + start + dauer);
      };
      if (art === 'klick') {            // Relais: kurzes Rauschen-Knacken
        const buf = ctx.createBuffer(1, ctx.sampleRate * 0.03, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let k = 0; k < d.length; k++) d[k] = (Math.random() * 2 - 1) * Math.exp(-k / 120);
        const s = ctx.createBufferSource(), g = ctx.createGain();
        g.gain.value = 0.6; s.buffer = buf; s.connect(g).connect(ctx.destination); s.start();
      } else if (art === 'richtig') { piep(660, 0, 0.12); piep(880, 0.1, 0.18); }
      else if (art === 'falsch') { piep(220, 0, 0.25, 'square', 0.06); }
      else if (art === 'erfolg') { [523, 659, 784, 1046].forEach((f, k) => piep(f, k * 0.11, 0.2)); }
      else if (art === 'zisch') { piep(120, 0, 0.4, 'sawtooth', 0.08); }
    } catch (e) { /* ohne Ton weiter */ }
  },

  /* ---------- Messvorlagen ---------- */
  vorlagen() {
    const app = document.getElementById('app');
    app.innerHTML = `<h2>📄 Messvorlagen</h2>
      <div class="karte">
        <h3>Zum Ausdrucken</h3>
        <p>Die Messblätter öffnen sich in einem neuen Fenster – dort einfach drucken (A4).</p>
        <div class="reihe">
          <a class="btn" target="_blank" href="vorlagen/messblaetter.html">Alle Messblätter</a>
        </div>
        <ul>
          <li><b>Blatt 1 – Strom am Mikrofon</b>: Wie viel Strom braucht das Gerät?</li>
          <li><b>Blatt 2 – Batterieliste</b>: jede Batterie ohne und mit Last (Versuch „Innenwiderstand“)</li>
          <li><b>Blatt 3 – Batteriepaare im Mikrofon</b>: Ab welcher Spannung versagt das Gerät?</li>
          <li><b>Blatt 4 – Probenprotokoll</b>: Wie viel Spannung verliert eine Batterie in einer Probe?</li>
          <li><b>Blatt 5 – Messkopf-Kontrolle</b>: Messkopf gegen Multimeter</li>
        </ul>
      </div>
      <div class="karte">
        <h3>Tabellen zum Abtippen (CSV, öffnet in LibreOffice/Excel)</h3>
        <div class="reihe">
          <a class="btn grau" download href="vorlagen/strommessung.csv">strommessung.csv</a>
          <a class="btn grau" download href="vorlagen/batterieliste.csv">batterieliste.csv</a>
          <a class="btn grau" download href="vorlagen/paare_im_mikrofon.csv">paare_im_mikrofon.csv</a>
          <a class="btn grau" download href="vorlagen/probenprotokoll.csv">probenprotokoll.csv</a>
          <a class="btn grau" download href="vorlagen/messkopf_kontrolle.csv">messkopf_kontrolle.csv</a>
        </div>
      </div>`;
  },
};

/* kleine Helfer */
const fmt = (x, n = 2) => x.toFixed(n).replace('.', ',');
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
