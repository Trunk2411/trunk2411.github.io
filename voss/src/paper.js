// Tờ giấy ở dàn dự án trang chủ: WebGL thuần, vẽ một ảnh thành mặt giấy cong theo chuột.
// main.js giữ chuyển động (lò xo) và gọi window.paper(canvas, image, trạng thái) mỗi khung hình.
(() => {
  const PAD = 1.4; // khung vẽ rộng hơn tờ giấy để góc cong không bị cắt; khớp với .pile-deck canvas trong styles.css
  const GRID = 48;
  const surface = document.createElement("canvas"); // một WebGL dùng chung, vẽ xong chép sang canvas của từng thẻ
  const gl = surface.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return;

  const vertex = `
    precision highp float;
    attribute vec2 p;
    uniform vec2 pull;    // vị trí chuột trên tờ giấy, -1 tới 1
    uniform float k;      // độ cong, 0 là phẳng
    uniform vec2 wave;    // độ rung, pha
    uniform float ratio;  // rộng chia cao; độ cao z tính theo nửa chiều cao tờ giấy
    varying vec2 at;
    varying vec3 normal;
    float height(vec2 q) {
      float r = length(pull);
      vec2 d = pull / max(r, .001);
      float t = max(0., dot(q, d) - .02);
      float rest = .035 * (1. - .5 * dot(q, q));                 // giấy không bao giờ phẳng tuyệt đối
      float flutter = wave.x * sin(dot(q, vec2(2.6, 1.7)) - wave.y);
      return k * (.4 * min(r, 1.) * t * t + rest + flutter);
    }
    void main() {
      at = p;
      float r = length(pull), z = height(p), e = .02;
      vec2 slope = vec2(height(p + vec2(e, 0.)) - height(p - vec2(e, 0.)), height(p + vec2(0., e)) - height(p - vec2(0., e))) / (2. * e);
      slope.x /= ratio;
      normal = normalize(vec3(-slope, 1.));
      vec2 q = p - .5 * slope * z / vec2(ratio, 1.);                               // cong lên thì mép thu vào, giấy không giãn
      gl_Position = vec4(q * 4.5 / ${PAD.toFixed(2)}, 0., 4.5 - z);
    }`;
  const fragment = `
    precision highp float;
    uniform sampler2D image;
    uniform vec2 pull;
    uniform float k, dim, px, ratio; // px: một điểm ảnh, tính theo nửa chiều cao tờ giấy
    uniform vec3 veil;
    varying vec2 at;
    varying vec3 normal;
    void main() {
      vec3 n = normalize(normal), light = normalize(vec3(-.45, .65, 1.));
      vec3 color = texture2D(image, at * .5 + .5).rgb;
      float lit = dot(n, light) - light.z;                      // mặt quay về phía sáng thì sáng nhẹ, quay đi thì tối hẳn hơn
      color *= 1. + (lit > 0. ? .25 : 1.2) * lit;
      float sheen = pow(max(0., dot(n, normalize(light + vec3(0., 0., 1.)))), 40.);
      color += (1. - color) * k * (.03 * exp(-2.2 * dot(at - pull, at - pull)) + .05 * sheen);
      color = mix(color, veil, dim);
      float round = 4. * px;
      vec2 corner = (abs(at) - 1.) * vec2(ratio, 1.) + round;
      float edge = length(max(corner, 0.)) + min(max(corner.x, corner.y), 0.) - round;
      float alpha = 1. - smoothstep(-1.5 * px, 0., edge);
      gl_FragColor = vec4(clamp(color, 0., 1.) * alpha, alpha);
    }`;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return console.warn("paper.js:", gl.getProgramInfoLog(program));
  gl.useProgram(program);

  const points = [];
  const step = 2 / GRID;
  for (let i = 0; i < GRID; i++) for (let j = 0; j < GRID; j++) {
    const [x, y] = [i * step - 1, j * step - 1];
    points.push(x, y, x + step, y, x, y + step, x, y + step, x + step, y, x + step, y + step);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  const at = Object.fromEntries(["pull", "k", "wave", "ratio", "dim", "px", "veil"].map((name) => [name, gl.getUniformLocation(program, name)]));

  /** Ảnh cắt đúng tỉ lệ thẻ (như object-fit: cover), ép vào texture vuông 1024px để có mipmap. */
  const textures = new Map();
  const texture = (image, ratio) => {
    const key = `${image.currentSrc} ${ratio.toFixed(2)}`;
    if (textures.has(key)) return textures.get(key);
    const square = Object.assign(document.createElement("canvas"), { width: 1024, height: 1024 });
    const { naturalWidth: w, naturalHeight: h } = image;
    const [cw, ch] = w / h > ratio ? [h * ratio, h] : [w, w / ratio];
    const pen = square.getContext("2d");
    pen.imageSmoothingQuality = "high";
    pen.drawImage(image, (w - cw) / 2, (h - ch) / 2, cw, ch, 0, 0, 1024, 1024);
    const made = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, square); // báo lỗi nếu ảnh không cho đọc
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    textures.set(key, made);
    return made;
  };

  /** Vẽ một tờ. Trả về false nếu không vẽ được, khi đó main.js để ảnh phẳng như thường. */
  window.paper = (canvas, image, { x, y, k, wave, phase, dim, veil, width, height }) => {
    if (gl.isContextLost()) return false;
    let picture;
    try { picture = texture(image, width / height); } catch { return false; }
    const [wide, high] = [width, height].map((v) => Math.round(v * PAD * Math.min(devicePixelRatio, 2)));
    for (const c of [surface, canvas]) if (c.width !== wide || c.height !== high) Object.assign(c, { width: wide, height: high });
    gl.viewport(0, 0, wide, high);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindTexture(gl.TEXTURE_2D, picture);
    gl.uniform2f(at.pull, x, -y);
    gl.uniform1f(at.k, k);
    gl.uniform2f(at.wave, wave, phase);
    gl.uniform1f(at.dim, dim);
    gl.uniform1f(at.px, 2 / height);
    gl.uniform1f(at.ratio, width / height);
    gl.uniform3fv(at.veil, veil);
    gl.drawArrays(gl.TRIANGLES, 0, points.length / 2);
    const pen = canvas.getContext("2d");
    pen.clearRect(0, 0, wide, high);
    pen.drawImage(surface, 0, 0);
    return true;
  };
})();
