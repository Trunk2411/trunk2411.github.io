// Nền dải sáng mềm trôi chậm, vẽ bằng WebGL. Chỉ được nạp khi background = "flow" trong content.mjs.
// Không có WebGL thì canvas tự gỡ, còn lại nền chuyển màu tĩnh của styles.css.
(() => {
  const canvas = document.querySelector(".flow-bg");
  if (!canvas) return;
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return canvas.remove();

  const VERT = "attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }";
  const FRAG = `
precision highp float;
uniform vec2 size;
uniform float time;
uniform float home;
uniform float light;

// Một lớp lụa: bẻ cong toạ độ vài lần rồi lấy sóng. Sống nếp gấp sáng gắt một phía, phía kia tan dần.
float fold(vec2 p, float t, float sharp) {
  for (float i = 1.; i < 4.; i++) {
    p.x += .62 / i * sin(i * 1.35 * p.y + t * .9 + i * 1.7);
    p.y += .50 / i * cos(i * 1.20 * p.x - t * .7 + i * 2.3);
  }
  float w = fract((p.x * .55 + p.y) * .42);
  return smoothstep(0., .62, w) * (1. - smoothstep(1. - sharp, 1., w));
}

void main() {
  vec2 uv = gl_FragCoord.xy / size;
  // Màn hình dọc: giữ nếp đủ lớn thay vì bóp hẹp lại.
  vec2 p = (uv - .5) * vec2(size.x / size.y, 1.) * (size.x < size.y ? 1.5 : 1.9);
  float t = time * .16;

  float a = fold(p, t, .30);
  float b = fold(p * .8 + vec2(3.1, 1.7), t * .8 + 4., .42);

  // Vùng nóng nhất nằm thấp, giữa trang, lắc nhẹ qua lại.
  vec2 c = uv - vec2(.5 + .12 * sin(t * 1.3), .30);
  float heat = exp(-dot(c * vec2(1.5, 2.1), c * vec2(1.5, 2.1)) * 2.2);

  // Dải sáng chính luôn có mặt: uốn lượn ngang màn hình, mép trên gắt, mép dưới tan dần.
  float x = (uv.x - .5) * min(size.x / size.y, 1.6);
  float d = uv.y - (.36 + .17 * sin(x * 2.7 + t * 1.5) + .06 * sin(x * 5.3 - t * 2.1));
  float w = mix(.24, .085, smoothstep(-.08, .08, d));
  float ribbon = exp(-d * d / (w * w)) * (.72 + .28 * sin(x * 3.1 - t * 1.7));

  float v = a * (.26 + .34 * heat) + b * b * .26 + ribbon * .62;
  // Trang chủ: giảm sáng sau lưng cáo và ở đáy. Giảm trước khi tô màu thì vàng chìm qua cam, đỏ rồi đen, không bị đục.
  vec2 q = (uv - vec2(.5, .42)) * vec2(size.x / size.y, 1.);
  float behind = exp(-pow(length(q / min(1., size.x / size.y * 1.3)) / .40, 4.));
  v *= 1. - home * (size.x < size.y ? .45 : .80) * behind; // màn hình dọc: cáo gần kín bề ngang, tối ít thôi
  v *= mix(1., smoothstep(.06, .34, uv.y), home);
  vec3 col = vec3(.030, .008, .006);
  col = mix(col, vec3(.36, .050, .075), smoothstep(.02, .36, v));
  col = mix(col, vec3(.86, .260, .110), smoothstep(.28, .66, v));
  col = mix(col, vec3(1.0, .520, .150), smoothstep(.54, .86, v));
  col = mix(col, vec3(1.0, .800, .360), smoothstep(.80, 1.20, v));

  // Chế độ sáng: cùng dải lụa, đi từ trắng ngà qua đào tới cam. Cắt phần mờ nhạt để nền sạch, dải rõ hình.
  v = max(0., v - .13) * 1.2;
  vec3 day = vec3(1., .984, .961);
  day = mix(day, vec3(1., .880, .750), smoothstep(.02, .36, v));
  day = mix(day, vec3(1., .690, .400), smoothstep(.28, .66, v));
  day = mix(day, vec3(1., .540, .190), smoothstep(.54, .86, v));
  day = mix(day, vec3(.980, .400, .120), smoothstep(.80, 1.20, v));
  col = mix(col, day, light);

  // Nhiễu một bậc màu để vùng tối không bị sọc.
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  gl_FragColor = vec4(col + (n - .5) / 170., 1.);
}`;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("flow.js:", gl.getProgramInfoLog(program));
    return canvas.remove();
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // một tam giác phủ kín
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "p");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
  const uSize = gl.getUniformLocation(program, "size");
  gl.uniform1f(gl.getUniformLocation(program, "home"), document.querySelector(".hero") ? 1 : 0);
  const uTime = gl.getUniformLocation(program, "time");
  const uLight = gl.getUniformLocation(program, "light");

  // Hình rất mềm nên vẽ nửa độ phân giải rồi phóng lên, nhẹ máy.
  const SCALE = 0.5;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let frame = 0;
  let last = -Infinity;
  const draw = (now) => {
    gl.uniform1f(uLight, document.documentElement.classList.contains("light") ? 1 : 0);
    // Đồng hồ chung giữa các trang: chuyển trang thì nền trôi tiếp, không nhảy về đầu.
    gl.uniform1f(uTime, still ? 20 : (performance.timeOrigin + now) / 1000 % 3600);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    canvas.dispatchEvent(new Event("drawn")); // fox.js chép hình này ngay để kính khúc xạ
  };
  const resize = () => {
    const w = Math.max(1, Math.round(canvas.clientWidth * SCALE));
    const h = Math.max(1, Math.round(canvas.clientHeight * SCALE));
    if (w === canvas.width && h === canvas.height) return;
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(uSize, w, h);
    draw(performance.now());
  };
  const loop = (now) => {
    frame = requestAnimationFrame(loop);
    if (now - last < 30) return; // khoảng 30 hình/giây là đủ cho chuyển động chậm
    last = now;
    draw(now);
  };
  resize();
  addEventListener("resize", resize);
  canvas.addEventListener("redraw", () => draw(performance.now()));
  if (!still) frame = requestAnimationFrame(loop);
  canvas.addEventListener("webglcontextlost", () => {
    cancelAnimationFrame(frame);
    removeEventListener("resize", resize);
    canvas.remove();
  });
})();
