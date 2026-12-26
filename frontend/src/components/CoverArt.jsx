// Generated cover illustrations for featured projects. Pure SVG + currentColor,
// tinted per project via the --h hue custom property on the parent.

function Ocr() {
  return (
    <>
      <path
        d="M40 110c18-30 30 30 46 0s22-34 34-4 18 22 30-6 24-10 30 14 18 10 26-12"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.85"
      />
      <path
        d="M40 168c14-22 26 20 40-2s20-24 30 0 22 12 32-8 16-6 26 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.55"
      />
      <g fill="currentColor" opacity="0.18">
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x="210" y={78 + i * 34} width="18" height="18" rx="4" />
        ))}
      </g>
      <path d="M232 87h18M232 121h18M232 155h18M232 189h18" stroke="currentColor" strokeOpacity="0.4" />
      <g fill="currentColor">
        <rect x="262" y="80" width="96" height="12" rx="6" opacity="0.9" />
        <rect x="262" y="114" width="72" height="12" rx="6" opacity="0.7" />
        <rect x="262" y="148" width="88" height="12" rx="6" opacity="0.55" />
        <rect x="262" y="182" width="56" height="12" rx="6" opacity="0.4" />
      </g>
      <text x="40" y="236" fontFamily="var(--font-mono)" fontSize="11" fill="currentColor" opacity="0.75">
        handwriting
      </text>
      <text x="262" y="236" fontFamily="var(--font-mono)" fontSize="11" fill="currentColor" opacity="0.75">
        CER 4.84% on IAM
      </text>
    </>
  );
}

function Forensics() {
  const cells = [];
  for (let r = 0; r < 7; r++)
    for (let c = 0; c < 11; c++) {
      const hot = (r * 7 + c * 3) % 9 === 0;
      cells.push(
        <rect
          key={`${r}-${c}`}
          x={36 + c * 30}
          y={40 + r * 30}
          width="22"
          height="22"
          rx="4"
          fill="currentColor"
          opacity={hot ? 0.75 : 0.1}
        />
      );
    }
  return (
    <>
      {cells}
      <circle cx="250" cy="140" r="58" fill="var(--bg-2)" fillOpacity="0.55" stroke="currentColor" strokeWidth="3" />
      <path d="M292 182l46 46" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
      <text x="250" y="136" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="12" fill="currentColor">
        malfind
      </text>
      <text x="250" y="154" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="10" fill="currentColor" opacity="0.7">
        0x7ffe…
      </text>
    </>
  );
}

function Hand() {
  // 21 MediaPipe-style hand landmarks.
  const p = [
    [200, 250], [160, 225], [135, 190], [118, 160], [102, 132],
    [170, 150], [162, 105], [158, 78], [155, 52],
    [200, 145], [200, 95], [200, 64], [200, 36],
    [230, 150], [238, 104], [242, 76], [246, 52],
    [258, 165], [276, 130], [288, 108], [298, 86],
  ];
  const bones = [
    [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12],
    [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
  ];
  return (
    <>
      <g stroke="currentColor" strokeWidth="2.4" strokeOpacity="0.55" strokeLinecap="round">
        {bones.map(([a, b], i) => (
          <line key={i} x1={p[a][0]} y1={p[a][1]} x2={p[b][0]} y2={p[b][1]} />
        ))}
      </g>
      {p.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 4 === 0 ? 6 : 4.5} fill="currentColor" />
      ))}
      <rect x="300" y="200" width="64" height="40" rx="10" fill="currentColor" fillOpacity="0.15" stroke="currentColor" />
      <text x="332" y="226" textAnchor="middle" fontFamily="var(--font-display)" fontSize="20" fontWeight="700" fill="currentColor">
        B
      </text>
    </>
  );
}

function Plan() {
  // A floor plan with one warm spot, and the commit line that remembers how it got there.
  return (
    <>
      <circle cx="262" cy="84" r="58" fill="currentColor" opacity="0.1" />
      <circle cx="262" cy="84" r="36" fill="currentColor" opacity="0.16" />
      <circle cx="262" cy="84" r="16" fill="currentColor" opacity="0.3" />
      <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" opacity="0.8">
        <path d="M52 36H348V196H236M204 196H52V36" />
        <path d="M172 36V82M172 114V196M172 140H236M268 140H348" />
      </g>
      <g fill="none" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.4">
        <rect x="66" y="50" width="44" height="26" rx="4" />
        <rect x="66" y="152" width="66" height="30" rx="4" />
        <rect x="292" y="50" width="42" height="24" rx="4" />
        <rect x="190" y="154" width="34" height="28" rx="4" />
        <circle cx="316" cy="168" r="13" />
      </g>
      <circle cx="262" cy="84" r="6" fill="currentColor" />
      <path d="M52 248H348" stroke="currentColor" strokeOpacity="0.4" strokeWidth="2" />
      <path d="M140 248C158 248 158 226 176 226H222C240 226 240 248 258 248" fill="none" stroke="currentColor" strokeOpacity="0.4" strokeWidth="2" />
      {[[72, 248], [140, 248], [199, 226], [258, 248]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="6" fill="var(--bg-2)" stroke="currentColor" strokeWidth="2.4" />
      ))}
      <circle cx="326" cy="248" r="8" fill="currentColor" />
    </>
  );
}

function Ledger() {
  const bars = [46, 62, 54, 78, 92, 84, 112, 130];
  const top = bars.map((h, i) => [68 + i * 37, 204 - h - 22]);
  return (
    <>
      <g stroke="currentColor" strokeOpacity="0.12">
        <path d="M46 76H354M46 119H354M46 162H354" />
      </g>
      <path d="M46 205H354" stroke="currentColor" strokeOpacity="0.45" />
      <g fill="currentColor">
        {bars.map((h, i) => (
          <rect key={i} x={57 + i * 37} y={204 - h} width="22" height={h} rx="5" opacity={0.16 + i * 0.05} />
        ))}
      </g>
      <path d={`M${top.map((p) => p.join(" ")).join("L")}`} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      {top.map(([x, y], i) => (
        <circle key={x} cx={x} cy={y} r={i === top.length - 1 ? 6.5 : 3.5} fill="currentColor" />
      ))}
      <rect x="46" y="228" width="142" height="30" rx="15" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeOpacity="0.6" />
      <circle cx="63" cy="243" r="4" fill="currentColor" />
      <text x="76" y="247" fontFamily="var(--font-mono)" fontSize="12" fill="currentColor">
        127.0.0.1 only
      </text>
    </>
  );
}

const ART = { plan: Plan, ledger: Ledger, ocr: Ocr, forensics: Forensics, hand: Hand };

export function CoverArt({ glyph }) {
  const Art = ART[glyph];
  return (
    <svg className="art" viewBox="0 0 400 290" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <Art />
    </svg>
  );
}
