/* Station 1 (Problem 3): Spannung, Strom, Widerstand messen – und warum die Spannung unter Last sinkt. */
'use strict';

(function () {
  const R_LAST = 12;   // Ohm, simuliert das Mikrofon (ca. 120 mA pro Zelle)

  /* ===================== Schritt 1: Messgeräte-Training ===================== */
  // Drei Aufbauten; jeder hat genau eine passende Betriebsart
  const AUFBAUTEN = [
    { platz: 'parallel', titel: 'Aufbau 1', text: 'Messspitzen links und rechts vom Widerstand', richtig: 'V' },
    { platz: 'reihe', titel: 'Aufbau 2', text: 'Kreis aufgetrennt, Multimeter dazwischen', richtig: 'A' },
    { platz: 'aus', titel: 'Aufbau 3', text: 'Widerstand ausgebaut, direkt daran gemessen', richtig: 'Ω' },
  ];

  // Was zeigt das Multimeter? Ergebnis für jede Kombination aus Drehschalter und Platzierung.
  function ergebnis(dial, platz) {
    const T = {
      'V-parallel': { anzeige: '1,46 V', zustand: 'an', text: 'Richtig! Spannung misst man <b>parallel</b> – die beiden Messspitzen links und rechts vom Bauteil.' },
      'V-reihe':    { anzeige: '1,50 V', zustand: 'aus', text: 'So nicht: Das Voltmeter hat einen riesigen Widerstand (ca. 10 MΩ). In den Kreis eingebaut fließt fast <b>kein Strom</b> mehr – angezeigt wird nur die Batteriespannung.' },
      'V-aus':      { anzeige: '0,00 V', zustand: 'aus', text: 'Am ausgebauten Widerstand liegt keine Spannung – er hängt ja an keiner Batterie.' },
      'A-parallel': { anzeige: '-- --', zustand: 'kurz', text: '<b>Kurzschluss!</b> Im A-Bereich hat das Multimeter fast 0 Ω. Der ganze Strom rauscht durchs Messgerät, die Sicherung brennt durch. <b>Niemals so messen!</b>' },
      'A-reihe':    { anzeige: '122 mA', zustand: 'an', text: 'Richtig! Strom misst man <b>in Reihe</b>: Kreis auftrennen und das Multimeter dazwischen setzen. Der Strom muss durch das Messgerät hindurch.' },
      'A-aus':      { anzeige: '0 mA', zustand: 'aus', text: 'Kein geschlossener Kreis – kein Strom.' },
      'Ω-parallel': { anzeige: 'Err', zustand: 'an', text: 'Falsch: Widerstand misst man nur an einem <b>stromlosen</b> Bauteil. Das Multimeter schickt selbst einen kleinen Messstrom – die Batterie stört ihn.' },
      'Ω-reihe':    { anzeige: 'Err', zustand: 'an', text: 'Falsch: Widerstand misst man nur an einem <b>stromlosen</b> Bauteil, am besten ausgebaut.' },
      'Ω-aus':      { anzeige: '12,0 Ω', zustand: 'aus', text: 'Richtig! Bauteil ausbauen (oder Batterie heraus), dann die Messspitzen an beide Enden.' },
    };
    return T[dial + '-' + platz];
  }

  function multimeter(x, y, anzeige, dial) {
    return `<g transform="translate(${x},${y})">
      <rect x="0" y="0" width="78" height="96" rx="10" fill="#facc15" stroke="#854d0e" stroke-width="2"/>
      <rect x="8" y="8" width="62" height="26" rx="4" fill="#d9f99d" stroke="#3f6212"/>
      <text x="39" y="27" font-size="13" text-anchor="middle" font-family="monospace" font-weight="700">${anzeige || ''}</text>
      <circle cx="39" cy="62" r="18" fill="#1f2937"/><text x="39" y="68" font-size="16" fill="#fff" text-anchor="middle" font-weight="700">${dial || ''}</text>
      </g>`;
  }

  // Grundschaltung: Batterie links, Widerstand rechts; je nach Platzierung mit Multimeter
  function bild(platz, dial, zustand, anzeige) {
    const strom = zustand === 'an' || zustand === 'kurz';
    const dauer = zustand === 'kurz' ? '0.25s' : '1.2s';
    let teile = '';
    const batt = `<line x1="40" y1="70" x2="40" y2="78" class="draht"/>
      <line x1="26" y1="78" x2="54" y2="78" stroke="#334155" stroke-width="4"/>
      <line x1="32" y1="88" x2="48" y2="88" stroke="#334155" stroke-width="7"/>
      <text x="58" y="86" font-size="12">+</text>
      <line x1="40" y1="88" x2="40" y2="150" class="draht"/>`;
    const widerstand = (x, y) => `<rect x="${x - 9}" y="${y}" width="18" height="44" fill="#fff" stroke="#334155" stroke-width="3"/><text x="${x + 14}" y="${y + 27}" font-size="12">12 Ω</text>`;
    if (platz === 'parallel') {
      teile = `${batt}<path d="M40 70 V30 H200 V58" class="draht"/>${widerstand(200, 58)}<path d="M200 102 V150 H40" class="draht"/>
        <path d="M200 64 H240" class="draht" style="stroke:#dc2626"/><path d="M200 96 H240" class="draht" style="stroke:#111"/>
        ${multimeter(240, 32, anzeige, dial)}
        <path d="${zustand === 'kurz' ? 'M40 70 V30 H200 V64 H240 V96 H200 V150 H40 Z' : 'M40 70 V30 H200 V150 H40 Z'}" class="strom ${strom ? 'laeuft' : ''}" style="--dauer:${dauer};opacity:${strom ? 1 : 0}"/>`;
    } else if (platz === 'reihe') {
      teile = `${batt}<path d="M40 70 V30 H95" class="draht"/><path d="M95 30 V44" class="draht" style="stroke:#dc2626"/>
        <path d="M150 30 H200 V58" class="draht"/><path d="M150 30 V44" class="draht" style="stroke:#111"/>
        ${multimeter(84, 40, anzeige, dial)}
        ${widerstand(200, 58)}<path d="M200 102 V150 H40" class="draht"/>
        <path d="M40 70 V30 H200 V150 H40 Z" class="strom ${strom ? 'laeuft' : ''}" style="--dauer:${dauer};opacity:${strom ? 1 : 0}"/>`;
    } else {
      teile = `${batt}<path d="M40 70 V30 H140" class="draht"/><path d="M40 150 H140" class="draht"/>
        <text x="146" y="34" font-size="11" fill="#64748b">offen</text>
        ${widerstand(220, 58)}<path d="M220 58 V48 H245" class="draht" style="stroke:#dc2626"/><path d="M220 102 V116 H245" class="draht" style="stroke:#111"/>
        ${multimeter(245, 40, anzeige, dial)}`;
    }
    const kurz = zustand === 'kurz' ? `<text x="160" y="175" font-size="18" fill="#dc2626" font-weight="800" text-anchor="middle">⚡ KURZSCHLUSS ⚡</text>` : '';
    return `<svg class="schaltung" viewBox="0 0 340 185">${teile}${kurz}</svg>`;
  }

  function schrittMessgeraete(c, key) {
    const geloest = new Set();
    let gemeldet = false;
    c.innerHTML = `<div class="karte">
      <p>Ein Multimeter kann <b>Spannung (V)</b>, <b>Strom (A)</b> und <b>Widerstand (Ω)</b> messen –
      aber jedes Mal muss es <b>anders angeschlossen</b> werden. Hier sind drei Aufbauten.
      Stellt bei <b>jedem Multimeter</b> die passende Betriebsart ein und drückt „Messen“.</p>
      <div class="platzierungen" id="plaetze"></div>
      <div id="fertig"></div></div>`;
    const plaetze = c.querySelector('#plaetze');

    AUFBAUTEN.forEach((a, nr) => {
      let dial = null;
      const karte = document.createElement('div');
      karte.className = 'platz';
      karte.style.cursor = 'default';
      karte.innerHTML = `<b>${a.titel}</b><div class="leise">${a.text}</div>
        <div class="bild"></div>
        <div class="reihe" style="justify-content:center"><div class="drehschalter"></div></div>
        <div class="reihe" style="justify-content:center"><button class="btn">Messen!</button></div>
        <div class="rueck" style="text-align:left"></div>`;
      const bildBox = karte.querySelector('.bild');
      const dialBox = karte.querySelector('.drehschalter');
      const rueck = karte.querySelector('.rueck');
      const malen = (zustand, anzeige) => { bildBox.innerHTML = bild(a.platz, dial, zustand || 'aus', anzeige || ''); };
      ['V', 'A', 'Ω'].forEach(d => {
        const b = document.createElement('button');
        b.textContent = d;
        b.onclick = () => {
          dial = d;
          dialBox.querySelectorAll('button').forEach(x => x.classList.toggle('gewaehlt', x === b));
          rueck.innerHTML = '';
          malen();
        };
        dialBox.appendChild(b);
      });
      karte.querySelector('.btn').onclick = () => {
        if (!dial) { rueck.innerHTML = '<div class="meldung info">Erst den Drehschalter einstellen.</div>'; return; }
        const e = ergebnis(dial, a.platz);
        const ok = dial === a.richtig;          // Ton und Text kommen aus derselben Prüfung
        malen(e.zustand, e.anzeige);
        rueck.innerHTML = `<div class="meldung ${ok ? 'gut' : 'schlecht'}">${e.text}</div>`;
        if (e.zustand === 'kurz') App.ton('zisch'); else App.ton(ok ? 'richtig' : 'falsch');
        if (ok) geloest.add(nr); else geloest.delete(nr);
        if (geloest.size) App.sterneSetzen(key, geloest.size);   // 1 Stern je richtig eingestelltem Aufbau, sofort
        if (geloest.size === AUFBAUTEN.length && !gemeldet) {
          gemeldet = true;
          App.sterneSetzen(key, 3); App.schrittFertig(key); setTimeout(() => App.ton('erfolg'), 350);
          c.querySelector('#fertig').innerHTML = '<div class="meldung gut">Alle drei Messarten sitzen! ★★★<br>Merksatz: <b>Spannung parallel – Strom in Reihe – Widerstand stromlos.</b></div>';
        }
      };
      malen();
      plaetze.appendChild(karte);
    });
  }

  /* ===================== Schritt 2: Strom am Mikrofon ===================== */
  const MIC_SCHRITTE = [
    { text: '<b>Das Batteriefach</b>: zwei AAA-Zellen in Reihe. Die Feder drückt sie gegen den Kontakt. Wo könnten wir den Kreis auftrennen, ohne etwas kaputt zu machen?' },
    { text: '<b>Das Zwischenstück</b>: Ein kleines Stück Platine, die auf <b>beiden Seiten Kupfer</b> hat. Die zwei Seiten sind voneinander isoliert. An jede Seite löten wir ein Kabel. Wir schieben es zwischen Feder und Minuspol – jetzt ist der Kreis aufgetrennt!' },
    { text: '<b>Multimeter anschließen</b>: die Kabel an <b>COM</b> und an die Buchse <b>10 A</b> (oder mA). So muss der ganze Strom des Mikrofons durch das Messgerät – <b>in Reihe</b>.' },
    { text: '<b>Einschalten und ablesen</b>: Mikrofon an, Kanal stumm, Wert ablesen. Typisch sind <b>80–150 mA</b> – euren echten Wert schreibt ihr ins Messblatt 1.' },
  ];

  function schrittMikrofon(c, key) {
    let s = 0;
    c.innerHTML = `<div class="karte">
      <p>Um den richtigen Lastwiderstand für unsere Versuche zu finden, müssen wir wissen,
      <b>wie viel Strom das Mikrofon braucht</b>. Aber wie kommt das Multimeter <i>in Reihe</i>, wenn die Batterien im Fach stecken?</p>
      <svg class="schaltung" viewBox="0 0 640 300" id="mic">
        <rect x="40" y="70" width="520" height="90" rx="12" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/>
        <text x="50" y="62" font-size="14" fill="#475569">Batteriefach des Mikrofons</text>
        <path id="feder" class="blende" style="transform-origin:left center" d="M52 115 l8 -16 l8 32 l8 -32 l8 32 l8 -32 l8 16" stroke="#64748b" stroke-width="3" fill="none"/>
        <g id="zelle1"><rect x="100" y="92" width="200" height="46" rx="8" fill="#fde68a" stroke="#92400e" stroke-width="2"/>
          <rect x="300" y="105" width="8" height="20" fill="#92400e"/><text x="200" y="121" font-size="14" text-anchor="middle">AAA 1,5 V  –  +</text></g>
        <g id="zelle2"><rect x="312" y="92" width="200" height="46" rx="8" fill="#fde68a" stroke="#92400e" stroke-width="2"/>
          <rect x="512" y="105" width="8" height="20" fill="#92400e"/><text x="412" y="121" font-size="14" text-anchor="middle">AAA 1,5 V  –  +</text></g>
        <rect x="520" y="96" width="10" height="38" fill="#64748b"/>
        <g id="zwischen" class="blende" style="transform:translateY(-150px);opacity:0">
          <rect x="90" y="88" width="3" height="54" fill="#ea580c"/><rect x="93" y="88" width="4" height="54" fill="#a3a3a3"/><rect x="97" y="88" width="3" height="54" fill="#ea580c"/>
          <text x="95" y="82" font-size="12" text-anchor="middle" fill="#ea580c">Zwischenstück</text>
        </g>
        <g id="kabel" class="blende" style="opacity:0">
          <path d="M91 142 C 84 200, 200 230, 270 236" stroke="#111" stroke-width="3" fill="none"/>
          <path d="M99 142 C 114 190, 280 200, 330 236" stroke="#dc2626" stroke-width="3" fill="none"/>
          <g transform="translate(250,200)">
            <rect width="120" height="96" rx="10" fill="#facc15" stroke="#854d0e" stroke-width="2"/>
            <rect x="10" y="8" width="100" height="28" rx="4" fill="#d9f99d" stroke="#3f6212"/>
            <text id="micwert" x="60" y="28" font-size="16" font-family="monospace" font-weight="700" text-anchor="middle">0 mA</text>
            <circle cx="20" cy="70" r="7" fill="#111"/><text x="20" y="90" font-size="10" text-anchor="middle">COM</text>
            <circle id="buchse" cx="80" cy="70" r="7" fill="#dc2626"/><text x="80" y="90" font-size="10" text-anchor="middle">10 A</text>
          </g>
        </g>
        <path id="micstrom" d="M60 115 H540" class="strom" style="opacity:0;--dauer:1s"/>
      </svg>
      <div class="meldung info" id="mictext"></div>
      <div class="reihe"><button class="btn grau" id="zur">← Schritt zurück</button><button class="btn" id="vor">Nächster Schritt →</button></div>
      <div class="meldung schlecht"><b>Achtung:</b> Das Multimeter im A-Bereich (Strommessung) <b>nie direkt an die Batterie anschließen</b> – das ist ein Kurzschluss (siehe Messgeräte-Training)!
      <br><b>Tipp:</b> Geht das Mikrofon im mA-Bereich aus, nehmt die 10-A-Buchse: Im mA-Bereich hat das Multimeter einen größeren eigenen Widerstand, und es bleibt weniger Spannung für das Mikrofon übrig.</div>
      </div>`;
    const svg = c.querySelector('#mic');
    let zaehler = null;
    const zeige = () => {
      c.querySelector('#mictext').innerHTML = `Schritt ${s + 1}/${MIC_SCHRITTE.length}: ` + MIC_SCHRITTE[s].text;
      const zw = svg.querySelector('#zwischen');
      zw.style.transform = s >= 1 ? 'translateY(0)' : 'translateY(-150px)';
      zw.style.opacity = s >= 1 ? 1 : 0;
      svg.querySelector('#feder').style.transform = s >= 1 ? 'scaleX(0.79)' : '';   // Feder wird vom Zwischenstück zusammengedrückt
      svg.querySelector('#kabel').style.opacity = s >= 2 ? 1 : 0;
      const st = svg.querySelector('#micstrom');
      st.style.opacity = s >= 3 ? 1 : 0;
      st.classList.toggle('laeuft', s >= 3);
      clearInterval(zaehler);
      const wert = svg.querySelector('#micwert');
      if (s >= 3) {
        let v = 0;
        zaehler = setInterval(() => { v = Math.min(124, v + 7); wert.textContent = v + ' mA'; if (v >= 124) clearInterval(zaehler); }, 40);
        App.schrittFertig(key); App.sterneSetzen(key, 1);
      } else wert.textContent = '0 mA';
      c.querySelector('#zur').disabled = s === 0;
      c.querySelector('#vor').disabled = s === MIC_SCHRITTE.length - 1;
    };
    c.querySelector('#vor').onclick = () => { s++; App.ton('klick'); zeige(); };
    c.querySelector('#zur').onclick = () => { s--; zeige(); };
    zeige();
  }

  /* ===================== Schritt 3: Innenwiderstand-Labor ===================== */
  // Typische Beispielwerte pro Zelle: Quellenspannung U0 und Innenwiderstand Ri
  const ZELLEN = [
    { name: 'Alkali – neu', u0: 1.58, ri: 0.15 },
    { name: 'Alkali – halb verbraucht', u0: 1.32, ri: 0.35 },
    { name: 'Alkali – alt', u0: 1.18, ri: 0.9 },
    { name: 'Alkali – fast leer', u0: 1.05, ri: 2.5 },
    { name: 'NiMH-Akku – voll', u0: 1.36, ri: 0.05 },
    { name: 'NiMH-Akku – fast leer', u0: 1.20, ri: 0.3 },
  ];

  function schrittLabor(c, key) {
    let zelle = 0, last = false, roentgen = false;
    const protokoll = [];
    c.innerHTML = `<div class="karte">
      <p>Warum zeigt eine Batterie <b>ohne Last</b> noch 1,4 V, aber im Mikrofon reicht es nicht mehr?
      Schaltet die Last zu (das Relais klickt) und schaut mit dem <b>Röntgenblick</b> in die Batterie hinein!</p>
      <div class="zwei">
        <div>
          <svg class="schaltung" viewBox="0 0 460 300" id="lab">
            <!-- Batterie von außen -->
            <g id="aussen" class="blende">
              <rect x="75" y="70" width="20" height="10" fill="#92400e"/>
              <rect x="60" y="80" width="50" height="160" rx="9" fill="#fde68a" stroke="#92400e" stroke-width="3"/>
              <text x="85" y="160" font-size="15" text-anchor="middle" font-weight="700">1,5 V</text>
              <text x="85" y="100" font-size="15" text-anchor="middle" font-weight="700">+</text>
              <text x="85" y="232" font-size="18" text-anchor="middle" font-weight="700">−</text>
            </g>
            <!-- Batterie innen: ideale Quelle + Innenwiderstand -->
            <g id="innen" class="blende unsichtbar">
              <rect x="30" y="60" width="110" height="190" rx="10" fill="#fff7ed" stroke="#ea580c" stroke-width="2" stroke-dasharray="6 4"/>
              <text x="85" y="76" font-size="10" text-anchor="middle" fill="#ea580c">innen in der Batterie</text>
              <circle cx="85" cy="185" r="22" fill="#fff" stroke="#334155" stroke-width="3"/>
              <text x="85" y="191" font-size="15" text-anchor="middle" font-weight="700">U₀</text>
              <rect x="72" y="95" width="26" height="54" fill="#fff" stroke="#ea580c" stroke-width="3"/>
              <text x="104" y="127" font-size="15" fill="#ea580c" font-weight="700">Rᵢ</text>
              <path d="M85 149 V163 M85 207 V240" class="draht"/>
              <path d="M85 95 V70" class="draht"/>
            </g>
            <!-- äußere Leitungen -->
            <path d="M85 70 V40 H300" class="draht"/>
            <path d="M85 240 V270 H380 V200" class="draht"/>
            <!-- Relais-Kontakt -->
            <line x1="300" y1="40" x2="334" y2="18" id="kontakt" stroke="#334155" stroke-width="4"/>
            <circle cx="300" cy="40" r="4" fill="#334155"/><circle cx="340" cy="40" r="4" fill="#334155"/>
            <text x="320" y="24" font-size="12" text-anchor="middle">Relais</text>
            <path d="M340 40 H380 V90" class="draht"/>
            <rect x="366" y="90" width="28" height="110" fill="#fff" stroke="#334155" stroke-width="3"/>
            <text x="402" y="140" font-size="13">12 Ω</text><text x="402" y="156" font-size="11" fill="#64748b">„Mikrofon“</text>
            <!-- Voltmeter an den Polen -->
            <path d="M85 40 H200 V112" class="draht" style="stroke:#dc2626"/>
            <path d="M85 270 H200 V188" class="draht" style="stroke:#111"/>
            <circle cx="200" cy="150" r="38" fill="#facc15" stroke="#854d0e" stroke-width="2"/>
            <text x="200" y="146" font-size="12" text-anchor="middle">Voltmeter</text>
            <text id="vwert" x="200" y="166" font-size="16" text-anchor="middle" font-family="monospace" font-weight="700">1,58 V</text>
            <path id="labstrom" d="M85 240 V270 H380 V40 H85 Z" class="strom" style="opacity:0"/>
          </svg>
        </div>
        <div>
          <label>Welche Zelle? <select id="wahl"></select></label>
          <div class="reihe">
            <button class="btn orange" id="relais">Relais: Last AN</button>
            <button class="btn grau" id="roe">🔍 Röntgenblick</button>
          </div>
          <div class="anzeigen">
            <div class="anzeige"><div class="titel">ohne Last</div><div class="wert" id="aLeer">–</div></div>
            <div class="anzeige"><div class="titel">mit Last (an den Polen)</div><div class="wert" id="aLast">–</div></div>
            <div class="anzeige"><div class="titel">Strom</div><div class="wert" id="aI">–</div></div>
            <div class="anzeige"><div class="titel">bleibt „in der Batterie“</div><div class="wert" id="aVerlust">–</div></div>
          </div>
          <p class="formel" id="formel">U_Pole = U₀ − I · Rᵢ</p>
          <div class="reihe"><button class="btn" id="eintragen">📋 Ins Protokoll eintragen</button></div>
        </div>
      </div>
      <h3>Unser Protokoll</h3>
      <table class="tab"><thead><tr><th>Zelle</th><th>ohne Last</th><th>mit Last</th><th>Unterschied</th><th>Innenwiderstand Rᵢ</th></tr></thead><tbody id="prot"></tbody></table>
      <div id="erkenntnis"></div></div>`;
    const svg = c.querySelector('#lab');
    // Relais-Kontakt-Koordinaten setzen (offen = schräg nach oben)
    const kontakt = svg.querySelector('#kontakt');
    const wahl = c.querySelector('#wahl');
    ZELLEN.forEach((z, i) => { const o = document.createElement('option'); o.value = i; o.textContent = z.name; wahl.appendChild(o); });
    const rechne = () => {
      const z = ZELLEN[zelle];
      const i = z.u0 / (R_LAST + z.ri);
      return { z, i, uLast: i * R_LAST, uLeer: z.u0 };
    };
    const aktualisieren = () => {
      const { z, i, uLast, uLeer } = rechne();
      kontakt.setAttribute('x2', last ? 340 : 334); kontakt.setAttribute('y2', last ? 40 : 18);
      c.querySelector('#relais').textContent = last ? 'Relais: Last AUS' : 'Relais: Last AN';
      svg.querySelector('#vwert').textContent = fmt(last ? uLast : uLeer) + ' V';
      const st = svg.querySelector('#labstrom');
      st.style.opacity = last ? 1 : 0; st.classList.toggle('laeuft', last);
      st.style.setProperty('--dauer', (0.08 / i).toFixed(2) + 's');
      c.querySelector('#aLeer').textContent = fmt(uLeer) + ' V';
      c.querySelector('#aLast').textContent = last ? fmt(uLast) + ' V' : '(Last aus)';
      c.querySelector('#aI').textContent = last ? Math.round(i * 1000) + ' mA' : '0 mA';
      const verlust = c.querySelector('#aVerlust');
      verlust.textContent = last ? fmt(uLeer - uLast) + ' V' : '0,00 V';
      verlust.parentElement.className = 'anzeige ' + (last && uLeer - uLast > 0.1 ? 'warn' : 'ok');
      c.querySelector('#formel').innerHTML = last
        ? `U_Pole = U₀ − I · Rᵢ = ${fmt(uLeer)} V − ${fmt(i, 3)} A · ${fmt(z.ri)} Ω = <b>${fmt(uLast)} V</b>`
        : 'Ohne Last fließt kein Strom: U_Pole = U₀';
      svg.querySelector('#aussen').classList.toggle('halb', roentgen);
      svg.querySelector('#innen').classList.toggle('unsichtbar', !roentgen);
    };
    wahl.onchange = () => { zelle = +wahl.value; aktualisieren(); };
    c.querySelector('#relais').onclick = () => { last = !last; App.ton('klick'); aktualisieren(); };
    c.querySelector('#roe').onclick = () => { roentgen = !roentgen; aktualisieren(); };
    c.querySelector('#eintragen').onclick = () => {
      const { z, i, uLast, uLeer } = rechne();
      if (protokoll.some(p => p.name === z.name)) return;
      protokoll.push({ name: z.name, uLeer, uLast, ri: (uLeer - uLast) / i });
      if (protokoll.length >= 2) App.sterneSetzen(key, 1);
      c.querySelector('#prot').innerHTML = protokoll.map(p =>
        `<tr><td>${p.name}</td><td>${fmt(p.uLeer)} V</td><td>${fmt(p.uLast)} V</td><td>${fmt(p.uLeer - p.uLast)} V</td><td>${fmt(p.ri)} Ω</td></tr>`).join('');
      App.ton('richtig');
      if (protokoll.length >= 4) {
        App.sterneSetzen(key, 2); App.schrittFertig(key);
        c.querySelector('#erkenntnis').innerHTML = `<div class="meldung gut">
          <b>Was fällt euch auf?</b><br>
          • Jede Batterie hat innen einen kleinen Widerstand, den <b>Innenwiderstand Rᵢ</b>. Fließt Strom, „bleibt“ an ihm ein Teil der Spannung in der Batterie.<br>
          • Je <b>älter bzw. leerer</b> eine Alkali-Batterie, desto <b>größer wird Rᵢ</b> – und desto stärker bricht die Spannung unter Last ein.<br>
          • Ohne Last sieht man davon fast nichts! Deshalb messen wir <b>immer auch mit Last</b>.<br>
          • Bei <b>NiMH-Akkus</b> ist die Spannung fast immer um 1,2–1,35 V – an der Spannung allein erkennt man bei ihnen schlecht, wie voll sie sind.</div>`;
      }
    };
    aktualisieren();
  }

  /* ===================== Schritt 4: Quiz ===================== */
  const FRAGEN = [
    { frage: 'Wie schließt man das Multimeter an, um den <b>Strom</b> zu messen?',
      antworten: ['Parallel zur Batterie', 'In Reihe – den Kreis auftrennen und das Multimeter dazwischen', 'Egal, Hauptsache der Drehschalter steht auf A'],
      richtig: 1, erklaerung: 'Der Strom muss durch das Messgerät hindurchfließen – also in Reihe.' },
    { frage: 'Warum darf man das Multimeter im <b>A-Bereich</b> (Strommessung) nie direkt an die Batterie anschließen?',
      antworten: ['Weil dann ein Kurzschluss entsteht – das Multimeter hat im A-Bereich fast 0 Ω', 'Weil die Anzeige dann negativ wird', 'Weil die Batterie dann schneller lädt'],
      richtig: 0, erklaerung: 'Fast 0 Ω direkt an der Batterie = Kurzschluss. Die Sicherung im Multimeter brennt durch, die Batterie wird heiß.' },
    { frage: 'Wozu braucht man beim Mikrofon das <b>Zwischenstück</b> aus doppelseitiger Platine?',
      antworten: ['Damit die Batterien besser halten', 'Um den Stromkreis aufzutrennen und das Multimeter in Reihe einzufügen', 'Um die Spannung zu erhöhen'],
      richtig: 1, erklaerung: 'Die zwei Kupferseiten sind voneinander isoliert – so fließt der Strom über die Kabel durch das Multimeter.' },
    { frage: 'Eine Batterie zeigt ohne Last 1,45 V. Mit Last sind es nur noch 1,10 V. Warum?',
      antworten: ['Das Multimeter ist kaputt', 'Am Innenwiderstand der Batterie geht Spannung „verloren“, sobald Strom fließt', 'Die Batterie hat sich beim Messen entladen'],
      richtig: 1, erklaerung: 'U_Pole = U₀ − I · Rᵢ. Fließt Strom, bleibt der Teil I · Rᵢ in der Batterie.' },
    { frage: 'Was passiert mit dem <b>Innenwiderstand</b>, wenn eine Alkali-Batterie altert oder leer wird?',
      antworten: ['Er wird kleiner', 'Er bleibt gleich', 'Er wird größer'],
      richtig: 2, erklaerung: 'Der Innenwiderstand wächst – deshalb bricht die Spannung unter Last bei alten Batterien so stark ein.' },
    { frage: 'Batterie A: ohne Last 1,45 V, mit Last 1,40 V. Batterie B: ohne Last 1,45 V, mit Last 1,10 V. Welche ist besser fürs Mikrofon?',
      antworten: ['A', 'B', 'Beide gleich, sie haben ja dieselbe Spannung'],
      richtig: 0, erklaerung: 'A hat einen kleinen Innenwiderstand. Ohne Last sehen beide gleich aus – erst die Messung mit Last zeigt den Unterschied!' },
    { frage: 'Ein NiMH-Akku zeigt 1,25 V. Ist er leer?',
      antworten: ['Ja, unter 1,5 V ist alles leer', 'Nicht unbedingt – Akkus haben fast die ganze Zeit etwa 1,2–1,35 V', 'Ja, denn 1,2 V war unsere Grenze'],
      richtig: 1, erklaerung: 'Genau deshalb war die Grenze 1,2 V von 2026 problematisch: Volle Akkus wären fast als „leer“ sortiert worden.' },
  ];

  App.registriere({
    id: 's1', nr: 1, icon: '🔌',
    titel: 'Messen und Innenwiderstand',
    beschreibung: 'Spannung, Strom, Widerstand richtig messen – Strom am Mikrofon – warum die Spannung unter Last sinkt.',
    schritte: [
      { titel: 'Messgeräte-Training', render: schrittMessgeraete },
      { titel: 'Strom am Mikrofon', render: schrittMikrofon },
      { titel: 'Innenwiderstand-Labor', render: schrittLabor },
      { titel: 'Quiz', render: (c, key) => App.quiz(c, FRAGEN, key) },
    ],
  });
})();
