import * as T from "three";

// Rasterize the same model on devices without WebGL. Reuse the landscape
// while only the trainer and hovering crystal are moving.
export function softwareRenderer(canvas) {
  const ctx = canvas.getContext("2d");
  let pixels, depth, land, landDepth, cacheKey, staticMeshes;
  const matrix = new T.Matrix4(),
    local = new T.Matrix4(),
    color = new T.Color();
  let width, height;
  function setSize(w, h) {
    const scale = Math.min(1.35, 1450 / w, 1080 / h);
    width = canvas.width = Math.round(w * scale);
    height = canvas.height = Math.round(h * scale);
    pixels = ctx.createImageData(width, height);
    depth = new Float32Array(width * height);
    cacheKey = null;
  }
  function triangle(a, b, c, rgb) {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      ex = c.x - a.x,
      ey = c.y - a.y;
    const area = dx * ey - dy * ex;
    if (area >= 0) return;
    const x0 = Math.max(0, Math.ceil(Math.min(a.x, b.x, c.x)));
    const x1 = Math.min(width - 1, Math.max(a.x, b.x, c.x));
    const y0 = Math.max(0, Math.ceil(Math.min(a.y, b.y, c.y)));
    const y1 = Math.min(height - 1, Math.max(a.y, b.y, c.y));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = ((x - a.x) * ey - (y - a.y) * ex) / area;
        const v = (dx * (y - a.y) - dy * (x - a.x)) / area;
        if (u < 0 || v < 0 || u + v > 1) continue;
        const z = a.z + (b.z - a.z) * u + (c.z - a.z) * v;
        const i = y * width + x;
        if (depth[i] <= z) continue;
        depth[i] = z;
        const j = i * 4;
        pixels.data[j] = rgb >> 16;
        pixels.data[j + 1] = (rgb >> 8) & 255;
        pixels.data[j + 2] = rgb & 255;
        pixels.data[j + 3] = 255;
      }
    }
  }
  function collect(mesh) {
    const result = [];
    const { index, attributes } = mesh.geometry;
    for (let i = 0; i < (mesh.count || 1); i++) {
      if (mesh.isInstancedMesh) {
        mesh.getMatrixAt(i, local);
        matrix.multiplyMatrices(mesh.matrixWorld, local);
        mesh.getColorAt(i, color);
      } else {
        matrix.copy(mesh.matrixWorld);
        color.copy(mesh.material.color);
      }
      const vertices = [];
      for (let k = 0; k < attributes.position.count; k++) {
        vertices.push(
          new T.Vector3()
            .fromBufferAttribute(attributes.position, k)
            .applyMatrix4(matrix),
        );
      }
      const faces = [];
      for (let k = 0; k < (index?.count ?? vertices.length); k += 3) {
        const a = index ? index.getX(k) : k,
          b = index ? index.getX(k + 1) : k + 1,
          c = index ? index.getX(k + 2) : k + 2;
        const normal = vertices[b]
          .clone()
          .sub(vertices[a])
          .cross(vertices[c].clone().sub(vertices[a]))
          .normalize();
        faces.push({ a, b, c, normal });
      }
      result.push({ vertices, faces, base: color.clone() });
    }
    return result;
  }
  const projected = [],
    view = new T.Matrix4(),
    shade = new T.Color(),
    light = new T.Vector3();
  function draw(objects, sun, ambient) {
    for (const { vertices, faces, base } of objects) {
      for (let i = 0; i < vertices.length; i++) {
        const point = (projected[i] ??= new T.Vector3());
        point.copy(vertices[i]).applyMatrix4(view);
        point.x = ((point.x + 1) * width) / 2;
        point.y = ((1 - point.y) * height) / 2;
      }
      for (const { a, b, c, normal } of faces) {
        const intensity = Math.max(0, normal.dot(light)) * sun.intensity * 0.32;
        shade
          .copy(sun.color)
          .multiplyScalar(intensity)
          .addScalar(ambient * (0.26 + 0.06 * normal.y))
          .multiply(base);
        triangle(projected[a], projected[b], projected[c], shade.getHex());
      }
    }
  }
  function render(scene, camera) {
    scene.updateMatrixWorld();
    const [sky, sun, water] = scene.children;
    light.copy(sun.position).normalize();
    view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const key =
      view.elements.map((n) => n.toFixed(4)).join() +
      water.material.color.getHex();
    if (key !== cacheKey) {
      cacheKey = key;
      staticMeshes ??= scene.children
        .filter((m) => m.isInstancedMesh)
        .flatMap(collect);
      const sea = water.material.color.getHex();
      new Uint32Array(pixels.data.buffer).fill(
        0xff000000 | ((sea & 255) << 16) | (sea & 65280) | (sea >> 16),
      );
      depth.fill(Infinity);
      draw(staticMeshes, sun, sky.intensity);
      land = pixels.data.slice();
      landDepth = depth.slice();
    } else {
      pixels.data.set(land);
      depth.set(landDepth);
    }
    scene.traverse((mesh) => {
      if (mesh.isMesh && !mesh.isInstancedMesh && mesh !== water)
        draw(collect(mesh), sun, sky.intensity);
    });
    ctx.putImageData(pixels, 0, 0);
  }
  return {
    shadowMap: {},
    setPixelRatio() {},
    setSize,
    render,
    setAnimationLoop(frame) {
      let previous = -100;
      function tick(now) {
        if (now - previous > 40) {
          previous = now;
          frame(now);
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    },
  };
}
