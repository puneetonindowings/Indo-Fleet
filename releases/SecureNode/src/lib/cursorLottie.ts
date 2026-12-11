// Valid Lottie JSON animation data used inside the Mater-inspired custom cursor.
// Supports segment playback:
// - idle: [0, 20]
// - link: [30, 50]
// - arrow: [110, 160]
// - play: [190, 250]
// - external: [340, 410]
export const CURSOR_LOTTIE_DATA = {
  v: "5.7.4",
  fr: 60,
  ip: 0,
  op: 420,
  w: 64,
  h: 64,
  nm: "SecureNodeCursor",
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "Ring",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: {
          a: 1,
          k: [
            { t: 0, s: [0] },
            { t: 420, s: [360] },
          ],
        },
        p: { a: 0, k: [32, 32, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [70, 70, 100] },
            { t: 30, s: [100, 100, 100] },
            { t: 110, s: [105, 105, 100] },
            { t: 190, s: [110, 110, 100] },
            { t: 340, s: [100, 100, 100] },
            { t: 420, s: [70, 70, 100] },
          ],
        },
      },
      ao: 0,
      shapes: [
        {
          ty: "el",
          p: { a: 0, k: [0, 0] },
          s: { a: 0, k: [48, 48] },
          nm: "Circle",
        },
        {
          ty: "st",
          c: { a: 0, k: [0.62, 0.99, 0.95, 1] },
          o: { a: 0, k: 85 },
          w: { a: 0, k: 2 },
          lc: 2,
          lj: 2,
          d: [
            { n: "d", nm: "dash", v: { a: 0, k: 6 } },
            { n: "g", nm: "gap", v: { a: 0, k: 4 } },
          ],
          nm: "Stroke",
        },
      ],
      ip: 0,
      op: 420,
      st: 0,
    },
  ],
};
