import * as T from "three";

// Rasterize the same model on devices without WebGL. Reuse the landscape
// while only the trainer and hovering crystal are moving.
export function softwareRenderer(canvas) {
  const ctx = canvas.getContext("2d");
  let pixels, depth, land, landDepth, cacheKey, staticMeshes;
  const matrix = new T.Matrix4(),
    local = new T.Matrix4(),
    color = new T.Color();
  let width, height, fog;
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
        if (
          depth[i] <= z + (rgb === -1 ? 0.000001 : 0) ||
          (rgb === -1 && depth[i] === Infinity)
        )
          continue;
        depth[i] = z;
        const j = i * 4;
        if (rgb === -1) {
          pixels.data[j] *= 0.57;
          pixels.data[j + 1] *= 0.68;
          pixels.data[j + 2] *= 0.8;
          continue;
        }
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
        if (mesh.instanceColor) mesh.getColorAt(i, color);
        else color.copy(mesh.material.color);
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
  function draw(objects, sun, ambient, foreground = false) {
    for (const { vertices, faces, base } of objects) {
      for (let i = 0; i < vertices.length; i++) {
        const point = (projected[i] ??= new T.Vector3());
        point.copy(vertices[i]).applyMatrix4(view);
        if (foreground) point.z -= 0.3;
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
        const distance = (projected[a].z + 1) * 80;
        if (distance > fog.near)
          shade.lerp(
            fog.color,
            T.MathUtils.smoothstep(distance, fog.near, fog.far),
          );
        if (base.r > 0.92 && base.g > 0.45 && base.b < 0.15) shade.copy(base);
        triangle(projected[a], projected[b], projected[c], shade.getHex());
      }
    }
  }
  function render(scene, camera) {
    fog = scene.fog;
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
        .filter((m) => m.isInstancedMesh && !m.userData.moving)
        .flatMap(collect);
      const sea = water.material.color.getHex();
      new Uint32Array(pixels.data.buffer).fill(
        0xff000000 | ((sea & 255) << 16) | (sea & 65280) | (sea >> 16),
      );
      depth.fill(Infinity);
      draw(staticMeshes, sun, sky.intensity);
      // Project the block silhouettes onto the grass plane. The depth buffer
      // keeps roofs, walls and vegetation in front of the shadows.
      const silhouette = new T.Vector3();
      const shadePoints = Array.from({ length: 8 }, () => new T.Vector3());
      for (const { vertices } of staticMeshes) {
        if (
          vertices[0].y < 0.25 ||
          Math.abs(vertices[0].x) > 15 ||
          Math.abs(vertices[0].z) > 9
        )
          continue;
        for (let i = 0; i < 8; i++) {
          const v = vertices[i];
          silhouette.copy(v).addScaledVector(light, -v.y / light.y);
          silhouette.y = 0.063;
          shadePoints[i].copy(silhouette).applyMatrix4(view);
          shadePoints[i].x = ((shadePoints[i].x + 1) * width) / 2;
          shadePoints[i].y = ((1 - shadePoints[i].y) * height) / 2;
        }
        for (const [a, b, c] of [
          [0, 2, 1],
          [2, 3, 1],
          [4, 6, 5],
          [6, 7, 5],
          [4, 5, 1],
          [5, 0, 1],
          [6, 3, 7],
          [7, 3, 2],
          [5, 7, 0],
          [7, 2, 0],
          [4, 1, 6],
          [6, 1, 3],
        ]) {
          triangle(shadePoints[a], shadePoints[b], shadePoints[c], -1);
        }
      }
      // Reflect the shoreline in narrow, offset bands.
      const rgba = pixels.data;
      for (let x = 0; x < width; x++) {
        let coast = -1000;
        for (let y = 0; y < height; y++) {
          const i = y * width + x;
          if (depth[i] !== Infinity) {
            coast = y;
            continue;
          }
          const dy = y - coast;
          const offset = Math.round(4 * Math.sin(y * 0.56 + x * 0.024));
          const source =
            4 *
            ((coast - dy) * width +
              Math.max(0, Math.min(width - 1, x + offset)));
          const reflection = coast >= dy ? Math.max(0, 0.42 - dy / 152) : 0;
          const shimmer =
            1 +
            0.07 *
              Math.sin(Math.floor(x / 19) * 0.57 + Math.floor(y / 4) * 2.57);
          for (let k = 0; k < 3; k++) {
            const index = i * 4 + k;
            rgba[index] =
              rgba[index] * shimmer * (1 - reflection) +
              (reflection ? rgba[source + k] * reflection : 0);
          }
        }
      }
      land = pixels.data.slice();
      landDepth = depth.slice();
    } else {
      pixels.data.set(land);
      depth.set(landDepth);
    }
    scene.traverse((mesh) => {
      if (
        mesh.isMesh &&
        (!mesh.isInstancedMesh || mesh.userData.moving) &&
        mesh !== water
      )
        draw(collect(mesh), sun, sky.intensity, mesh.userData.trainer);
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
