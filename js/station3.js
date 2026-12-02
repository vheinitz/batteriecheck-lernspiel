/* Station 3 (Problem 1): Batteriepaare von 3 V bis 1 V finden – ohne und mit Last – plus Paarfinder für echte Batterien. */
'use strict';

(function () {
  const ZIELE = [3.0, 2.5, 2.0, 1.5, 1.0];   // 5 Paare – mehr wird für die Kinder zu kompliziert
  const TOLERANZ = 0.06;   // V
  const R_LAST = 12;       // Ohm pro Zelle

  // Innenwiderstand wächst, je leerer die Alkali-Zelle ist (typischer Verlauf, Beispielwerte)
  const riVon = u0 => 0.15 + 8 * Math.pow(Math.max(0, 1.58 - u0), 2);
  const unterLast = u0 => u0 * R_LAST / (R_LAST + riVon(u0));
  const zufall = (a, b) => a + Math.random() * (b - a);

  // u0 zu gewünschter Spannung unter Last finden (Bisektion)
  function u0FuerLast(uL) {
    let lo = uL, hi = 1.65;
    if (unterLast(hi) < uL) return hi;
    for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (unterLast(m) < uL) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }

  function erzeugeBatterien(mitLast) {
    const zellen = [];
    for (const T of ZIELE) {
      const lo = Math.max(0.45, T - 1.55), hi = Math.min(1.55, T - 0.45);
      const a = zufall(lo, hi);
      const b = clamp(T - a + zufall(-0.02, 0.02), 0.42, 1.58);
      for (const wert of [a, b]) {
        const u0 = mitLast ? u0FuerLast(wert) : wert;
        zellen.push({ u0 });
      }
    }
    for (let k = 0; k < 2; k++) zellen.push({ u0: zufall(0.6, 1.55) });   // zwei Ablenker
    zellen.sort(() => Math.random() - 0.5);
    zellen.forEach((z, i) => {
      z.nr = 'B' + String(i + 1).padStart(2, '0');
      z.uL = unterLast(z.u0);
      z.gemessen = { leer: false, last: false };
      z.ziel = null;
    });
    return zellen;
  }

  function spiel(c, key, mitLast) {
    let zellen = erzeugeBatterien(mitLast);
    let modus = 'messen', messart = 'leer', gewaehlt = null, messungen = 0;
    const inhalt = {};   // ziel -> [nr, nr]

    c.innerHTML = `<div class="karte">
      ${mitLast
        ? `<p><b>Spiel 2 – mit Last:</b> Das Mikrofon zieht Strom. Deshalb zählt jetzt die Spannung <b>unter Last</b>.
           Ihr dürft ohne und mit Last messen – aber geprüft wird, was das Mikrofon wirklich bekommt.</p>`
        : `<p><b>Spiel 1 – ohne Last:</b> Findet für jedes Ziel zwei Batterien, die zusammen (in Reihe) die Zielspannung ergeben (±${fmt(TOLERANZ)} V).
           Erst messen, dann einsetzen!</p>`}
      <div class="reihe">
        <b>Werkzeug:</b>
        <button class="btn" id="mMessen">📏 Messen</button>
        <button class="btn grau" id="mEinsetzen">✋ Einsetzen</button>
        ${mitLast ? `<span style="margin-left:14px"><b>Multimeter:</b></span>
          <button class="btn" id="aLeer">ohne Last</button><button class="btn grau" id="aLast">mit Last (12 Ω)</button>` : ''}
      </div>
      <div class="leise" id="hinweis"></div>
      <h3>Batterien <span class="leise" id="zaehler"></span></h3>
      <div class="batterien" id="batts"></div>
      <h3>Ziele (Spannung des Paares${mitLast ? ' unter Last' : ''})</h3>
      <div class="ziele" id="ziele"></div>
      <div class="reihe"><button class="btn gruen" id="pruefen">✔ Prüfen</button><button class="btn grau" id="neu">🔄 Neue Batterien</button></div>
      <div id="ergebnis"></div></div>`;

    const hinweis = () => {
      c.querySelector('#hinweis').textContent = modus === 'messen'
        ? 'Klickt auf eine Batterie, um sie zu messen.'
        : (gewaehlt ? `${gewaehlt} gewählt – jetzt auf ein Ziel klicken.` : 'Klickt eine Batterie an und dann ein Ziel. Klick auf eine eingesetzte Batterie nimmt sie wieder heraus.');
    };

    const messZeilen = (z) => {
      const zeilen = [];
      if (z.gemessen.leer) zeilen.push((mitLast ? 'o: ' : '') + fmt(z.u0) + ' V');
      if (z.gemessen.last) zeilen.push('L: ' + fmt(z.uL) + ' V');
      return zeilen;
    };

    const malen = () => {
      c.querySelector('#zaehler').textContent = `(${messungen} Messungen)`;
      const box = c.querySelector('#batts');
      box.innerHTML = '';
      for (const z of zellen) {
        const d = document.createElement('div');
        const zeilen = messZeilen(z);
        d.className = 'batt' + (z.ziel !== null ? ' verbaut' : '') + (gewaehlt === z.nr ? ' gewaehlt' : '');
        d.innerHTML = `<div class="nr">${z.nr}</div><div class="mess">${zeilen.join('<br>') || '?'}</div>`;
        d.onclick = () => {
          if (z.ziel !== null) return;
          if (modus === 'messen') {
            if (!z.gemessen[messart]) { z.gemessen[messart] = true; messungen++; App.ton('klick'); }
          } else gewaehlt = gewaehlt === z.nr ? null : z.nr;
          malen();
        };
        box.appendChild(d);
      }
      const zb = c.querySelector('#ziele');
      zb.innerHTML = '';
      for (const T of ZIELE) {
        const d = document.createElement('div');
        d.className = 'ziel';
        d.dataset.t = T;
        const drin = (inhalt[T] || []).map(nr => zellen.find(z => z.nr === nr));
        const summeAnzeige = drin.length === 2
          ? (() => {
              const art = mitLast ? 'last' : 'leer';
              const ok = drin.every(z => z.gemessen[art]);
              return ok ? 'Σ ' + fmt(drin.reduce((s, z) => s + (mitLast ? z.uL : z.u0), 0)) + ' V'
                        : (mitLast && drin.every(z => z.gemessen.leer) ? 'Σ ohne Last ' + fmt(drin[0].u0 + drin[1].u0) + ' V' : 'Σ ?');
            })() : '';
        d.innerHTML = `<div class="soll">${fmt(T)} V</div>
          <div class="inhalt">${drin.map(z => `<div class="batt mini batt-mini" data-nr="${z.nr}" title="Klick: wieder herausnehmen">
              <div class="nr">${z.nr}</div><div class="mess">${messZeilen(z).join('<br>') || '?'}</div></div>`).join('<span class="plus">+</span>')
            || '<span class="leise">leer</span>'}</div>
          <div class="leise">${summeAnzeige}</div>`;
        d.onclick = (ev) => {
          const mini = ev.target.closest('.batt-mini');
          if (mini) {   // herausnehmen
            const nr = mini.dataset.nr;
            inhalt[T] = inhalt[T].filter(n => n !== nr);
            zellen.find(z => z.nr === nr).ziel = null;
            malen(); return;
          }
          if (modus !== 'einsetzen' || !gewaehlt) return;
          inhalt[T] = inhalt[T] || [];
          if (inhalt[T].length >= 2) { d.classList.add('wackeln'); return; }
          inhalt[T].push(gewaehlt);
          zellen.find(z => z.nr === gewaehlt).ziel = T;
          gewaehlt = null;
          malen();
        };
        zb.appendChild(d);
      }
      hinweis();
    };

    const setzeModus = (m) => {
      modus = m; gewaehlt = null;
      c.querySelector('#mMessen').className = 'btn' + (m === 'messen' ? '' : ' grau');
      c.querySelector('#mEinsetzen').className = 'btn' + (m === 'einsetzen' ? '' : ' grau');
      malen();
    };
    c.querySelector('#mMessen').onclick = () => setzeModus('messen');
    c.querySelector('#mEinsetzen').onclick = () => setzeModus('einsetzen');
    if (mitLast) {
      const setzeArt = (a) => {
        messart = a;
        c.querySelector('#aLeer').className = 'btn' + (a === 'leer' ? '' : ' grau');
        c.querySelector('#aLast').className = 'btn' + (a === 'last' ? '' : ' grau');
        setzeModus('messen');
      };
      c.querySelector('#aLeer').onclick = () => setzeArt('leer');
      c.querySelector('#aLast').onclick = () => setzeArt('last');
    }

    c.querySelector('#pruefen').onclick = () => {
      let richtig = 0, ohneLastFalle = 0;
      c.querySelectorAll('.ziel').forEach(d => {
        const T = +d.dataset.t;
        const drin = (inhalt[T] || []).map(nr => zellen.find(z => z.nr === nr));
        d.classList.remove('ok', 'nein');
        if (drin.length !== 2) return;
        const echt = drin.reduce((s, z) => s + (mitLast ? z.uL : z.u0), 0);
        const ok = Math.abs(echt - T) <= TOLERANZ + 1e-9;
        if (ok) richtig++;
        else if (mitLast && Math.abs(drin[0].u0 + drin[1].u0 - T) <= TOLERANZ) ohneLastFalle++;
        d.classList.add(ok ? 'ok' : 'nein');
        if (!ok) d.querySelector('.leise').innerHTML = `echt${mitLast ? ' unter Last' : ''}: ${fmt(echt)} V`;
      });
      const sterne = richtig === ZIELE.length ? 3 : richtig >= 3 ? 2 : richtig >= 1 ? 1 : 0;
      if (sterne) App.sterneSetzen(key, sterne);
      if (sterne === 3) { App.schrittFertig(key); App.ton('erfolg'); } else App.ton(richtig ? 'richtig' : 'falsch');
      c.querySelector('#ergebnis').innerHTML = `<div class="meldung ${sterne === 3 ? 'gut' : 'info'}">
        <b>${richtig} von ${ZIELE.length} Paaren passen</b> ${'★'.repeat(sterne)} · ${messungen} Messungen.
        ${ohneLastFalle ? `<br>⚠️ ${ohneLastFalle} Paar(e) hätten <b>ohne Last</b> gepasst – aber unter Last bricht die Spannung ein! Genau deshalb messen wir mit Last.` : ''}
        ${!mitLast && sterne === 3 ? '<br>Super! Jetzt dasselbe mit Last – da wird es spannender.' : ''}</div>`;
    };
    c.querySelector('#neu').onclick = () => {
      zellen = erzeugeBatterien(mitLast); messungen = 0; gewaehlt = null;
      Object.keys(inhalt).forEach(k => delete inhalt[k]);
      c.querySelector('#ergebnis').innerHTML = '';
      malen();
    };
    malen();
  }

  /* ---------- Einführung ---------- */
  function einfuehrung(c, key) {
    App.schrittFertig(key);
    c.innerHTML = `<div class="karte">
      <h3>Ab welcher Spannung versagt das Mikrofon?</h3>
      <p>Ein regelbares Netzteil können wir im Theater nicht ans Mikrofon anschließen. Unser Trick:
      Wir sammeln viele Batterien mit <b>unterschiedlichem Ladezustand</b> und setzen sie <b>paarweise</b> ein.
      Zwei Zellen in Reihe ergeben zusammen die Summe ihrer Spannungen.</p>
      <svg class="schaltung" viewBox="0 0 640 150" style="max-width:640px">
        <rect x="40" y="50" width="160" height="50" rx="8" fill="#fde68a" stroke="#92400e" stroke-width="2"/><rect x="200" y="64" width="8" height="22" fill="#92400e"/>
        <text x="120" y="81" font-size="18" text-anchor="middle" font-weight="700">1,40 V</text>
        <text x="225" y="83" font-size="24" text-anchor="middle">+</text>
        <rect x="240" y="50" width="160" height="50" rx="8" fill="#fde68a" stroke="#92400e" stroke-width="2"/><rect x="400" y="64" width="8" height="22" fill="#92400e"/>
        <text x="320" y="81" font-size="18" text-anchor="middle" font-weight="700">1,10 V</text>
        <text x="440" y="83" font-size="24" text-anchor="middle">=</text>
        <text x="540" y="84" font-size="26" text-anchor="middle" font-weight="800" fill="#2563eb">2,50 V</text>
        <text x="320" y="135" font-size="14" text-anchor="middle" fill="#475569">So bekommt das Mikrofon 2,50 V – ohne Netzteil.</text>
      </svg>
      <p>Mit einer Reihe von Paaren – von <b>3,0 V</b> (zwei frische) bis <b>1,0 V</b> (zwei fast leere) – findet ihr die
      <b>Mindestspannung</b> des Mikrofons: die Grenze, unterhalb der es <b>schwächer wird</b> oder <b>ausgeht</b>.
      Fachwort: <b>Mindestbetriebsspannung</b>.</p>
      <div class="meldung info"><b>Wichtig:</b> Das Mikrofon zieht Strom. Was zählt, ist die Spannung <b>unter Last</b>.
      Deshalb messt ihr jedes Paar kurz vor dem Einsetzen mit dem Lastwiderstand (Station 1).</div>
      <p>Im Spiel übt ihr das Paare-Finden. Danach könnt ihr eure <b>echten</b> Messwerte eintippen, und der Paarfinder schlägt Paare vor.</p>
    </div>`;
  }

  /* ---------- Paarfinder für echte Batterien ---------- */
  function paarfinder(c, key) {
    const speicher = 'batteriecheck-paarfinder';
    c.innerHTML = `<div class="karte">
      <p>Tippt eure gemessenen Batterien ein: <b>eine Zeile pro Batterie</b>: Nummer, Spannung ohne Last, Spannung mit Last
      (Komma oder Punkt, getrennt durch Leerzeichen oder Semikolon). Die Last-Spalte darf fehlen.</p>
      <textarea id="eingabe" rows="10" placeholder="B01; 1,55; 1,47&#10;B02; 1,21; 0,98&#10;B03; 0,92; 0,61"></textarea>
      <div class="reihe">
        <label><input type="radio" name="basis" value="last" checked> mit Last vergleichen</label>
        <label><input type="radio" name="basis" value="leer"> ohne Last vergleichen</label>
      </div>
      <div class="reihe"><label><input type="checkbox" id="mehrfach" checked> Eine Batterie darf in mehreren Paaren vorkommen
        (die Paare werden ja nacheinander ins Mikrofon gesetzt)</label></div>
      <div class="reihe">
        Ziele von <input id="von" type="number" step="0.05" value="3.0" style="width:80px"> V
        bis <input id="bis" type="number" step="0.05" value="1.0" style="width:80px"> V
        in Schritten von <input id="schritt" type="number" step="0.05" value="0.5" style="width:80px"> V
      </div>
      <div class="reihe"><button class="btn" id="finden">🔎 Paare finden</button><button class="btn grau" id="drucken">🖨 Drucken</button></div>
      <div id="paare"></div></div>`;
    const ta = c.querySelector('#eingabe');
    try { ta.value = localStorage.getItem(speicher) || ''; } catch (e) { /* egal */ }

    c.querySelector('#finden').onclick = () => {
      try { localStorage.setItem(speicher, ta.value); } catch (e) { /* egal */ }
      const basis = c.querySelector('input[name=basis]:checked').value;
      const zahl = s => parseFloat(String(s).replace(',', '.'));
      const zellen = ta.value.split('\n').map(z => z.trim()).filter(Boolean).map(z => {
        const t = z.split(/[;\t ]+/);
        return { nr: t[0], leer: zahl(t[1]), last: zahl(t[2]) };
      }).filter(z => !isNaN(basis === 'last' ? z.last : z.leer));
      const wert = z => basis === 'last' ? z.last : z.leer;
      const mehrfach = c.querySelector('#mehrfach').checked;
      const von = zahl(c.querySelector('#von').value), bis = zahl(c.querySelector('#bis').value), schritt = Math.abs(zahl(c.querySelector('#schritt').value)) || 0.25;
      const ziele = [];
      for (let t = von; t >= bis - 1e-9; t -= schritt) ziele.push(Math.round(t * 100) / 100);
      // alle Kombinationen (Ziel, Paar) nach Abweichung sortieren, dann gierig vergeben
      const kand = [];
      for (const T of ziele)
        for (let i = 0; i < zellen.length; i++)
          for (let j = i + 1; j < zellen.length; j++)
            kand.push({ T, a: zellen[i], b: zellen[j], fehler: Math.abs(wert(zellen[i]) + wert(zellen[j]) - T) });
      kand.sort((x, y) => x.fehler - y.fehler);
      const vergeben = new Map(), benutzt = new Set();
      for (const k of kand) {
        if (vergeben.has(k.T)) continue;
        if (!mehrfach && (benutzt.has(k.a.nr) || benutzt.has(k.b.nr))) continue;
        vergeben.set(k.T, k); benutzt.add(k.a.nr); benutzt.add(k.b.nr);
      }
      const zeilen = ziele.map(T => {
        const k = vergeben.get(T);
        if (!k) return `<tr><td>${fmt(T)} V</td><td colspan="3" class="leise">keine Batterien mehr übrig</td></tr>`;
        const summe = wert(k.a) + wert(k.b);
        const gut = k.fehler <= TOLERANZ;
        return `<tr><td><b>${fmt(T)} V</b></td><td>${k.a.nr} + ${k.b.nr}</td><td>${fmt(summe)} V</td>
          <td style="color:${gut ? 'var(--gruen)' : 'var(--orange)'}">${summe >= T ? '+' : '−'}${fmt(k.fehler)} V</td></tr>`;
      }).join('');
      c.querySelector('#paare').innerHTML = zellen.length < 2 ? '<div class="meldung schlecht">Mindestens zwei Batterien mit Werten eingeben.</div>' :
        `<h3>Vorschlag (${basis === 'last' ? 'mit Last' : 'ohne Last'})</h3>
        <table class="tab"><thead><tr><th>Ziel</th><th>Paar</th><th>Summe</th><th>Abweichung</th></tr></thead><tbody>${zeilen}</tbody></table>
        <p class="leise">Orange = mehr als ±${fmt(TOLERANZ)} V daneben: Da fehlen passende Batterien – sammelt mehr leere oder volle Zellen.</p>`;
      App.schrittFertig(key);
    };
    c.querySelector('#drucken').onclick = () => window.print();
  }

  const FRAGEN = [
    { frage: 'Zwei Zellen in Reihe: 1,40 V und 1,10 V. Welche Spannung bekommt das Mikrofon (ohne Last)?',
      antworten: ['1,25 V', '2,50 V', '1,40 V'],
      richtig: 1, erklaerung: 'In Reihe addieren sich die Spannungen: 1,40 V + 1,10 V = 2,50 V.' },
    { frage: 'Wozu brauchen wir Paare von 3 V bis 1 V?',
      antworten: ['Um die Mindestspannung des Mikrofons zu finden – die Grenze, unterhalb der es schwächer wird oder ausgeht', 'Damit das Mikrofon lauter wird', 'Um die Batterien schneller zu entladen'],
      richtig: 0, erklaerung: 'So ersetzen die Batteriepaare ein regelbares Netzteil – und wir finden die Mindestbetriebsspannung.' },
    { frage: 'Ein Paar hat ohne Last 2,20 V, mit Last aber nur 1,85 V. Welcher Wert gehört ins Protokoll „Mindestbetriebsspannung“?',
      antworten: ['2,20 V – das ist die echte Spannung', '1,85 V – das bekommt das Mikrofon wirklich, wenn es Strom zieht', 'Der Mittelwert'],
      richtig: 1, erklaerung: 'Das Mikrofon „sieht“ die Spannung unter Last. Darum zählt der Wert mit Last.' },
    { frage: 'Eine Batterie zeigt ohne Last 1,20 V, mit Last 0,80 V. Was sagt das über sie?',
      antworten: ['Sie ist neu', 'Sie hat einen großen Innenwiderstand – sie ist alt bzw. fast leer', 'Das Multimeter ist falsch eingestellt'],
      richtig: 1, erklaerung: 'Großer Spannungseinbruch unter Last = großer Innenwiderstand. Erinnert euch an das Labor in Station 1!' },
  ];

  App.registriere({
    id: 's3', nr: 3, icon: '🔋',
    titel: 'Batteriepaare: 3 V bis 1 V',
    beschreibung: 'Ohne Netzteil herausfinden, ab wann das Mikrofon versagt: das Paare-Spiel ohne und mit Last – und der Paarfinder für eure echten Batterien.',
    schritte: [
      { titel: 'Die Idee', render: einfuehrung },
      { titel: 'Spiel: ohne Last', render: (c, k) => spiel(c, k, false) },
      { titel: 'Spiel: mit Last', render: (c, k) => spiel(c, k, true) },
      { titel: 'Paarfinder (echte Batterien)', render: paarfinder },
      { titel: 'Quiz', render: (c, k) => App.quiz(c, FRAGEN, k) },
    ],
  });
})();
