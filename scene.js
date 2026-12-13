import * as T from "three";

export function buildIsland(scene) {
  let seed = 83;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = (list) => list[Math.floor(random() * list.length)];
  const shapes = {
    box: new T.BoxGeometry(),
    rock: new T.DodecahedronGeometry(1),
    cone: new T.ConeGeometry(1, 1, 7),
    round: new T.CylinderGeometry(1, 1, 1, 12),
    slope: new T.CylinderGeometry(0.53, 1, 1, 4).rotateY(Math.PI / 4),
    shore: new T.CylinderGeometry(0.96, 1, 1, 36),
  };
  const groups = {};
  function add(type, x, y, z, w, h, d, color, rx = 0, ry = 0, rz = 0) {
    const model = new T.Object3D();
    model.position.set(x, y, z);
    model.rotation.set(rx, ry, rz);
    model.scale.set(w, h, d);
    model.updateMatrix();
    (groups[type] ??= []).push([model.matrix, color]);
  }
  const box = (...args) => add("box", ...args);
  const rock = (x, y, z, r, c) =>
    add("rock", x, y, z, r, r * 0.87, r, c, 0, random() * 6);
  function shadow(x, z, r) {
    add(
      "round",
      x + r * 0.16,
      0.022,
      z - r * 0.08,
      r,
      0.012,
      r * 0.71,
      "#639748",
    );
  }
  const pine = (x, z, s, y = 0) => {
    if (y === 0) shadow(x, z, s * 0.71);
    box(x, y + s * 0.44, z, 0.16 * s, s, 0.16 * s, "#724531");
    for (let j = 0; j < 3; j++)
      add(
        "cone",
        x,
        y + s * (0.8 + j * 0.47),
        z,
        s * (0.69 - 0.12 * j),
        s * 1.24,
        s * (0.69 - 0.12 * j),
        ["#196447", "#288658", "#51a856"][j],
      );
  };
  function sakura(x, z, s) {
    shadow(x, z, 1.21 * s);
    box(x, s * 0.95, z, 0.23 * s, 1.9 * s, 0.23 * s, "#693530");
    for (let i = -1; i <= 1; i++) {
      box(
        x + i * 0.35 * s,
        s * 1.42,
        z,
        0.17 * s,
        s,
        0.16 * s,
        "#743936",
        0,
        0,
        -i * 0.76,
      );
      rock(
        x + i * 0.71 * s,
        s * (2.1 - 0.23 * Math.abs(i)),
        z,
        0.88 * s,
        pick(["#ff98ae", "#ff9eb8", "#f57699"]),
      );
      rock(
        x + i * 0.62 * s,
        s * (2.62 - 0.27 * Math.abs(i)),
        z + 0.03,
        0.67 * s,
        "#ffbfd0",
      );
    }
    rock(x, s * 2, z + 0.47 * s, 0.68 * s, "#ffa7c0");
  }
  const wood = "#783831",
    tile = "#253850",
    cream = "#ffebcb",
    red = "#d6442f";
  function house(x, z, size, levels, roof) {
    shadow(x, z, size * 0.81);
    for (let i = 0; i < levels; i++) {
      const w = size * (1 - i * 0.16),
        y = i * 1.44;
      box(x, y + 0.69, z, w, 1.36, w * 0.74, cream);
      for (let j = -2; j <= 2; j++) {
        box(x + j * w * 0.23, y + 0.62, z + w * 0.375, 0.1, 1.24, 0.11, wood);
        if (Math.abs(j) === 1)
          box(
            x + j * w * 0.24,
            y + 0.66,
            z + w * 0.38,
            w * 0.19,
            0.59,
            0.14,
            "#426375",
          );
      }
      box(x, y + 0.52, z + w * 0.38, w * 0.16, 1.04, 0.16, wood);
      box(x, y + 1.27, z, w * 1.31, 0.17, w * 1.04, roof);
      add("slope", x, y + 1.65, z, w * 0.92, 0.71, w * 0.73, roof);
      box(x, y + 2, z, w * 0.69, 0.14, w * 0.52, roof);
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          box(
            x + a * w * 0.62,
            y + 1.39,
            z + b * w * 0.48,
            0.37,
            0.15,
            0.24,
            roof,
            0,
            0,
            a * 0.43,
          );
          box(
            x + a * w * 0.43,
            y + 0.96,
            z + b * w * 0.39,
            0.19,
            0.34,
            0.19,
            "#ff9f40",
          );
        }
    }
    box(x, 1.44 * levels + 0.88, z, 0.13, 0.8, 0.13, "#ffb537");
  }
  function gate(x, z, s) {
    for (const side of [-1, 1]) {
      box(x + side * s, s * 1.15, z, 0.22 * s, 2.3 * s, 0.24 * s, red);
      box(x + side * s, 0.21 * s, z, 0.33 * s, 0.42 * s, 0.34 * s, tile);
    }
    box(x, 1.81 * s, z, 2.76 * s, 0.17 * s, 0.16 * s, red);
    box(x, 2.26 * s, z, 3.1 * s, 0.25 * s, 0.29 * s, red);
    box(x, 2.45 * s, z, 3.36 * s, 0.16 * s, 0.38 * s, tile);
    box(x, 2.03 * s, z, 0.32 * s, 0.4 * s, 0.23 * s, "#f8c25e");
  }
  // Layered shoreline and shallow lagoon
  for (const [y, r, depth, height, color] of [
    [-1.44, 16.9, 10.9, 0.14, "#79e3da"],
    [-1.3, 16.15, 10.22, 0.17, "#e0f8e8"],
    [-1.15, 15.95, 10, 0.33, "#f2d493"],
    [-0.68, 15.61, 9.61, 0.79, "#99765a"],
    [-0.2, 15.44, 9.4, 0.42, "#82bf58"],
  ]) {
    add("shore", 0, y, 0, r, height, depth, color);
  }
  for (let i = 0; i < 150; i++) {
    const a = i * 2.4,
      x = 15.25 * Math.cos(a),
      z = 9.37 * Math.sin(a);
    rock(
      x,
      -0.76,
      z,
      0.28 + random() * 0.55,
      pick(["#90725e", "#ad9177", "#6d6860"]),
    );
    if (i % 3 === 0)
      rock(x * 0.976, -0.07, z * 0.976, 0.28 + random() * 0.36, "#679c43");
  }
  for (let i = 0; i < 950; i++) {
    const x = random() * 90 - 45,
      z = random() * 72 - 36;
    if ((x / 16) ** 2 + (z / 10) ** 2 > 1)
      box(
        x,
        -1.46,
        z,
        0.25 + random() * 1.4,
        0.025,
        0.04 + random() * 0.08,
        pick(["#83dfdb", "#4fcad4", "#a6e9df"]),
      );
  }
  // A loop with paths to every doorway
  const road = "#edc489";
  for (const z of [-2, 4]) box(0, 0.033, z, 21, 0.05, 1.19, road);
  for (const x of [-9, 0, 9]) box(x, 0.043, 1, 1.14, 0.055, 7.1, road);
  box(0, 0.05, 6.4, 1.9, 0.05, 4.8, road);
  for (let i = 0; i < 65; i++)
    box(
      random() * 20 - 10,
      0.079,
      pick([-2, 4]) + random() - 0.5,
      0.18,
      0.024,
      0.1,
      "#d9ad76",
    );
  for (let i = 0; i < 15; i++) {
    const x = -5.4 + random() * 4,
      z = -6.1 + random() * 1.6,
      h = 2.1 + random() * 3.8;
    add("cone", x, h * 0.42, z, 2, h, 1.85, "#627d76");
    add("cone", x, h * 0.78, z, 0.62, h * 0.31, 0.58, "#fcf5e1");
  }
  house(-9, -4.18, 2.7, 1, "#a55532");
  house(0, -4.85, 3.75, 3, tile);
  house(-9, 1.84, 3.47, 1, "#bc3e32");
  for (let j = -3; j <= 3; j++)
    box(-9 + j * 0.42, 1.15, 3.32, 0.42, 0.1, 0.64, j % 2 ? cream : red, 0.22);
  house(0, 1.89, 2.55, 1, "#33596a");
  gate(0, 6.86, 1.12);
  shadow(9, 1.78, 2.6);
  shadow(9, -4.55, 2.84);
  // Floating power crystal over the lab
  add("round", 9, 0.64, 1.78, 1.89, 1.28, 1.89, "#eae1cd");
  add("round", 9, 0.78, 1.78, 1.94, 0.66, 1.94, "#228ba1");
  add("round", 9, 1.36, 1.78, 2, 0.23, 2, cream);
  rock(9, 1.52, 1.78, 1.4, "#53cbeb");
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    box(
      9 + 1.76 * Math.cos(a),
      0.9,
      1.78 + 1.76 * Math.sin(a),
      0.22,
      1.8,
      0.23,
      tile,
    );
  }
  for (const x of [7.8, 10.2])
    for (const z of [-5.4, -3.8]) {
      box(x, 1.2, z, 1.16, 2.4, 1.21, "#758598");
      add("cone", x, 2.88, z, 1.13, 1.18, 1.1, tile);
      box(x, 1.81, z + 0.61, 0.2, 0.55, 0.05, "#ffc85a");
    }
  box(9, 1, -4.55, 2.6, 2, 1.87, "#596879");
  box(9, 0.76, -3.58, 0.8, 1.5, 0.15, wood);
  for (const [x, z] of [
    [-12, 0],
    [-6, 1],
    [-3, 5.6],
    [3, 5.75],
    [5.3, -4.2],
    [12, -0.55],
    [-5.8, -3.4],
    [5.9, 1.9],
    [-1.9, -2.9],
  ])
    sakura(x, z, 0.9 + random() * 0.32);
  for (let i = 0; i < 260; i++) {
    const x = random() * 30 - 15,
      z = random() * 18 - 9;
    if ((x / 14.75) ** 2 + (z / 8.9) ** 2 > 0.99) continue;
    if (z < -6.3 || Math.abs(x) > 11.8 || (z > 5.4 && Math.abs(x) > 4.3))
      pine(x, z, 0.53 + random() * 0.76);
    else if (Math.abs(x) > 2 && Math.abs(x) < 7 && z > -0.9 && z < 3) {
      rock(
        x,
        0.13,
        z,
        0.16 + random() * 0.26,
        pick(["#388947", "#72b44e", "#a7d75d"]),
      );
      if (i % 3 === 0) rock(x, 0.36, z, 0.14, "#ffdb65");
    }
  }
  for (const [x, z] of [
    [-6, 4.68],
    [6, 4.68],
    [-1.3, 5],
    [1.3, 5],
    [-6, -1.35],
    [6, -1.35],
  ]) {
    box(x, 0.59, z, 0.12, 1.18, 0.12, wood);
    box(x, 1.24, z, 0.36, 0.49, 0.36, "#ffbd51");
    box(x, 1.53, z, 0.54, 0.1, 0.54, tile);
  }
  for (const [x, z, s] of [
    [-17, -7, 1.6],
    [17, -9, 2],
    [20, 5, 1.4],
    [-19, 6, 1.7],
    [-10, 13, 1.3],
    [12, 15, 2],
    [4, -16, 1.5],
  ]) {
    rock(x, -1.65, z, s, "#91806b");
    add("round", x, -1.65 + s * 0.59, z, s * 0.8, 0.31, s * 0.8, "#8bc559");
    pine(x, z, s * 0.69, -1.49 + s * 0.59);
  }
  for (const [name, items] of Object.entries(groups)) {
    const mesh = new T.InstancedMesh(
      shapes[name],
      new T.MeshStandardMaterial({ flatShading: true, roughness: 1 }),
      items.length,
    );
    items.forEach(([matrix, color], i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, new T.Color(color));
    });
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }
  const crystal = new T.Mesh(
    new T.OctahedronGeometry(0.49),
    new T.MeshStandardMaterial({ color: 0x96fcff, emissive: 0x128ea4 }),
  );
  crystal.position.set(9, 3.34, 1.78);
  scene.add(crystal);
  const trainer = new T.Group();
  function part(x, y, z, w, h, d, color) {
    const item = new T.Mesh(shapes.box, new T.MeshStandardMaterial({ color }));
    item.position.set(x, y, z);
    item.scale.set(w, h, d);
    item.castShadow = true;
    trainer.add(item);
    return item;
  }
  part(0, 0.69, 0, 0.58, 0.64, 0.38, "#184776");
  part(0, 1.18, 0, 0.57, 0.51, 0.52, "#ffc982");
  part(0, 1.46, 0, 0.73, 0.21, 0.69, "#ea4031");
  part(0, 1.41, 0.36, 0.74, 0.09, 0.22, "#ee5231");
  part(0, 0.76, -0.25, 0.46, 0.49, 0.22, "#ef963c");
  const feet = [-1, 1].map((side) => {
    part(0.14 * side, 1.17, 0.27, 0.064, 0.1, 0.04, "#242435");
    return part(0.16 * side, 0.28, 0, 0.23, 0.4, 0.3, tile);
  });
  trainer.position.set(2, 0, 4);
  scene.add(trainer);
  return { trainer, feet, crystal };
}
