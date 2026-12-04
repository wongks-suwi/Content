/** 85 s @ 30 fps = 2550 frames */
export const FPS = 30;
export const SCENES = [
  {id: "title", d: 210},
  {id: "warm", d: 165},
  {id: "ex1", d: 150}, {id: "ex2", d: 150}, {id: "ex3", d: 150}, {id: "ex4", d: 150}, {id: "ex5", d: 150}, {id: "ex6", d: 150},
  {id: "cool", d: 135},
  {id: "m1", d: 135}, {id: "m2", d: 135}, {id: "m3", d: 135}, {id: "m4", d: 135}, {id: "m5", d: 135}, {id: "m6", d: 135},
  {id: "mission", d: 180},
  {id: "end", d: 150},
] as const;
export const TOTAL = SCENES.reduce((a, s) => a + s.d, 0);
export const startOf = (id: string) => {
  let f = 0;
  for (const s of SCENES) { if (s.id === id) return f; f += s.d; }
  return f;
};
