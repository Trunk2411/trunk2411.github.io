// Logo cáo pixel 3D ở trang chủ: WebGL thuần, không thư viện.
// Cáo là ba khối acrylic cam mờ xếp sát nhau cộng các miếng mắt, mõm, tai. Kính khúc xạ nền của flow.js.
// Các lớp hé nhẹ, rê chuột vào thì hé thêm.
(function start() {
  const canvas = document.querySelector(".fox canvas");
  const hit = document.querySelector(".fox-hit");
  const gap = document.querySelector(".hero .gap");
  const gl = canvas?.getContext("webgl", { alpha: true, antialias: true });
  if (!gl) return;

  /* ---------- Logo ---------- */
  // Mỗi ký tự rộng nửa ô, cao một ô. O = cam, W = trắng, K = đen, . = trống.
  const LOGO = [
    ".OO....OO.",
    "OWWO..OWWO",
    "OOOOOOOOOO",
    "OOKKOOKKOO",
    "OOWWKKWWOO",
    "..OOWWOO..",
    "....OO....",
  ];
  const CELL = 2 / LOGO.length; // cả logo cao 2 đơn vị, tâm ở gốc tọa độ
  const GLASS = 0, BLACK = 1, WHITE = 2;

  /* ---------- Các lớp ---------- */
  // x y z | nx ny nz | vị trí trên mặt (2) | cỡ mặt (2) | cạnh nào là mép thật (4: trái, phải, dưới, trên)
  const STRIDE = 14;
  const data = [];
  const layers = []; // { kind, z, shift, first, count }

  /** Đúc các ô có ký tự trong `chars` thành một tấm liền, không có vách ngăn bên trong. */
  function slab(chars, z0, z1, kind, shift, side = 0) {
    const on = (r, c) => chars.includes(LOGO[r]?.[c] ?? "-");
    const first = data.length / STRIDE;
    const W = CELL / 2, H = CELL, D = z1 - z0;
    const quad = (origin, u, v, normal, size, edges) => {
      for (const [a, b] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) {
        data.push(...origin.map((o, k) => o + u[k] * a + v[k] * b), ...normal, a * size[0], b * size[1], ...size, ...edges.map(Number));
      }
    };
    LOGO.forEach((row, r) => [...row].forEach((_, c) => {
      if (!on(r, c)) return;
      const x = (c - row.length / 2) * W, y = 1 - (r + 1) * H;
      const [left, right, down, up] = [!on(r, c - 1), !on(r, c + 1), !on(r + 1, c), !on(r - 1, c)];
      for (const [z, n] of [[z0, -1], [z1, 1]]) quad([x, y, z], [W, 0, 0], [0, H, 0], [0, 0, n], [W, H], [left, right, down, up]);
      // Vách bên: hai đầu là mép thật khi hình gấp khúc ở đó.
      for (const [open, side, dc] of [[left, 0, -1], [right, W, 1]]) {
        if (!open) continue;
        const end = (dr) => !on(r + dr, c) || on(r + dr, c + dc);
        quad([x + side, y, z0], [0, H, 0], [0, 0, D], [dc, 0, 0], [H, D], [end(1), end(-1), true, true]);
      }
      for (const [open, side, dr, n] of [[down, 0, 1, -1], [up, H, -1, 1]]) {
        if (!open) continue;
        const end = (dc) => !on(r, c + dc) || on(r + dr, c + dc);
        quad([x, y + side, z0], [W, 0, 0], [0, 0, D], [0, n, 0], [W, D], [end(-1), end(1), true, true]);
      }
    }));
    layers.push({ kind, shift, side, z: (z0 + z1) / 2, first, count: data.length / STRIDE - first });
  }

  const C = CELL;
  slab("OWK", -0.3 * C, 0.3 * C, GLASS, 0);
  for (const side of [-1, 1]) {
    // [ký tự, mặt trong, mặt ngoài, chất liệu, quãng tách ra]: hai phía đối xứng nên mặt nào cũng là mặt cáo
    for (const [chars, a, b, kind, shift] of [
      ["OWK", 0.33, 0.74, GLASS, 0.085],
      ["W", 0.75, 0.92, WHITE, 0.13],
      ["K", 0.75, 0.92, BLACK, 0.13],
    ]) slab(chars, Math.min(side * a, side * b) * C, Math.max(side * a, side * b) * C, kind, side * shift, kind === GLASS ? 0 : side);
  }

  /* ---------- Vật liệu ---------- */
  const vertex = `
    attribute vec3 position, normal; attribute vec2 at, size; attribute vec4 edges;
    uniform mat3 spin; uniform vec2 scale, center; uniform float shift;
    varying vec3 n, v, o, tu, tv; varying vec2 a, s; varying vec4 e;
    void main() {
      o = position; a = at; s = size; e = edges;
      vec3 p = spin * (position + vec3(0.0, 0.0, shift));
      float w = 1.0 - p.z / 5.0;
      n = spin * normal; v = vec3(-p.xy, 5.0 - p.z);
      // Hai trục của mặt, để biết mép vát nghiêng về phía nào
      tu = spin * (abs(normal.x) > 0.5 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0));
      tv = spin * (abs(normal.z) > 0.5 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0));
      // Độ sâu dạng A + B/w để nội suy đúng phối cảnh (w nằm trong khoảng 0.7 đến 1.3).
      gl_Position = vec4(p.xy * scale + center * w, 3.333 * w - 3.033, w);
    }`;
  const fragment = `
    precision highp float;
    varying vec3 n, v, o, tu, tv; varying vec2 a, s; varying vec4 e;
    uniform float kind, time, shift, fade, front, day; uniform vec2 canvas; uniform sampler2D back;

    // Nền nhìn qua kính: mỗi màu lệch một chút như tán sắc thật
    vec3 refracted(vec2 off) {
      vec2 uv = gl_FragCoord.xy / canvas;
      return vec3(texture2D(back, uv + off * 0.90).r, texture2D(back, uv + off).g, texture2D(back, uv + off * 1.12).b);
    }

    void main() {
      vec3 N = normalize(n), V = normalize(v);
      if (dot(N, V) <= 0.0) discard; // chỉ vẽ mặt hướng về người xem

      // Mép vát: càng sát mép thật, mặt kính càng nghiêng ra ngoài
      vec4 d4 = vec4(a.x, s.x - a.x, a.y, s.y - a.y) + (1.0 - e) * 9.0;
      vec4 bend = 1.0 - smoothstep(0.0, 0.032, d4);
      float d = min(min(d4.x, d4.y), min(d4.z, d4.w));
      vec3 B = normalize(N + 1.1 * (tu * (bend.y - bend.x) + tv * (bend.w - bend.z)));
      float bevel = 1.0 - smoothstep(0.026, 0.034, d);
      float crisp = 1.0 - smoothstep(0.003, 0.008, d);

      vec3 F = B;
      float fresnel = pow(1.0 - clamp(dot(F, V), 0.0, 1.0), 3.0);
      vec3 R = reflect(-V, F);
      float key = pow(max(dot(R, normalize(vec3(-0.55, 0.75, 0.55))), 0.0), 14.0);
      float spark = pow(max(dot(R, normalize(vec3(0.65, 0.45, 0.60))), 0.0), 60.0);
      // Vệt sáng chéo quét chậm qua mặt kính
      float sweep = o.x * 0.8 + o.y * 0.55 + shift * 0.6 - 2.2 * sin(time * 0.35);
      float streak = smoothstep(0.16, 0.0, abs(sweep)) * 0.6 + smoothstep(0.05, 0.0, abs(sweep - 0.27)) * 0.4;

      float cloud = 0.5 + 0.5 * sin(o.x * 1.7 + o.y * 1.4 + shift + time * 0.3);
      vec3 light; float alpha;
      if (kind < 0.5) {
        // Thân acrylic mờ: màu riêng là chính, nền khúc xạ chỉ loang nhẹ bên trong
        float lit = (0.30 + 0.56 * max(N.z, 0.0) + 0.40 * max(N.y, 0.0)) * (0.92 + 0.16 * o.y);
        light = mix(vec3(0.86, 0.20, 0.045), vec3(1.0, 0.50, 0.20), smoothstep(0.1, 0.9, cloud)) * lit * (front > 0.5 ? 0.56 : 0.50);
        // Nền sáng (day) thì bớt phần khúc xạ và đục hơn, nếu không cáo cháy thành vàng
        light += refracted(F.xy * 0.42 + o.xy * 0.05) * mix(vec3(0.62, 0.46, 0.36), vec3(0.26, 0.10, 0.02), day);
        light += vec3(1.0, 0.62, 0.38) * bevel * (0.05 + 0.24 * max(F.y, 0.0));
        light += vec3(1.0, 0.86, 0.74) * (key * 0.24 + fresnel * 0.16 + streak * 0.09);
        light += vec3(1.0, 0.95, 0.90) * spark * 0.5;
        light += vec3(1.0, 0.66, 0.42) * crisp * 0.24;
        alpha = (front > 0.5 ? 0.52 : 0.46) + 0.25 * fresnel + 0.12 * bevel + 0.16 * day;
      } else if (kind < 1.5) {
        light = vec3(0.010, 0.006, 0.006) + refracted(R.xy * 0.4) * 0.05;
        light += vec3(1.0, 0.80, 0.68) * (key * 0.22 + fresnel * 0.25 + bevel * (0.05 + 0.18 * max(F.y, 0.0)) + crisp * 0.16);
        alpha = 0.98;
      } else {
        // Kính mờ trắng: giữ sáng để nhận ra tai và mõm
        light = vec3(1.0, 0.93, 0.86) * (0.60 + 0.14 * cloud) + refracted(F.xy * 0.3) * 0.20;
        light *= 0.80 + 0.20 * n.z;
        light += vec3(1.0, 0.95, 0.90) * (key * 0.25 + bevel * 0.10 + crisp * 0.2);
        alpha = 0.74;
      }
      // Cộng ánh sáng riêng, che phần sau riêng: kính vừa trong vừa phát sáng ở mép
      gl_FragColor = vec4(min(light, 1.0), min(alpha, 1.0)) * fade;
    }`;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return console.error(gl.getProgramInfoLog(program));
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  let offset = 0;
  for (const [name, n] of [["position", 3], ["normal", 3], ["at", 2], ["size", 2], ["edges", 4]]) {
    const at = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, n, gl.FLOAT, false, STRIDE * 4, offset * 4);
    offset += n;
  }
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const u = Object.fromEntries(["spin", "scale", "center", "shift", "kind", "time", "fade", "front", "day", "canvas"].map((name) => [name, gl.getUniformLocation(program, name)]));

  // Ảnh nền để khúc xạ. Chưa có nền chuyển động thì dùng một màu cam.
  const backdrop = document.querySelector(".flow-bg");
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [key, value] of [["MIN_FILTER", "LINEAR"], ["MAG_FILTER", "LINEAR"], ["WRAP_S", "CLAMP_TO_EDGE"], ["WRAP_T", "CLAMP_TO_EDGE"]]) {
    gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${key}`], gl[value]);
  }
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([255, 120, 40]));
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  /* ---------- Chuyển động ---------- */
  const IDLE = 2500; // ms chuột đứng yên thì cáo thôi nhìn theo và tự đung đưa tiếp
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (x, limit) => Math.max(-limit, Math.min(limit, x));

  const TILT = 0.3; // góc nhìn từ trên xuống khi nghỉ, để thấy các lớp
  let yaw = -0.5, pitch = TILT; // góc quay ngang (dương = nhìn sang phải) và gật (dương = nhìn xuống)
  let yawSpeed = 0, pitchSpeed = 0;
  let look = null; // { yaw, pitch, at }: hướng tới con trỏ
  let drag = null; // { id, x, y, at, moved }
  let flung = false; // đang quay theo quán tính sau khi thả tay hoặc bấm
  let over = false; // chuột đang ở trên cáo
  let openUntil = 0; // chạm trên điện thoại: giữ tách lớp tới lúc này
  let apart = reduced ? 0.6 : 0, apartSpeed = 0; // 0 = khép, 1 = tách hẳn
  let last = 0, frame = 0;

  function update(dt, now) {
    const open = over || drag || now < openUntil;
    const want = open ? 1 : 0.12 + 0.08 * Math.sin(now / 1300);
    apartSpeed += ((want - apart) * 55 - apartSpeed * 10) * dt;
    apart += apartSpeed * dt;
    if (drag) return;
    const looking = look && now - look.at < IDLE;
    // Không có chuột: đung đưa quanh góc chính diện, để lúc nào cũng nhận ra mặt cáo.
    // Chuột ở trên cáo: nghiêng sang góc chéo để thấy rõ các lớp tách ra.
    const aim = !looking ? { yaw: 0.52 * Math.sin(now / 1900), pitch: TILT, pull: 14 } : over
      ? { yaw: -0.5 + look.yaw * 0.8, pitch: 0.42 + look.pitch * 0.4, pull: 60 }
      : { yaw: look.yaw, pitch: 0.14 + look.pitch, pull: 60 };
    if (flung) {
      yawSpeed *= Math.exp(-1.8 * dt);
      flung = Math.abs(yawSpeed) > 1.5;
    } else {
      // Hai mặt đều có hình cáo: quay về mặt gần nhất thay vì xoay cả vòng.
      const goal = Math.round((yaw - aim.yaw) / Math.PI) * Math.PI + aim.yaw;
      yawSpeed += ((goal - yaw) * aim.pull - yawSpeed * (aim.pull / 7 + 2.5)) * dt;
    }
    pitchSpeed += ((aim.pitch - pitch) * 60 - pitchSpeed * 11) * dt;
    yaw += yawSpeed * dt;
    pitch += pitchSpeed * dt;
  }

  function draw() {
    const [ca, sa, cb, sb] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    // Rx(pitch) · Ry(yaw), xếp theo cột
    gl.uniformMatrix3fv(u.spin, false, [ca, sb * sa, -cb * sa, 0, cb, sb, sa, -sb * ca, cb * ca]);
    gl.uniform1f(u.day, document.documentElement.classList.contains("light") ? 1 : 0);
    gl.uniform1f(u.time, reduced ? 3 : (performance.now() / 1000) % 1000);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    // Kính trong mờ phải vẽ từ xa tới gần. Các lớp song song nên chỉ cần so khoảng cách tới mắt theo trục z của cáo.
    const eye = 5 * cb * ca;
    const far = (l) => Math.abs(eye - l.z - l.shift * apart);
    const sorted = [...layers].sort((p, q) => far(q) - far(p));
    const panes = sorted.filter((l) => l.kind === GLASS);
    for (const l of sorted) {
      gl.uniform1f(u.shift, l.shift * apart);
      gl.uniform1f(u.kind, l.kind);
      // Mắt mõm của mặt khuất mờ đi, để không lẫn vào mặt đang nhìn khi nhìn xuyên kính
      const fade = l.side ? Math.max(0, Math.min(1, 0.5 + l.side * eye * 0.5)) : 1;
      if (!fade) continue;
      gl.uniform1f(u.fade, fade);
      gl.uniform1f(u.front, l === panes[2] ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, l.first, l.count);
    }
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const dpr = 1.5; // đủ mịn nhờ khử răng cưa, nhẹ hơn hẳn mức 2
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.canvas, canvas.width, canvas.height);
    // Nằm giữa khoảng trống giữa tên và dải chức danh, để không che chữ.
    const radius = Math.min(gap.offsetHeight * 0.42, w * 0.42);
    const [x, y] = [0, 1 - (2 * gap.offsetTop + gap.offsetHeight) / h];
    gl.uniform2f(u.scale, (2 * radius) / w, (2 * radius) / h);
    gl.uniform2f(u.center, x, y);
    // Vùng bắt chuột bám sát hình cáo.
    Object.assign(hit.style, {
      left: `${((x + 1) / 2) * w - radius * 0.8}px`, top: `${((1 - y) / 2) * h - radius}px`,
      width: `${radius * 1.6}px`, height: `${radius * 2}px`,
    });
    draw();
  }

  const tick = (now) => {
    const dt = Math.min(Math.max(now - last, 0) / 1000, 1 / 30);
    last = now;
    update(dt, now);
    draw();
    frame = requestAnimationFrame(tick);
  };
  const run = (on) => {
    cancelAnimationFrame(frame);
    if (on && !reduced) { last = performance.now(); frame = requestAnimationFrame(tick); }
  };

  /* ---------- Chuột và cảm ứng ---------- */
  const listeners = new AbortController();
  const on = (target, type, handler) => target.addEventListener(type, handler, { signal: listeners.signal });

  // Nhìn theo con trỏ ở bất kỳ đâu trên trang.
  on(window, "pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const box = hit.getBoundingClientRect();
    look = {
      yaw: clamp((e.clientX - box.left - box.width / 2) / (innerWidth * 0.5), 1) * 0.7,
      pitch: clamp((e.clientY - box.top - box.height / 2) / (innerHeight * 0.5), 1) * 0.5,
      at: performance.now(),
    };
  });
  on(document.documentElement, "pointerleave", () => { look = null; });

  on(hit, "pointerenter", (e) => { over = e.pointerType === "mouse"; });
  on(hit, "pointerleave", () => { over = false; });

  // Kéo để xoay, thả ra thì quay tiếp theo đà; bấm thì quay một vòng.
  on(hit, "pointerdown", (e) => {
    if (drag || e.button !== 0) return;
    hit.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, at: performance.now(), moved: 0 };
    flung = false;
    yawSpeed = pitchSpeed = 0;
  });
  on(hit, "pointermove", (e) => {
    if (e.pointerId !== drag?.id) return;
    const now = performance.now();
    const perPixel = 2 / hit.offsetHeight * 1.4;
    const turn = (e.clientX - drag.x) * perPixel;
    yaw += turn;
    pitch = clamp(pitch + (e.clientY - drag.y) * perPixel, 0.9);
    yawSpeed = 0.6 * yawSpeed + 0.4 * (turn / Math.max((now - drag.at) / 1000, 0.008));
    drag.moved += Math.hypot(e.clientX - drag.x, e.clientY - drag.y);
    Object.assign(drag, { x: e.clientX, y: e.clientY, at: now });
    if (reduced) draw();
  });
  const release = (e) => {
    if (e.pointerId !== drag?.id) return;
    const { moved, at } = drag;
    drag = null;
    if (e.pointerType !== "mouse") openUntil = performance.now() + 2500;
    if (e.type === "pointerup" && moved < 6) yawSpeed = 12;
    else if (performance.now() - at > 100) yawSpeed = 0; // đã giữ yên trước khi thả
    yawSpeed = clamp(yawSpeed, 18);
    flung = Math.abs(yawSpeed) > 1.5;
  };
  on(hit, "pointerup", release);
  on(hit, "pointercancel", release);

  if (backdrop) {
    // Phải chép ngay lúc nền vừa vẽ xong, sau đó trình duyệt có thể đã xoá khung hình.
    on(backdrop, "drawn", () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, backdrop));
    backdrop.dispatchEvent(new Event("redraw"));
  }

  const size = new ResizeObserver(resize);
  const view = new IntersectionObserver(([e]) => run(e.isIntersecting));
  size.observe(canvas);
  view.observe(canvas);

  // Trình duyệt thu hồi GPU (hay gặp khi tab ở nền trên điện thoại): dựng lại trên canvas mới.
  canvas.addEventListener("webglcontextlost", () => {
    run(false);
    size.disconnect();
    view.disconnect();
    listeners.abort();
    const restart = () => {
      if (document.hidden) return;
      document.removeEventListener("visibilitychange", restart);
      canvas.replaceWith(canvas.cloneNode());
      start();
    };
    document.addEventListener("visibilitychange", restart);
    restart();
  });
})();
