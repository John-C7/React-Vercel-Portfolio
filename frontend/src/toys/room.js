// The little home in lastseen's working part, drawn from the same angle as the machines.
const COS = 0.819;
const SIN = 0.574;
export const ROOM = { w: 300, d: 230, wall: 62, view: "46 0 392 272" };
const OX = 184;
const OY = 78;

const at = (x, y, z) => [+(OX + x * COS - z * SIN).toFixed(1), +(OY + (x * SIN + z * COS) * 0.5 - y * 0.866).toFixed(1)];
/** The three faces of a box that can be seen: top, front, side. */
export function box(x, z, w, d, h, y = 0) {
  return {
    top: [at(x, y + h, z), at(x + w, y + h, z), at(x + w, y + h, z + d), at(x, y + h, z + d)],
    front: [at(x, y + h, z + d), at(x + w, y + h, z + d), at(x + w, y, z + d), at(x, y, z + d)],
    side: [at(x + w, y + h, z + d), at(x + w, y + h, z), at(x + w, y, z), at(x + w, y, z + d)],
  };
}

export const floor = box(0, 0, ROOM.w, ROOM.d, 8, -8);
export const walls = [
  [at(0, 0, 0), at(ROOM.w, 0, 0), at(ROOM.w, ROOM.wall, 0), at(0, ROOM.wall, 0)],
  [at(0, 0, 0), at(0, 0, ROOM.d), at(0, ROOM.wall, ROOM.d), at(0, ROOM.wall, 0)],
];
/** A low wall that splits the hall from the room. */
export const divider = box(188, 0, 6, 92, 26);

// Furniture, from the back of the room to the front. `label` is where its percentage floats.
const make = (id, boxes, label) => ({ id, boxes: boxes.map((b) => box(...b)), label: at(...label) });
export const FURNITURE = [
  make("counter", [[14, 8, 92, 34, 34], [14, 8, 92, 34, 4, 34]], [60, 56, 26]),
  make("shelf", [[214, 6, 70, 20, 14], [214, 6, 70, 20, 5, 30], [214, 6, 70, 20, 5, 46]], [249, 72, 16]),
  make("desk", [[8, 96, 10, 10, 26], [8, 172, 10, 10, 26], [46, 96, 8, 10, 26], [46, 172, 8, 10, 26], [6, 92, 50, 92, 6, 26]], [31, 50, 138]),
  make("coat", [[262, 78, 20, 20, 4], [269, 85, 6, 6, 62, 4], [259, 79, 26, 18, 34, 20], [255, 82, 4, 12, 24, 28], [285, 82, 4, 12, 24, 28]], [272, 88, 88]),
  make("sofa", [[112, 118, 100, 14, 36], [112, 132, 100, 40, 18], [112, 132, 14, 40, 27], [198, 132, 14, 40, 27]], [162, 56, 125]),
  make("bag", [[232, 178, 34, 24, 26], [242, 186, 14, 8, 7, 26]], [249, 52, 190]),
];
