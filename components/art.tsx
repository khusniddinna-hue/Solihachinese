/** Ilovadagi chizma rasmlar. Hammasi shu loyiha uchun chizilgan. Ranglari kunduzgi va tungi rejimda bir xil. */
const line = { stroke: "#211a1c", strokeWidth: 2.6, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const thin = { ...line, strokeWidth: 2 } as const;

function Face() {
  return (
    <>
      <circle cx="62" cy="50" r="19" fill="#211a1c"/>
      <circle cx="158" cy="50" r="19" fill="#211a1c"/>
      <path d="M53 44a11 11 0 0 1 9-7M149 42a11 11 0 0 1 10-5" stroke="#5a4c50" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
      <path d="M110 32C148 32 172 57 172 88C172 118 146 136 110 136C74 136 48 118 48 88C48 57 72 32 110 32Z" fill="#fffdfb" {...line}/>
      <path d="M167 78C172 112 146 132 110 132C92 132 76 127 65 119C82 125 98 126 112 125C142 123 163 108 167 78Z" fill="#eadfdb"/>
      <ellipse cx="86" cy="86" rx="15" ry="18" transform="rotate(28 86 86)" fill="#211a1c"/>
      <ellipse cx="134" cy="86" rx="15" ry="18" transform="rotate(-28 134 86)" fill="#211a1c"/>
      <g className="eyes"><circle cx="89" cy="84" r="7.5" fill="#fffdfb"/>
      <circle cx="131" cy="84" r="7.5" fill="#fffdfb"/>
      <circle cx="90.5" cy="84" r="4.6" fill="#211a1c"/>
      <circle cx="129.5" cy="84" r="4.6" fill="#211a1c"/>
      <circle cx="92" cy="82" r="1.7" fill="#fff"/>
      <circle cx="131" cy="82" r="1.7" fill="#fff"/></g>
      <ellipse cx="68" cy="107" rx="8.5" ry="5.5" fill="#f3a7a0"/>
      <ellipse cx="152" cy="107" rx="8.5" ry="5.5" fill="#f3a7a0"/>
      <path d="M103 98Q110 94.5 117 98Q116 105 110 106.500Q104 105 103 98Z" fill="#211a1c"/>
      <path d="M99 112Q110 124 121 112Q110 114.5 99 112Z" fill="#b8272c" {...thin}/>
    </>
  );
}

function Cap() {
  return (
    <>
      <path d="M76 26V44Q110 58 144 44V26Z" fill="#33272b" {...line}/>
      <path d="M110 2L172 23L110 45L48 23Z" fill="#45363b" {...line}/>
      <path d="M110 7L156 22.500L141 28L96 12Z" fill="#6b565d" opacity=".8"/>
      <path d="M110 23L64 31V52" fill="none" stroke="#f3c665" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M59 51H69L71 69H57Z" fill="#f3c665" {...thin}/>
      <circle cx="110" cy="23" r="4" fill="#f3c665" {...thin}/>
    </>
  );
}

function Body() {
  return (
    <>
      <path d="M110 128C150 128 166 158 164 188C162 210 140 218 110 218C80 218 58 210 56 188C54 158 70 128 110 128Z" fill="#fffdfb" {...line}/>
      <path d="M160 180C160 208 138 214 110 214C92 214 78 211 68 204C100 212 142 206 160 180Z" fill="#eadfdb"/>
      <g className="arm"><path d="M70 150Q38 146 26 112" fill="none" stroke="#211a1c" strokeWidth="27" strokeLinecap="round"/>
      <path d="M22 116Q26 128 36 137" fill="none" stroke="#5a4c50" strokeWidth="3.5" strokeLinecap="round"/>
      <ellipse cx="25" cy="109" rx="7" ry="6" fill="#f3a7a0"/></g>
      <g transform="rotate(16 186 150)"><rect x="180" y="92" width="11" height="92" rx="5" fill="#f3c665" {...line}/>
      <path d="M178 184H193V196Q193 214 185.5 226Q178 214 178 196Z" fill="#fffdfb" {...line}/>
      <path d="M179.5 203Q185.5 208 191.5 203Q190 216 185.5 226Q181 216 179.5 203Z" fill="#211a1c"/>
      <rect x="178" y="180" width="15" height="8" rx="2" fill="#b8272c" {...thin}/>
      <path d="M182 88Q185 78 189 88" fill="none" stroke="#b8272c" strokeWidth="3" strokeLinecap="round"/>
      </g>
      <path d="M150 150Q178 146 184 158" fill="none" stroke="#211a1c" strokeWidth="26" strokeLinecap="round"/>
      <path d="M152 143Q170 141 180 147" fill="none" stroke="#5a4c50" strokeWidth="3.5" strokeLinecap="round"/>
      <ellipse cx="76" cy="212" rx="25" ry="20" fill="#211a1c"/>
      <ellipse cx="144" cy="212" rx="25" ry="20" fill="#211a1c"/>
      <g fill="#f3a7a0"><ellipse cx="76" cy="217" rx="11" ry="8.5"/>
      <circle cx="64" cy="204" r="3.6"/>
      <circle cx="76" cy="201" r="3.6"/>
      <circle cx="88" cy="204" r="3.6"/>
      <ellipse cx="144" cy="217" rx="11" ry="8.5"/>
      <circle cx="132" cy="204" r="3.6"/>
      <circle cx="144" cy="201" r="3.6"/>
      <circle cx="156" cy="204" r="3.6"/>
      </g>
      <path d="M68 134Q110 158 152 134L156 146Q110 172 64 146Z" fill="#1f7a63" {...line}/>
      <path d="M124 156L142 150L150 184L139 180L131 187Z" fill="#1f7a63" {...line}/>
      <path d="M76 143Q104 156 128 152" fill="none" stroke="#7fc4ae" strokeWidth="3" strokeLinecap="round"/>
    </>
  );
}

function Books() {
  return (
    <>
      <g transform="translate(44 306) rotate(-34) scale(1.15)"><path d="M0 0C-16 -20 -14 -50 0 -72C14 -50 16 -20 0 0Z" fill="#1f7a63" {...line}/>
      <path d="M0 -4V-54M0 -22L-6 -31M0 -22L6 -31M0 -38L-5 -46M0 -38L5 -46" stroke="#7fc4ae" strokeWidth="2" strokeLinecap="round"/>
      </g>
      <g transform="translate(30 312) rotate(-66) scale(0.95)"><path d="M0 0C-16 -20 -14 -50 0 -72C14 -50 16 -20 0 0Z" fill="#1f7a63" {...line}/>
      <path d="M0 -4V-54M0 -22L-6 -31M0 -22L6 -31M0 -38L-5 -46M0 -38L5 -46" stroke="#7fc4ae" strokeWidth="2" strokeLinecap="round"/>
      </g>
      <g transform="translate(236 306) rotate(30) scale(1.2)"><path d="M0 0C-16 -20 -14 -50 0 -72C14 -50 16 -20 0 0Z" fill="#1f7a63" {...line}/>
      <path d="M0 -4V-54M0 -22L-6 -31M0 -22L6 -31M0 -38L-5 -46M0 -38L5 -46" stroke="#7fc4ae" strokeWidth="2" strokeLinecap="round"/>
      </g>
      <g transform="translate(252 312) rotate(64) scale(0.95)"><path d="M0 0C-16 -20 -14 -50 0 -72C14 -50 16 -20 0 0Z" fill="#1f7a63" {...line}/>
      <path d="M0 -4V-54M0 -22L-6 -31M0 -22L6 -31M0 -38L-5 -46M0 -38L5 -46" stroke="#7fc4ae" strokeWidth="2" strokeLinecap="round"/>
      </g>
      <g transform="translate(38 222)">
      <path d="M26 0H184V28H26Q14 28 14 14.0Q14 0 26 0Z" fill="#f3c665" {...line}/>
      <path d="M184 6H48Q40 6 40 14.0Q40 22 48 22H184Z" fill="#fffdfb" {...thin}/>
      <path d="M56 11.76H178M66 17.92H178" stroke="#d8c9c4" strokeWidth="2"/>
      <path d="M27 5H36" stroke="#fff3d2" strokeWidth="3" strokeLinecap="round"/>
      <g transform="translate(200 0) scale(-1 1)"><path d="M12 28H200V58H12Q0 58 0 43.0Q0 28 12 28Z" fill="#1f7a63" {...line}/>
      <path d="M200 34H34Q26 34 26 43.0Q26 52 34 52H200Z" fill="#fffdfb" {...thin}/>
      <path d="M42 40.6H194M52 47.2H194" stroke="#d8c9c4" strokeWidth="2"/>
      <path d="M13 33H22" stroke="#7fc4ae" strokeWidth="3" strokeLinecap="round"/>
      </g>
      <path d="M20 58H204V88H20Q8 88 8 73.0Q8 58 20 58Z" fill="#e8685f" {...line}/>
      <path d="M204 64H42Q34 64 34 73.0Q34 82 42 82H204Z" fill="#fffdfb" {...thin}/>
      <path d="M50 70.6H198M60 77.2H198" stroke="#d8c9c4" strokeWidth="2"/>
      <path d="M21 63H30" stroke="#ffc1b8" strokeWidth="3" strokeLinecap="round"/>
      </g>
    </>
  );
}

/** Kitoblar ustidagi panda */
export const Panda = () => (
  <svg className="art-panda" viewBox="-2 0 284 330" aria-hidden><Books /><g transform="translate(30 0)"><Body /><Face /><Cap /></g></svg>
);

/** Pandaning yuzi: bo‘sh sahifalar va avatar o‘rnida */
export const PandaFace = ({ size }: { size: number }) => <svg width={size} height={size * 0.83} viewBox="39 28 142 111" aria-hidden><Face /></svg>;

export const Lantern = () => (
  <svg className="art-lantern" viewBox="0 0 90 130" aria-hidden>
      <path d="M45 0V14" stroke="#211a1c" strokeWidth="2.6"/>
      <rect x="29" y="13" width="32" height="11" rx="4" fill="#f3c665" {...line}/>
      <path d="M45 22C76 22 86 40 86 56C86 72 76 90 45 90C14 90 4 72 4 56C4 40 14 22 45 22Z" fill="#e8685f" {...line}/>
      <path d="M45 23C28 32 26 80 45 89M45 23C62 32 64 80 45 89" fill="none" {...thin}/>
      <path d="M14 46Q18 34 28 30" stroke="#ef8a80" strokeWidth="5" strokeLinecap="round" fill="none"/>
      <rect x="29" y="87" width="32" height="10" rx="4" fill="#f3c665" {...line}/>
      <path d="M45 97V108M37 97V122M53 97V122M45 108V128" stroke="#f3c665" strokeWidth="3.6" strokeLinecap="round"/>
  </svg>
);

export const Cup = () => (
  <svg className="art-cup" viewBox="0 0 120 130" aria-hidden>
      <path d="M30 26H12Q8 60 38 64M90 26H108Q112 60 82 64" fill="none" stroke="#211a1c" strokeWidth="13" strokeLinecap="round"/>
      <path d="M30 26H12Q8 60 38 64M90 26H108Q112 60 82 64" fill="none" stroke="#b8272c" strokeWidth="7.5" strokeLinecap="round"/>
      <path d="M26 14H94Q94 74 60 82Q26 74 26 14Z" fill="#f3c665" {...line}/>
      <path d="M36 24Q37 50 48 64" stroke="#fff1c9" strokeWidth="6" strokeLinecap="round" fill="none"/>
      <ellipse cx="60" cy="14" rx="34" ry="8" fill="#931b21" {...line}/>
      <path d="M53 81H67V98H53Z" fill="#1f7a63" {...line}/>
      <path d="M36 112Q36 97 60 97Q84 97 84 112Z" fill="#f3c665" {...line}/>
      <rect x="28" y="111" width="64" height="14" rx="5" fill="#b8272c" {...line}/>
      <polygon points="62.0,31 65.5,39.2 74.4,40 67.7,45.8 69.6,54.5 62.0,50 54.4,54.5 56.3,45.8 49.6,40 58.5,39.2" fill="#b8272c" {...thin}/>
  </svg>
);

/** Qizil kartalardagi yulduzchalar: joylashuvi CSS'da */
export const Star = ({ x, y, size = 20 }: { x: string; y: string; size?: number }) => (
  <svg className="art-star" style={{ left: x, top: y }} width={size} height={size} viewBox="-14 -14 28 28" aria-hidden>
      <polygon points="0.0,-12 3.2,-4.5 11.4,-3.7 5.2,1.7 7.1,9.7 0.0,5.5 -7.1,9.7 -5.2,1.7 -11.4,-3.7 -3.2,-4.5" fill="#f3c665" {...thin}/>
  </svg>
);
export const Spark = ({ x, y, size = 16 }: { x: string; y: string; size?: number }) => (
  <svg className="art-star" style={{ left: x, top: y }} width={size} height={size} viewBox="-10 -10 20 20" aria-hidden>
      <path d="M0 -10Q1.7999999999999998 -1.7999999999999998 10 0Q1.7999999999999998 1.7999999999999998 0 10Q-1.7999999999999998 1.7999999999999998 -10 0Q-1.7999999999999998 -1.7999999999999998 0 -10Z" fill="#f3d9a4"/>
  </svg>
);

/** Kartaning burchagidagi rangli shakl */
export const Corner = () => <svg className="corner" viewBox="0 0 92 84" aria-hidden><path d="M0 0H92C74 1 68 12 65 28C61 50 46 60 26 63C10 65 2 70 0 84Z" fill="currentColor" /></svg>;

/** Qizil kartalardagi uzuq chiziq */
export const Trail = () => <svg className="trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden><path d="M62 -3C45 20 95 30 70 55S30 50 42 103" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="2" strokeDasharray="9 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" /></svg>;

/** Qora kartalardagi yo‘g‘on ilmoq */
export const Loop = () => <svg className="loop" viewBox="0 0 190 150" aria-hidden><path d="M200 20C120 0 90 40 120 62C150 82 170 40 130 36C80 32 70 90 30 160" fill="none" stroke="#fff" strokeOpacity=".1" strokeWidth="16" strokeLinecap="round" /></svg>;
