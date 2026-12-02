/* Station 2 (Problem 2): Warum hat die Messung 2026 nicht gestimmt? Motoren und Relais als Widerstandsnetz. */
'use strict';

(function () {
  // Typische Beispielwerte
  const U_USB = 5.00;     // V am Netzteil bzw. Laptop
  const R_KABEL = 0.8;    // Ohm: USB-Kabel, Steckkontakte, Schutzschaltung auf dem Arduino
  const I_ARD = 0.05;     // A: Arduino selbst
  const I_SERVO = 0.50;   // A: Servo beim Bewegen bzw. Andrücken
  const I_REL = 0.07;     // A: normales 5-V-Relais
  const U_BAT = 1.300;    // V: echte Batteriespannung (das zeigt das Multimeter)
  // 2026 wurde mit einer richtig herum liegenden Referenzbatterie kalibriert: Servo drückte, Relais war aus
  const VCC_KALIB = U_USB - (I_ARD + I_SERVO) * R_KABEL;

  function rechne(z) {
    const iMotoren = (z.servo ? I_SERVO : 0) + (z.relais ? I_REL : 0);
    const iKabel = I_ARD + (z.eigeneVersorgung ? 0 : iMotoren);
    const vcc = U_USB - iKabel * R_KABEL;
    const adc = Math.round(U_BAT / vcc * 1023);
    let anzeige = adc * 5 / 1023;
    if (z.faktor) anzeige = adc * VCC_KALIB / 1023;
    if (z.ads) anzeige = U_BAT;
    return { iMotoren, iKabel, vcc, adc, anzeige, fehler: (anzeige - U_BAT) * 1000 };
  }

  function szeneSVG() {
    const widerstand = (id, x, y1, y2, text) => `<g id="${id}" class="blende unsichtbar">
        <rect x="${x - 13}" y="${y1}" width="26" height="${y2 - y1}" fill="#fff7ed" stroke="#ea580c" stroke-width="3"/>
        <text x="${x + 20}" y="${(y1 + y2) / 2 - 4}" font-size="13" fill="#ea580c" font-weight="700">${text[0]}</text>
        <text x="${x + 20}" y="${(y1 + y2) / 2 + 13}" font-size="12" fill="#ea580c" id="${id}-i">${text[1]}</text></g>`;
    return `<svg class="schaltung" viewBox="0 0 980 430" id="szene">
      <defs><marker id="pfeilU" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" fill="#dc2626"/></marker></defs>
      <!-- Spannungsabfall am USB-Kabel (Zählpfeil von 5,00 V nach Vcc) -->
      <g id="uKabel">
        <path d="M114 112 H226" stroke="#dc2626" stroke-width="2.5" marker-end="url(#pfeilU)"/>
        <text id="uKabelText" x="170" y="132" font-size="13" text-anchor="middle" font-weight="700" fill="#dc2626">am Kabel: 0,04 V</text>
        <text x="100" y="52" font-size="12" text-anchor="middle" fill="#4338ca" font-weight="700">5,00 V</text>
      </g>
      <!-- Schienen -->
      <path d="M70 180 V60 H110" class="draht"/>
      <path id="kabel" d="M110 60 q 15 -14 30 0 t 30 0 t 30 0 t 30 0" class="draht blende" style="stroke:#475569"/>
      <path id="hauptschiene" d="M230 60 H520" class="draht"/>
      <path id="motorschiene" d="M520 60 H800" class="draht"/>
      <path d="M70 270 V390 H940" class="draht"/>
      <text x="300" y="414" font-size="12" fill="#64748b">Masse (GND)</text>
      <text x="245" y="50" font-size="13" font-weight="700" id="vcclabel">Vcc = 4,96 V</text>

      <!-- USB-Quelle -->
      <rect x="20" y="180" width="100" height="90" rx="10" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/>
      <text x="70" y="215" font-size="13" text-anchor="middle">Laptop / USB</text>
      <text x="70" y="240" font-size="16" text-anchor="middle" font-weight="700">5,00 V</text>
      <text x="170" y="36" font-size="12" text-anchor="middle" fill="#475569">USB-Kabel</text>
      <g id="rKabelH" class="blende unsichtbar"><rect x="130" y="48" width="80" height="24" fill="#fff7ed" stroke="#ea580c" stroke-width="3"/>
        <text x="170" y="92" font-size="12" text-anchor="middle" fill="#ea580c" font-weight="700">R_Kabel 0,8 Ω</text></g>

      <!-- Arduino -->
      <path d="M345 60 V120 M345 300 V390" class="draht"/>
      <g id="ard" class="blende">
        <rect x="270" y="120" width="150" height="180" rx="10" fill="#0e7490" stroke="#164e63" stroke-width="2"/>
        <text x="345" y="160" font-size="17" fill="#fff" text-anchor="middle" font-weight="700">Arduino</text>
        <text x="345" y="185" font-size="12" fill="#cffafe" text-anchor="middle">analogRead(A0)</text>
        <text x="345" y="202" font-size="12" fill="#cffafe" text-anchor="middle">vergleicht mit Vcc</text>
        <text x="410" y="258" font-size="12" fill="#fff" text-anchor="end">A0</text>
      </g>
      <g id="rArd" class="blende unsichtbar">
        <path d="M345 120 V215 M345 285 V300" class="draht"/>
        <rect x="332" y="215" width="26" height="70" fill="#fff7ed" stroke="#ea580c" stroke-width="3"/>
        <text x="300" y="248" font-size="12" fill="#ea580c" font-weight="700" text-anchor="end">≈ 100 Ω</text>
        <text x="300" y="263" font-size="11" fill="#ea580c" text-anchor="end">0,05 A</text>
        <text id="rArd-i" x="0" y="0"></text></g>

      <!-- Batterie an A0 -->
      <path id="a0draht" class="draht blende" d="M420 254 H470 V275" style="stroke:#dc2626"/>
      <g id="adsChip" class="blende" style="opacity:0">
        <path d="M470 210 V275" class="draht" style="stroke:#dc2626"/>
        <path d="M440 180 H420" class="draht" style="stroke:#6d28d9"/>
        <text x="430" y="172" font-size="11" fill="#6d28d9" text-anchor="middle">I²C</text>
        <rect x="440" y="150" width="104" height="60" rx="6" fill="#ede9fe" stroke="#6d28d9" stroke-width="2"/>
        <text x="492" y="174" font-size="14" text-anchor="middle" font-weight="700" fill="#4c1d95">ADS1115</text>
        <text x="492" y="192" font-size="10" text-anchor="middle" fill="#4c1d95">eigene Referenz</text>
        <text x="492" y="204" font-size="10" text-anchor="middle" fill="#4c1d95">2,048 V</text>
      </g>
      <line x1="452" y1="275" x2="488" y2="275" stroke="#334155" stroke-width="4"/>
      <line x1="460" y1="285" x2="480" y2="285" stroke="#334155" stroke-width="7"/>
      <path d="M470 285 V390" class="draht"/>
      <text x="496" y="284" font-size="12">Batterie</text><text x="496" y="299" font-size="12">(echt 1,30 V)</text>

      <!-- Trennstelle für die Lösung -->
      <g id="schnitt" class="blende" style="opacity:0"><text x="520" y="46" font-size="20" text-anchor="middle">✂</text><text x="520" y="84" font-size="11" text-anchor="middle" fill="#64748b">getrennt</text></g>

      <!-- Servo -->
      <path d="M620 60 V180 M620 260 V390" class="draht"/>
      <g id="servo" class="blende">
        <circle cx="620" cy="220" r="40" fill="#fef3c7" stroke="#92400e" stroke-width="3"/>
        <text x="620" y="229" font-size="26" text-anchor="middle" font-weight="800">M</text>
        <text x="628" y="300" font-size="13">Servo</text>
      </g>
      ${widerstand('rServo', 620, 180, 260, ['R ≈ 10 Ω', ''])}

      <!-- Relais -->
      <path d="M760 60 V180 M760 260 V390" class="draht"/>
      <g id="relais" class="blende">
        <rect x="738" y="180" width="44" height="80" rx="4" fill="#f1f5f9" stroke="#334155" stroke-width="3"/>
        <path d="M748 195 q 24 8 0 16 q 24 8 0 16 q 24 8 0 16" stroke="#334155" stroke-width="2.5" fill="none"/>
        <text x="768" y="300" font-size="13">Relais-Spule</text>
      </g>
      ${widerstand('rRel', 760, 180, 260, ['R ≈ 70 Ω', ''])}

      <!-- zweites Netzteil (Lösung) -->
      <g id="netz2" class="blende" style="opacity:0">
        <path d="M800 60 H925 V180 M925 270 V390" class="draht" style="stroke:#ea580c"/>
        <rect x="878" y="180" width="95" height="90" rx="10" fill="#ffedd5" stroke="#ea580c" stroke-width="2"/>
        <text x="925" y="212" font-size="12" text-anchor="middle">eigenes</text>
        <text x="925" y="228" font-size="12" text-anchor="middle">Netzteil</text>
        <text x="925" y="250" font-size="14" text-anchor="middle" font-weight="700">für Motoren</text>
      </g>

      <!-- Strom im Kabel -->
      <path id="kstrom" d="M70 180 V60 H230" class="strom laeuft" style="--dauer:1.5s"/>
    </svg>`;
  }

  function szene(c, key, modus) {
    const z = { servo: true, relais: false,   // der Servo drückte bei jeder Messung die Kontakte an
                faktor: false, morph: modus === 'loesung', eigeneVersorgung: false, ads: false };
    const getestet = new Set();
    const texte = {
      echt: `<p>So sah unser Sortierer 2026 aus: Der Arduino misst die Batterie an <b>A0</b>. Während der Messung
             drückt der <b>Servo</b> die Kontakte an die Batterie – bei jeder Messung. Liegt die Batterie <b>verkehrt herum</b>,
             schaltet das <b>Relais</b> die Polung um. Alles hängt am selben USB-Kabel.</p>
             <p><b>Probiert:</b> Vergleicht die Anzeige des Sortierers mit dem Multimeter. Schaltet dann den
             „Kalibrierfaktor von 2026“ ein – und dreht die Batterie um!</p>`,
      morph: `<p>Für die Stromversorgung sind Servo und Relais nichts anderes als <b>Widerstände</b>, die Strom ziehen.
             Auch das USB-Kabel hat einen kleinen Widerstand. Drückt auf <b>„Als Widerstände zeigen“</b> und schaut, was passiert!</p>`,
      loesung: `<p>Zwei Ideen für BatterieCheck 2.0 – probiert sie einzeln aus, jeweils mit laufendem Servo:</p>
             <p>① <b>Eigenes Netzteil für die Motoren</b>: Der Motorstrom fließt nicht mehr durchs USB-Kabel.<br>
                ② <b>ADS1115</b>: ein extra Messchip mit <b>eigener, genauer Referenzspannung</b> – ihm ist egal, wie groß Vcc gerade ist.</p>`,
    };
    c.innerHTML = `<div class="karte">${texte[modus]}
      ${szeneSVG()}
      <div class="reihe">
        <button class="btn grau an" id="bServo">⚙ Servo drückt Kontakte</button>
        <button class="btn grau" id="bRelais">🔀 Batterie umdrehen (Relais schaltet)</button>
        ${modus === 'echt' ? '<button class="btn grau" id="bFaktor">🧮 Kalibrierfaktor von 2026</button>' : ''}
        ${modus === 'morph' ? '<button class="btn orange" id="bMorph">🔍 Als Widerstände zeigen</button>' : ''}
        ${modus === 'loesung' ? '<button class="btn grau" id="bNetz">① Eigenes Netzteil für Motoren</button><button class="btn grau" id="bAds">② ADS1115 statt analogRead</button>' : ''}
      </div>
      <div class="anzeigen">
        <div class="anzeige ok"><div class="titel">Multimeter (die Wahrheit)</div><div class="wert">1,300 V</div></div>
        <div class="anzeige" id="aAnz"><div class="titel">Anzeige des Sortierers</div><div class="wert">–</div></div>
        <div class="anzeige" id="aFehler"><div class="titel">Fehler</div><div class="wert">–</div></div>
        <div class="anzeige"><div class="titel">Vcc am Arduino</div><div class="wert" id="aVcc">–</div></div>
      </div>
      <div id="rechnung"></div>
      <div id="meldung"></div></div>`;
    const svg = c.querySelector('#szene');

    const malen = () => {
      const r = rechne(z);
      // Morph: Bauteile halbtransparent, Widerstände einblenden
      ['servo', 'relais', 'ard', 'kabel'].forEach(id => svg.querySelector('#' + id).classList.toggle('halb', z.morph));
      ['rServo', 'rRel', 'rArd', 'rKabelH'].forEach(id => svg.querySelector('#' + id).classList.toggle('unsichtbar', !z.morph));
      svg.querySelector('#rServo-i').textContent = z.servo ? 'zieht 0,50 A' : 'aus: 0 A';
      svg.querySelector('#rRel-i').textContent = z.relais ? 'zieht 0,07 A' : 'aus: 0 A';
      svg.querySelector('#rArd-i').textContent = '';
      svg.querySelector('#servo').style.transform = z.servo ? 'rotate(25deg)' : '';
      // Lösung ①
      svg.querySelector('#schnitt').style.opacity = z.eigeneVersorgung ? 1 : 0;
      svg.querySelector('#netz2').style.opacity = z.eigeneVersorgung ? 1 : 0;
      svg.querySelector('#motorschiene').style.stroke = z.eigeneVersorgung ? '#ea580c' : '';
      // echte Lücke in der Leitung zwischen Arduino-Teil und Motoren
      svg.querySelector('#hauptschiene').setAttribute('d', z.eigeneVersorgung ? 'M230 60 H505' : 'M230 60 H520');
      svg.querySelector('#motorschiene').setAttribute('d', z.eigeneVersorgung ? 'M535 60 H800' : 'M520 60 H800');
      // ADS1115: Batterie geht an den Messchip statt an A0
      svg.querySelector('#adsChip').style.opacity = z.ads ? 1 : 0;
      svg.querySelector('#a0draht').style.opacity = z.ads ? 0 : 1;
      // Strom im Kabel: je mehr Strom, desto schneller
      svg.querySelector('#kstrom').style.setProperty('--dauer', clamp(0.06 / r.iKabel, 0.12, 1.5).toFixed(2) + 's');
      svg.querySelector('#vcclabel').textContent = 'Vcc = ' + fmt(r.vcc) + ' V';
      const uK = r.iKabel * R_KABEL;
      const uKt = svg.querySelector('#uKabelText');
      uKt.textContent = 'am Kabel: ' + fmt(uK) + ' V';
      uKt.setAttribute('font-size', uK > 0.1 ? 16 : 13);

      const anz = c.querySelector('#aAnz'), fe = c.querySelector('#aFehler');
      anz.querySelector('.wert').textContent = fmt(r.anzeige, 3) + ' V';
      fe.querySelector('.wert').textContent = (r.fehler >= 0 ? '+' : '') + Math.round(r.fehler) + ' mV';
      const schlimm = Math.abs(r.fehler) > 10;
      anz.className = 'anzeige ' + (schlimm ? 'warn' : 'ok');
      fe.className = 'anzeige ' + (schlimm ? 'warn' : 'ok');
      c.querySelector('#aVcc').textContent = fmt(r.vcc) + ' V';

      const rechnung = c.querySelector('#rechnung');
      if (z.morph) {
        const strom = z.eigeneVersorgung ? `${fmt(I_ARD)} A <span class="leise">(Motoren am eigenen Netzteil)</span>`
          : `(${fmt(I_ARD)} + ${fmt(z.servo ? I_SERVO : 0)} + ${fmt(z.relais ? I_REL : 0)}) A = ${fmt(r.iKabel)} A`;
        rechnung.innerHTML = `<div class="meldung info">
          <b>1. Strom durchs Kabel:</b> I = ${strom}<br>
          <b>2. Spannung, die am Kabel „hängen bleibt“:</b> I · R_Kabel = ${fmt(r.iKabel)} A · ${fmt(R_KABEL, 1)} Ω = ${fmt(r.iKabel * R_KABEL)} V<br>
          <b>3. Beim Arduino kommt an:</b> Vcc = 5,00 V − ${fmt(r.iKabel * R_KABEL)} V = <b>${fmt(r.vcc)} V</b><br>
          ${z.ads ? '<b>4. ADS1115:</b> misst gegen seine eigene Referenz → <b>1,300 V</b>, egal wie groß Vcc ist.'
                  : `<b>4. analogRead:</b> ADC = 1,30 V ÷ ${fmt(r.vcc)} V · 1023 = ${r.adc}<br>
                     <b>5. Das Programm rechnet aber mit 5 V:</b> ${r.adc} · 5 V ÷ 1023 = <b>${fmt(r.anzeige, 3)} V</b>`}</div>`;
      } else rechnung.innerHTML = '';

      // Rückmeldungen und Sterne
      const m = c.querySelector('#meldung');
      if (modus === 'echt') {
        if (z.faktor && z.servo && !z.relais) getestet.add('faktorRelaisAus');
        if (z.faktor && z.servo && z.relais) getestet.add('faktorRelaisAn');
        if (getestet.has('faktorRelaisAus') && getestet.has('faktorRelaisAn')) {
          m.innerHTML = `<div class="meldung gut">Genau das ist 2026 passiert: Kalibriert wurde mit einer Referenzbatterie, die
            <b>richtig herum</b> lag – der Servo drückte, das Relais war aus. Für diesen Zustand stimmt der Faktor.
            Lag eine Batterie <b>verkehrt herum</b>, schaltete das Relais: noch mehr Strom durchs Kabel, Vcc sank weiter –
            und die Anzeige lag daneben. Der Fehler hing also von der <b>Lage der Batterie</b> ab, nicht vom Zufall.
            <b>Warum sinkt Vcc?</b> → nächster Schritt.</div>`;
          App.sterneSetzen(key, 1); App.schrittFertig(key);
        } else if (z.faktor && !z.relais && z.servo) m.innerHTML = '<div class="meldung info">Mit Faktor stimmt die Anzeige. Jetzt dreht die Batterie um!</div>';
        else if (z.faktor && z.relais && z.servo) m.innerHTML = '<div class="meldung schlecht">Batterie verkehrt herum: Das Relais schaltet – und trotz Faktor stimmt die Anzeige nicht mehr. Dreht sie wieder richtig herum!</div>';
        else if (!z.faktor && z.servo) m.innerHTML = '<div class="meldung schlecht">Die Batterie hat 1,30 V – aber der Sortierer zeigt mehr! Schaltet den Kalibrierfaktor von 2026 ein.</div>';
        else m.innerHTML = '<div class="meldung info">Ohne Servo hätte die Batterie keinen Kontakt – 2026 drückte er bei jeder Messung.</div>';
      }
      if (modus === 'morph' && z.morph && z.servo) {
        m.innerHTML = `<div class="meldung gut"><b>Erkannt:</b> Servo, Relais und Arduino ziehen ihren Strom alle durch <b>dasselbe Kabel</b>.
          An dessen Widerstand bleibt Spannung hängen, Vcc sinkt. Weil analogRead mit Vcc vergleicht, das Programm aber
          mit 5 V rechnet, zeigt der Sortierer <b>zu viel</b> an – die Batterie wirkt voller, als sie ist.</div>`;
        App.sterneSetzen(key, 1); App.schrittFertig(key);
      }
      if (modus === 'loesung') {
        if (z.servo && z.eigeneVersorgung && !z.ads) getestet.add('netz');
        if (z.servo && z.ads) getestet.add('ads');
        if (getestet.size) App.sterneSetzen(key, getestet.size);   // 1 Punkt je ausprobierter Lösung
        let t = '';
        if (getestet.has('netz')) t += '① Eigenes Netzteil: Vcc bleibt stabil, der Fehler wird winzig. ';
        if (getestet.has('ads')) t += '② ADS1115: misst richtig, sogar wenn Vcc schwankt. ';
        if (getestet.has('netz') && getestet.has('ads')) {
          t += '<br><b>Für BatterieCheck 2.0 nehmen wir beides</b> – doppelt sicher. Und gemessen wird trotzdem erst, wenn die Motoren stillstehen.';
          App.schrittFertig(key);
        }
        m.innerHTML = t ? `<div class="meldung gut">${t}</div>` : '';
      }
    };

    const schalter = (id, feld, ton) => {
      const b = c.querySelector(id);
      if (!b) return;
      b.onclick = () => { z[feld] = !z[feld]; b.classList.toggle('an', z[feld]); if (ton) App.ton('klick'); malen(); };
    };
    schalter('#bServo', 'servo', true);
    schalter('#bRelais', 'relais', true);
    schalter('#bFaktor', 'faktor');
    schalter('#bMorph', 'morph');
    schalter('#bNetz', 'eigeneVersorgung', true);
    schalter('#bAds', 'ads');
    malen();
  }

  const FRAGEN = [
    { frage: 'Womit vergleicht <code>analogRead()</code> die Spannung an A0?',
      antworten: ['Mit genau 5,000 V', 'Mit der Versorgungsspannung Vcc, die gerade am Arduino anliegt – unser Programm rechnet aber immer mit 5 V', 'Mit der Batteriespannung'],
      richtig: 1, erklaerung: '1023 bedeutet „so viel wie Vcc“. Ist Vcc kleiner als 5 V, stimmt die Umrechnung mit 5 V nicht mehr.' },
    { frage: 'Warum sinkt Vcc, wenn der Servo läuft?',
      antworten: ['Der Servo erzeugt Gegenspannung', 'Mehr Strom fließt durchs Kabel; an dessen Widerstand bleibt mehr Spannung hängen', 'Der Arduino schaltet in einen Sparmodus'],
      richtig: 1, erklaerung: 'U_Kabel = I · R_Kabel. Großer Strom → große Spannung am Kabel → weniger bleibt für den Arduino.' },
    { frage: 'Batterie: echt 1,30 V. Vcc ist auf 4,5 V gesunken, das Programm rechnet mit 5 V. Was zeigt der Sortierer?',
      antworten: ['Zu wenig', 'Genau 1,30 V', 'Zu viel'],
      richtig: 2, erklaerung: 'ADC = 1,30 / 4,5 · 1023 ≈ 296. Mit 5 V gerechnet: 296 · 5 / 1023 ≈ 1,45 V – zu viel!' },
    { frage: 'Warum stimmte der Kalibrierfaktor von 2026 nicht bei jeder Batterie?',
      antworten: ['Weil das Relais je nach Lage der Batterie an oder aus war – mit Relais floss mehr Strom und Vcc war kleiner als beim Kalibrieren',
                  'Weil die Batterien unterschiedlich alt waren',
                  'Weil der Servo die Kontakte nicht immer angedrückt hat'],
      richtig: 0, erklaerung: 'Kalibriert wurde in einem Zustand: Servo drückt, Relais aus. Ein fester Faktor gleicht nur diesen einen Zustand aus. Schaltete das Relais (Batterie verkehrt herum), fehlten weitere ~0,06 V an Vcc – und die Anzeige lag daneben.' },
    { frage: 'Welche zwei Maßnahmen nehmen wir für BatterieCheck 2.0?',
      antworten: ['Dickeres USB-Kabel und schnellerer Servo', 'Eigenes Netzteil für die Motoren und ein Messchip mit eigener Referenz (ADS1115)', 'Längere Wartezeit und größerer Servo'],
      richtig: 1, erklaerung: 'So fließt der Motorstrom nicht mehr durchs Messkabel – und die Messung hängt nicht mehr an Vcc.' },
  ];

  App.registriere({
    id: 's2', nr: 2, icon: '⚙️',
    titel: 'Warum die Messung 2026 nicht stimmte',
    beschreibung: 'Wie Servo und Relais die Messung verfälschen – erklärt mit einem Widerstandsnetz. Und wie wir es diesmal lösen.',
    schritte: [
      { titel: 'Der Sortierer 2026', render: (c, k) => szene(c, k, 'echt') },
      { titel: 'Röntgenblick: Widerstände', render: (c, k) => szene(c, k, 'morph') },
      { titel: 'Die Lösung', render: (c, k) => szene(c, k, 'loesung') },
      { titel: 'Quiz', render: (c, k) => App.quiz(c, FRAGEN, k) },
    ],
  });
})();
