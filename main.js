import { mission } from "./missions.js";

import { projects } from "./projects.js";

const get = (id) => document.getElementById(id);
const dialog = document.querySelector("dialog");
const content = get("content");
const places = [
  ["trekking", "Trek Cabin", -9, -4.2, 3.98],
  ["academy", "Academy", 0, -4.85, 6.7],
  ["devforge", "DevForge", 9, -4.55, 4.42],
  ["sahuji", "Papad Shop", -9, 1.8, 3.78],
  ["home", "Home Base", 0, 1.9, 4.1],
  ["orchestrator", "AI Lab", 9, 1.8, 3.95],
];
let visited = new Set();
try {
  visited = new Set(JSON.parse(localStorage.getItem("ember-visits") || "[]").filter((id) => places.some(([pinId]) => pinId === id)));
} catch {}
function progress() {
  get("progress").textContent = visited.size + " / 6 places visited";
}
progress();
function show(html) {
  content.innerHTML = html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
const actions =
  '<a href="https://github.com/viveksarathe">GitHub</a><a href="https://www.linkedin.com/in/viveksarathe/">LinkedIn</a><a href="mailto:senv9098@gmail.com">Email</a>';
function list(recruiter) {
  show(
    (recruiter
      ? "<small>FULL-STACK DEVELOPER · BENGALURU</small><h2>Vivek Sarathe</h2><p>I build web applications with React, Vue, Node.js and Flask. I study Data Science and Applications at IIT Madras, graduating in 2029.</p>" +
        actions
      : "<small>SAKURA ISLAND</small>") +
      "<h2>Selected projects</h2>" +
      Object.entries(projects)
        .map(
          ([id, p]) =>
            '<button class="row" data-open="' +
            id +
            '">' +
            p.title +
            "<small>" +
            p.stack.join(" · ") +
            "</small></button>",
        )
        .join(""),
  );
}
function openPlace(id) {
  if (places.some(([pinId]) => pinId === id)) {
    visited.add(id);
    progress();
    try {
      localStorage.setItem("ember-visits", JSON.stringify([...visited]));
    } catch {}
    get(id).classList.add("visited");
  }
  if (id === "home")
    return show(
      "<small>HOME BASE · BENGALURU</small><h2>Hi, I’m Vivek.</h2><p>I build full-stack apps and enjoy the backend details, like making sure a retry never deducts inventory twice. Outside projects I practise competitive programming.</p>" +
        actions,
    );
  if (id === "academy")
    return show(
      '<small>ACADEMY · EDUCATION</small><h2>IIT Madras</h2><p>Bachelor’s in Data Science and Applications · Expected 2029</p><p>I’ve solved 600+ coding problems, placed in the top 20 at the Algoftech team contest and volunteered at ReTrack.</p><button data-open="trekking">See my course project</button>',
    );
  const p = projects[id];
  show(
    "<small>" +
      p.meta +
      "</small><h2>" +
      p.title +
      "</h2><p>" +
      p.summary +
      "</p><p>" +
      p.detail +
      "</p><strong>" +
      p.stack.join(" · ") +
      "</strong><p>" +
      p.links
        .map(([title, url]) => '<a href="' + url + '">' + title + "</a>")
        .join("") +
      '</p><div id="mission"></div><button id="catalog">All projects</button>',
  );
  mission(id, get("mission"));
  get("catalog").onclick = () => list(false);
}
content.onclick = (e) => {
  const button = e.target.closest("[data-open]");
  if (button) openPlace(button.dataset.open);
};
get("bio").onclick = () => openPlace("home");
get("all").onclick = () => list(false);
get("resume").onclick = () => list(true);
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
const pins = places.map(([id, name]) => {
  const button = document.createElement("button");
  button.className = "panel pin" + (visited.has(id) ? " visited" : "");
  button.id = id;
  button.textContent = name;
  button.onclick = () => openPlace(id);
  get("labels").append(button);
  return button;
});
let audio;
get("sound").onclick = async () => {
  if (!audio) {
    audio = new AudioContext();
    let beat = 0;
    const chime = () => {
      if (audio.state !== "running") return;
      const tone = audio.createOscillator(),
        gain = audio.createGain(),
        t = audio.currentTime;
      tone.frequency.value = [294, 370, 440, 554, 494, 440, 370, 330][
        beat++ % 8
      ];
      gain.gain.setValueAtTime(0.032, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
      tone.connect(gain).connect(audio.destination);
      tone.start();
      tone.stop(t + 1.55);
    };
    setInterval(chime, 760);
    await audio.resume();
    chime();
  } else if (audio.state === "running") await audio.suspend();
  else await audio.resume();
  get("sound").setAttribute("aria-pressed", audio.state === "running");
};
get("full").hidden = !document.fullscreenEnabled;
get("full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();

async function launch() {
  const [T, { buildIsland }] = await Promise.all([
    import("three"),
    import("./scene.js"),
  ]);
  const canvas = get("sea");
  const gl = canvas.getContext("webgl2", { antialias: true });
  const renderer = gl
    ? new T.WebGLRenderer({ canvas, context: gl, antialias: true })
    : (await import("./software.js")).softwareRenderer(canvas);
  canvas.dataset.renderer = gl ? "webgl" : "software";
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new T.Scene();
  scene.userData.accelerated = !!gl;
  scene.fog = new T.Fog(0xffeacb, 64, 77);
  const camera = new T.OrthographicCamera(-20, 20, 12, -12, 0.1, 160);
  const sky = new T.HemisphereLight(0xfff8ef, 0x95a6c7, 1.85);
  const sun = new T.DirectionalLight(0xffd299, 2.15);
  sun.position.set(-14, 24, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -23,
    right: 23,
    top: 22,
    bottom: -22,
    near: 0.1,
    far: 72,
  });
  sun.shadow.normalBias = 0.027;
  scene.add(sky, sun);
  const water = new T.Mesh(
    new T.PlaneGeometry(300, 300),
    new T.MeshBasicMaterial({ color: 0x258ba9 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = -1.5;
  const clock = { value: 0 };
  water.material.onBeforeCompile = (shader) => {
    shader.uniforms.tide = clock;
    shader.vertexShader =
      "varying vec2 waterPoint;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nwaterPoint=position.xy;",
      );
    shader.fragmentShader =
      "varying vec2 waterPoint; uniform float tide;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
      #include <color_fragment>
      vec2 cell=floor(waterPoint*vec2(2.,6.));
      float ripple=sin(cell.y*.41+tide+sin(cell.x*.43+tide*.7));
      float shine=pow(max(0.,ripple),12.)*max(0.,sin(cell.y*5.+cell.x*.8));
      diffuseColor.rgb*=.91+.12*ripple+.34*shine;
    `,
      );
  };
  scene.add(water);
  const { trainer, crystal, feet, ripples } = buildIsland(scene);
  const times = [
    ["☀ Day", 0x258ba9, 0xffd299, 1.85, 2.15],
    ["◒ Dusk", 0x788ebd, 0xff9853, 1.25, 2.7],
    ["☾ Night", 0x193b61, 0x95bcff, 0.48, 1.1],
    ["◐ Dawn", 0x77c4c8, 0xffdbc2, 1.5, 1.85],
  ];
  let time = 0;
  get("time").onclick = () => {
    const [label, seaColor, sunColor, ambient, direct] =
      times[++time % times.length];
    get("time").textContent = label;
    water.material.color.set(seaColor);
    sun.color.set(sunColor);
    scene.fog.color.set(time % 4 === 2 ? 0x39486a : 0xffeacb);
    sky.intensity = ambient;
    sun.intensity = direct;
    sun.position.x = time % 4 === 1 ? 22 : -14;
    renderer.shadowMap.needsUpdate = true;
  };
  let angle = -0.27,
    zoom = 1,
    adventure = false,
    drag,
    nearby;
  const target = new T.Vector3(),
    position = new T.Vector3();
  function resize() {
    const ratio = canvas.clientWidth / canvas.clientHeight;
    const height = Math.max(23, 38 / ratio);
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.right = (height * ratio) / 2;
    camera.left = -camera.right;
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);
  const keys = new Set();
  function mode(walking) {
    adventure = walking;
    keys.clear();
    get("walk").setAttribute("aria-pressed", walking);
    get("world").setAttribute("aria-pressed", !walking);
    get("pad").hidden = !walking;
    document.querySelector(".island").hidden = walking;
    zoom = 1;
    angle = walking ? 0 : -0.27;
    canvas.focus({ preventScroll: true });
  }
  get("world").onclick = () => mode(false);
  get("walk").onclick = () => mode(true);
  get("reset").onclick = () => mode(adventure);
  function scale(factor) {
    zoom = T.MathUtils.clamp(zoom * factor, 0.75, 2.3);
  }
  get("plus").onclick = () => scale(1.2);
  get("minus").onclick = () => scale(1 / 1.2);
  canvas.onwheel = (e) => {
    e.preventDefault();
    scale(Math.exp(-e.deltaY * 0.001));
  };
  let origin;
  canvas.onpointerup = (e) => {
    if (!origin || Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > 6)
      return;
    for (const [id, name, x, z, y] of places) {
      const point = new T.Vector3(x, y * 0.43, z).project(camera);
      const dx = e.clientX - ((point.x + 1) * canvas.clientWidth) / 2;
      const dy = e.clientY - ((1 - point.y) * canvas.clientHeight) / 2;
      const unit = (canvas.clientHeight * camera.zoom) / (2 * camera.top);
      if (Math.abs(dx) < unit * 1.9 && Math.abs(dy) < unit * 1.65) {
        openPlace(id);
        return;
      }
    }
  };
  canvas.onpointerdown = (e) => {
    origin = { x: e.clientX, y: e.clientY };
    drag = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (drag === undefined) return;
    angle -= (e.clientX - drag) * 0.007;
    drag = e.clientX;
  };
  canvas.onlostpointercapture = () => (drag = undefined);
  const keyName = (e) =>
    ({ ArrowLeft: "a", ArrowRight: "d", ArrowUp: "w", ArrowDown: "s" })[
      e.key
    ] || e.key.toLowerCase();
  window.onkeydown = (e) => {
    if (!adventure || dialog.open || e.ctrlKey || e.metaKey || e.altKey) return;
    const key = keyName(e);
    if (["w", "a", "s", "d"].includes(key)) {
      keys.add(key);
      e.preventDefault();
    }
    if (key === "enter" && nearby && e.target === canvas) {
      e.preventDefault();
      openPlace(nearby);
    }
  };
  window.onkeyup = (e) => keys.delete(keyName(e));
  window.onblur = () => keys.clear();
  for (const button of document.querySelectorAll("[data-key]")) {
    button.onpointerdown = (e) => {
      button.setPointerCapture(e.pointerId);
      keys.add(button.dataset.key);
      move(0.08);
    };
    button.onpointerup = button.onpointercancel = button.onlostpointercapture = () => keys.delete(button.dataset.key);
    button.onclick = (e) => {
      if (e.detail === 0) move(0.12, button.dataset.key);
    };
  }
  function move(dt, tap) {
    const pressed = (k) => Number(tap === k || keys.has(k));
    const x = pressed("d") - pressed("a"),
      z = pressed("s") - pressed("w");
    if (!x && !z) return false;
    const heading = Math.atan2(x, z) + angle;
    const p = trainer.position;
    function clear(x, z) {
      return (
        ((x / 14.3) ** 2 + (z / 8.6) ** 2 < 1 ||
          (Math.abs(x) < 0.9 && z > 4 && z < 12)) &&
        z > -5.7 &&
        !places.some(
          ([, , a, b]) => Math.abs(x - a) < 2 && Math.abs(z - b) < 1.6,
        )
      );
    }
    const nx = p.x + Math.sin(heading) * dt * 5,
      nz = p.z + Math.cos(heading) * dt * 5;
    if (clear(nx, p.z)) p.x = nx;
    if (clear(p.x, nz)) p.z = nz;
    trainer.rotation.y = heading;
    renderer.shadowMap.needsUpdate = true;
    return true;
  }
  let last = 0;
  renderer.shadowMap.needsUpdate = true;
  const guideText = get("guide-text");
  const inspect = get("inspect");
  inspect.onclick = () => {
    if (adventure && nearby) openPlace(nearby);
  };
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.18);
    last = now;
    if (dialog.open) return;
    const walking = adventure && move(dt);
    feet[0].position.z = walking ? Math.sin(now * 0.016) * 0.16 : 0;
    feet[1].position.z = -feet[0].position.z;
    clock.value = now * 0.001;
    ripples.position.x = Math.sin(now * 0.00085) * 0.51;
    ripples.position.z = Math.cos(now * 0.00062) * 0.23;
    crystal.rotation.z = 0.68;
    crystal.rotation.y = now * 0.001;
    crystal.position.y = 3.29 + 0.17 * Math.sin(now * 0.003);
    const blend = 1 - Math.exp(-dt * 7);
    target.lerp(adventure ? trainer.position : position.set(0, 0.5, 0), blend);
    camera.zoom +=
      ((adventure
        ? Math.max(2.05, (1.65 * canvas.clientHeight) / canvas.clientWidth)
        : 1) *
        zoom -
        camera.zoom) *
      blend;
    camera.updateProjectionMatrix();
    camera.position
      .set(45 * Math.sin(angle), adventure ? 32 : 40, 45 * Math.cos(angle))
      .add(target);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    nearby = null;
    places.forEach(([id, name, x, z, y], i) => {
      const distance = Math.hypot(
        x - trainer.position.x,
        z - trainer.position.z,
      );
      if (distance < 3.8) nearby = id;
      const point = position.set(x, y, z).project(camera);
      const pin = pins[i];
      pin.hidden = adventure && distance > 6.4;
      pin.style.left =
        "clamp(44px," + (point.x + 1) * 50 + "%,calc(100% - 44px))";
      if (Math.abs(point.x) > 1.04) pin.hidden = true;
      pin.style.top = (1 - point.y) * 50 + "%";
    });
    const canInspect = adventure && Boolean(nearby);
    const message = canInspect ? get(nearby).textContent
      : adventure ? "Move with WASD or the D-pad"
        : "Drag to rotate · Select a landmark";
    inspect.hidden = !canInspect;
    if (guideText.textContent !== message) guideText.textContent = message;
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(frame);
}
launch().catch((error) => {
  console.error(error);
  get("labels").hidden = true;
  document.querySelector(".tools").hidden = true;
  get("walk").hidden = get("world").hidden = get("time").hidden = true;
  get("guide-text").textContent = "3D unavailable on this device";
  list(true);
});
