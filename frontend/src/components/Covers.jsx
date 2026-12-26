// Flat covers for the two hackathon projects, in the same colours and angle as the machines.

const COS = 0.819;
const SIN = 0.574;
const poly = (pts) => `M${pts.map((p) => p.map((n) => +n.toFixed(1)).join(" ")).join("L")}Z`;

/** A memory module lying on its side, with the block a scan has picked out standing up. */
export function MemoryCover() {
  const at = (x, y, z) => [170 + x * COS - z * SIN, 74 + (x * SIN + z * COS) * 0.5 - y * 0.866];
  const block = (x, z, w, d, h, [top, front, side], key, y = 0) => (
    <g key={key}>
      <path fill={front} d={poly([at(x, y + h, z + d), at(x + w, y + h, z + d), at(x + w, y, z + d), at(x, y, z + d)])} />
      <path fill={side} d={poly([at(x + w, y + h, z + d), at(x + w, y + h, z), at(x + w, y, z), at(x + w, y, z + d)])} />
      <path fill={top} d={poly([at(x, y + h, z), at(x + w, y + h, z), at(x + w, y + h, z + d), at(x, y + h, z + d)])} />
    </g>
  );
  const board = ["#9df5cb", "#1c9c66", "#0c6741"];
  const chip = ["#45454b", "#222226", "#101012"];
  const hot = ["#ffb79e", "#d8431d", "#97280b"];
  const cells = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 6; c++)
      cells.push(block(16 + c * 50, 14 + r * 46, 38, 34, r === 1 && c === 3 ? 74 : 12, r === 1 && c === 3 ? hot : chip, `${r}${c}`, 14));
  return (
    <svg viewBox="0 0 480 300" aria-hidden="true" focusable="false">
      {block(0, 0, 316, 152, 14, board, "board")}
      {Array.from({ length: 14 }, (_, i) => (
        <path
          key={i}
          fill="#ffc917"
          d={poly([at(10 + i * 22, 11, 152), at(22 + i * 22, 11, 152), at(22 + i * 22, 1, 152), at(10 + i * 22, 1, 152)])}
        />
      ))}
      {cells}
    </svg>
  );
}

/** The 21 points hand tracking looks for, joined up into a hand. */
export function HandCover() {
  const p = [
    [200, 262],
    [158, 236],
    [126, 204],
    [102, 176],
    [80, 150],
    [166, 152],
    [156, 108],
    [150, 78],
    [146, 50],
    [200, 146],
    [199, 98],
    [199, 66],
    [199, 36],
    [233, 152],
    [241, 106],
    [246, 78],
    [250, 52],
    [262, 170],
    [280, 134],
    [292, 110],
    [303, 88],
  ];
  const fingers = [
    [0, 1, 2, 3, 4],
    [5, 6, 7, 8],
    [9, 10, 11, 12],
    [13, 14, 15, 16],
    [17, 18, 19, 20],
  ];
  const path = (ids) => `M${ids.map((i) => p[i].join(" ")).join("L")}`;
  return (
    <svg viewBox="-30 10 480 300" aria-hidden="true" focusable="false">
      <g fill="#ffffff" stroke="#121212" strokeLinejoin="round" strokeLinecap="round">
        <path d={`${path([0, 1, 5, 9, 13, 17])}Z`} strokeWidth="52" />
        {fingers.map((f) => (
          <path key={f[1]} d={path(f)} fill="none" strokeWidth="42" />
        ))}
        <path d={`${path([0, 1, 5, 9, 13, 17])}Z`} stroke="#ffffff" strokeWidth="40" />
        {fingers.map((f) => (
          <path key={f[1]} d={path(f)} fill="none" stroke="#ffffff" strokeWidth="30" />
        ))}
      </g>
      <g fill="none" stroke="#121212" strokeWidth="3.5" strokeLinejoin="round">
        <path d={`${path([0, 1, 5, 9, 13, 17])}Z`} />
        {fingers.map((f) => (
          <path key={f[1]} d={path(f)} />
        ))}
      </g>
      {p.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 4 === 0 ? 8 : 6} fill={i % 4 === 0 ? "#ff6b45" : "#121212"} stroke="#121212" strokeWidth="2.5" />
      ))}
    </svg>
  );
}
