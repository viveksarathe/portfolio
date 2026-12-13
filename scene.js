import * as T from "three";

export function buildIsland(scene) {
  let seed = 325;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = (items) => items[Math.floor(random() * items.length)];
  const shapes = { box: new T.BoxGeometry() };
  const blocks = [];
  const box = (...args) => blocks.push(args);
  const wood = "#643c2a",
    tile = "#242e40",
    honey = "#ffbf50",
    stone = "#899198";
  function fir(x, y, z, s) {
    box(x, y + s, z, 0.29 * s, 2 * s, 0.29 * s, wood);
    for (let i = 0; i < 4; i++) {
      const w = (1.86 - 0.43 * i) * s;
      box(
        x,
        y + (1.03 + i * 0.52) * s,
        z,
        w,
        0.61 * s,
        w,
        ["#184942", "#19604a", "#317d4b", "#65a34d"][i],
      );
    }
  }
  function oak(x, z, s) {
    box(x, s, z, 0.4 * s, 2 * s, 0.4 * s, wood);
    const autumn = random() < 0.4;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI * 0.4;
      box(
        x + (i === 5 ? 0 : Math.cos(a) * 0.62 * s),
        (i === 5 ? 2.72 : 1.96 + random() * 0.36) * s,
        z + (i === 5 ? 0 : Math.sin(a) * 0.62 * s),
        1.27 * s,
        1.18 * s,
        1.24 * s,
        pick(
          autumn
            ? ["#ba5126", "#e47b28", "#faa931"]
            : ["#578c2d", "#78ad32", "#99bd38"],
        ),
      );
    }
  }
  // Stepped grass, stone and sand strata, including the shallows.
  for (let x = -17; x <= 17; x++)
    for (let z = -11; z <= 11; z++) {
      const distance = (x / 15.4) ** 2 + (z / 9.7) ** 2 + random() * 0.066;
      if (distance > 1.25) continue;
      if (distance > 1) {
        box(x, -1.58, z, 1, 0.22, 1, pick(["#47c3be", "#4dcbc3", "#7ed2bd"]));
        continue;
      }
      if (distance > 0.92) {
        box(x, -1.32, z, 1, 0.7, 1, "#edcb89");
        continue;
      }
      if (distance > 0.72) {
        box(x, -1.04, z, 1, 1, 1, pick(["#765342", "#695047", "#655459"]));
        box(x, -0.48, z, 1, 0.59, 1, pick(["#925f3b", "#ac7540", "#966140"]));
      }
      box(
        x,
        -0.115,
        z,
        1,
        0.23,
        1,
        pick(["#83b440", "#8eba42", "#79af37", "#92be46"]),
      );
      if (distance > 0.75 && x !== 0 && random() < 0.22)
        fir(x, 0, z, 0.57 + random() * 0.41);
      if (
        distance < 0.7 &&
        Math.abs(z - 4) > 0.8 &&
        Math.abs(z + 2) > 0.8 &&
        Math.abs(x) % 9 > 2.2 &&
        Math.abs(x) % 9 < 6.8 &&
        random() < 0.41
      ) {
        box(x, 0.12, z, 0.22, 0.24, 0.22, "#548935");
        box(
          x,
          0.29,
          z,
          0.18,
          0.17,
          0.18,
          pick(["#fff1b3", "#ef5333", "#ffbd33"]),
        );
      }
    }
  // Rocky ridges around the bay
  for (let i = 0; i < 42; i++) {
    const a = i * 2.399;
    const x = Math.round(26 * Math.cos(a)),
      z = Math.round(22 * Math.sin(a));
    const h = (z < 0 ? 3 : 1) + random() * (z < 0 ? 6 : 2);
    for (let j = 0; j < h; j++) {
      const w = Math.ceil((h - j) * 0.81) + 1;
      box(
        x,
        j - 0.95,
        z,
        w,
        1.02,
        w,
        j > 6 ? "#f3f7ef" : pick(["#566978", "#617986", "#486775"]),
      );
    }
    if (h < 6) fir(x, Math.ceil(h) - 1.45, z, 1.2);
  }
  for (let x = -8; x <= -3; x++)
    for (let z = -9; z <= -7; z++) {
      const top = Math.round(
        5 - Math.abs(x + 5) * 1.18 + random() * 1.9 + (z === -7 ? -2 : 0),
      );
      for (let y = 0; y < top; y++)
        box(
          x,
          y + 0.5,
          z,
          1,
          1,
          1,
          y > 3 ? "#edf4ee" : pick(["#53616b", "#626970", "#868984"]),
        );
    }
  for (const [x, z, s] of [
    [-12, 0, 0.95],
    [-6, 1, 1.08],
    [-3, 5.8, 0.81],
    [4, 5.8, 0.86],
    [5, -4.8, 1],
    [12, -1, 0.85],
    [6, 1, 0.94],
    [-3, -3.8, 0.73],
  ])
    oak(x, z, s);
  for (let x = -10; x <= 10; x++)
    for (const z of [-2, 4])
      box(x, 0.025, z, 1, 0.05, 1.24, pick(["#dca969", "#deb572", "#e9bd7a"]));
  for (const x of [-9, 0, 9]) box(x, 0.02, 1, 1.15, 0.061, 6, "#dbad6a");
  for (let i = 0; i < 14; i++)
    box(0, 0.08, 4.7 + i * 0.56, 2.6, 0.19, 0.54, pick(["#ae733f", "#c58c51"]));
  for (const x of [-1.1, 1.1])
    for (const z of [5, 8, 10, 12]) box(x, -0.48, z, 0.3, 2.24, 0.3, wood);
  function cottage(x, z, w, h, roof) {
    box(x, h / 2, z, w, h, 2.55, "#c58c56");
    for (const side of [-1, 1]) {
      box(x + side * (w / 2 - 0.1), h / 2, z + 0.02, 0.26, h, 2.68, wood);
      box(x + side * w * 0.29, h * 0.57, z + 1.3, 0.79, 0.76, 0.13, wood);
      box(x + side * w * 0.29, h * 0.57, z + 1.38, 0.62, 0.57, 0.05, honey);
      box(x + side * w * 0.29, h * 0.57, z + 1.42, 0.07, 0.58, 0.04, wood);
    }
    box(x, 0.68, z + 1.31, 0.77, 1.36, 0.13, wood);
    box(x + 0.23, 0.72, z + 1.39, 0.09, 0.09, 0.08, honey);
    for (let i = 0; i < 5; i++) {
      const width = (w + 0.9) * (1 - i * 0.192);
      box(x, h + i * 0.32, z, width, 0.34, 3.27, roof);
      box(x, h + i * 0.32 - 0.14, z, width + 0.06, 0.075, 3.35, wood);
    }
    box(x + w * 0.28, h + 1, z - 0.68, 0.51, 1.67, 0.55, "#635351");
    box(x + w * 0.28, h + 1.84, z - 0.68, 0.67, 0.17, 0.71, "#917e6b");
  }
  cottage(-9, -4.2, 3.44, 1.94, "#56463c");
  cottage(0, 1.84, 3.18, 2.1, "#216276");
  cottage(-9, 1.82, 3.66, 1.81, "#993e28");
  for (let j = -3; j <= 3; j++) {
    box(
      -9 + j * 0.5,
      1.66,
      3.59,
      0.5,
      0.18,
      0.93,
      j % 2 ? "#fff4cf" : "#e54c32",
    );
    box(-9 + j * 0.5, 1.5, 4, 0.5, 0.32, 0.12, j % 2 ? "#fff4cf" : "#e54c32");
    box(
      -9 + j * 0.5,
      0.53,
      3.52,
      0.47,
      0.42,
      0.41,
      pick(["#de6330", "#f0a532", "#98b339"]),
    );
  }
  // Twin stone towers and a brass clock
  cottage(0, -5.1, 4.7, 3.1, "#365064");
  box(0, 2.63, -4, 1.71, 5.26, 1.48, "#a75a3b");
  for (let i = 0; i < 4; i++)
    box(0, 5.22 + i * 0.31, -4, 2.17 - i * 0.53, 0.32, 2.17 - i * 0.53, tile);
  box(0, 4.38, -3.21, 1, 1, 0.13, "#ffe3a2");
  box(0, 4.54, -3.11, 0.08, 0.4, 0.1, wood);
  box(0.14, 4.37, -3.11, 0.33, 0.08, 0.1, wood);
  box(9, 1.22, -4.55, 3.2, 2.44, 2.64, "#566074");
  box(9, 0.91, -3.17, 1.14, 1.82, 0.14, wood);
  for (const x of [7.49, 10.51]) {
    box(x, 1.76, -4.55, 1.36, 3.52, 2.42, stone);
    for (const a of [-0.51, 0.51])
      for (const z of [-5.5, -3.6])
        box(x + a, 3.75, z, 0.46, 0.57, 0.54, stone);
    box(x, 2.04, -3.33, 0.28, 1.04, 0.1, honey);
    box(x, 3.25, -4.55, 1.59, 0.31, 2.7, tile);
  }
  for (let i = 0; i < 4; i++)
    box(7.92 + i * 0.72, 2.63, -3.25, 0.6, 0.39, 0.44, stone);
  for (let i = 0; i < 4; i++)
    box(
      9,
      0.47 + i * 0.62,
      1.74,
      3.9 - i * 0.3,
      0.62,
      3.12 - i * 0.18,
      [tile, "#35bdd5", "#f1e9dc", tile][i],
    );
  for (const x of [7.4, 10.6])
    for (const z of [0.53, 2.86]) box(x, 1.38, z, 0.32, 2.74, 0.3, "#e7ded1");
  for (const x of [-6, 6, -1.5, 1.5])
    for (const z of [4.8, -1.25]) {
      box(x, 0.72, z, 0.12, 1.44, 0.12, wood);
      box(x, 1.48, z, 0.35, 0.51, 0.35, honey);
      box(x, 1.78, z, 0.5, 0.13, 0.5, tile);
    }
  if (scene.userData.accelerated) {
    const lights = blocks.filter((block) => block[6] === honey);
    const lamps = new T.InstancedMesh(
      shapes.box,
      new T.MeshBasicMaterial({ color: honey }),
      lights.length,
    );
    lights.forEach(([x, y, z, w, h, d], i) =>
      lamps.setMatrixAt(
        i,
        new T.Matrix4()
          .makeScale(w + 0.006, h + 0.006, d + 0.006)
          .setPosition(x, y, z),
      ),
    );
    scene.add(lamps);
  }
  const mesh = new T.InstancedMesh(
    shapes.box,
    new T.MeshStandardMaterial({ roughness: 0.95 }),
    blocks.length,
  );
  blocks.forEach(([x, y, z, w, h, d, c], i) => {
    mesh.setMatrixAt(
      i,
      new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z),
    );
    mesh.setColorAt(i, new T.Color(c));
  });
  mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh);
  const ripples = new T.InstancedMesh(
    shapes.box,
    new T.MeshBasicMaterial({ color: "#abe8e2" }),
    240,
  );
  for (let i = 0; i < ripples.count; i++) {
    const angle = random() * Math.PI * 2,
      radius = 1.1 + random() * 1.68;
    ripples.setMatrixAt(
      i,
      new T.Matrix4()
        .makeScale(0.25 + random() * 1.12, 0.022, 0.045 + random() * 0.06)
        .setPosition(
          16 * radius * Math.cos(angle),
          -1.46,
          10 * radius * Math.sin(angle),
        ),
    );
  }
  ripples.userData.moving = true;
  scene.add(ripples);
  const crystal = new T.Mesh(
    new T.BoxGeometry(0.78, 0.78, 0.78),
    new T.MeshStandardMaterial({ color: 0x96fcff, emissive: 0x128ea4 }),
  );
  crystal.position.set(9, 3.34, 1.78);
  scene.add(crystal);
  const trainer = new T.Group();
  function part(x, y, z, w, h, d, color) {
    const item = new T.Mesh(shapes.box, new T.MeshStandardMaterial({ color }));
    item.position.set(x, y, z);
    item.scale.set(w, h, d);
    item.userData.trainer = true;
    // Shift depth only in the camera pass so foliage cannot hide the player.
    item.material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        "#include <project_vertex>",
        "#include <project_vertex>\n gl_Position.z -= .3 * gl_Position.w;",
      );
    };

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
  return { trainer, feet, crystal, ripples };
}
