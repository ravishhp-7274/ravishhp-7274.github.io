/* The 3D space, in plain WebGL2 with no libraries.

   Every tile sits at a random depth, but is pushed outwards and scaled so that
   from the starting camera position it lands on a flat grid. The grid shows a
   portrait (or a turning jet engine if there is none). Move the camera and the picture opens up.  */
const Space = (() => {
  const START = 10, GAP = 11, FIRST = 6, STOP = 4.6, FOCAL = 2.75, RADIUS = 3.9, GRID = 168;
  const DEEP = [7 / 255, 22 / 255, 28 / 255];

  const TILE_VS = `#version 300 es
  precision highp float;
  layout(location=0) in vec2 corner;
  layout(location=1) in vec4 tile;   // grid x, grid y, depth, random
  layout(location=2) in float photo; // brightness from the portrait
  uniform vec3 cam; uniform vec2 shift; uniform float aspect, open, spin, fit, usePhoto;
  out vec3 col;
  const float TAU = 6.2831853;

  float engine(vec2 p) {
    float r = length(p), a = atan(p.y, p.x);
    float light = .55 + .45 * cos(a - 2.2);
    if (r > 1.) return 0.;
    if (r > .9) { float e = (r - .9) / .1; return mix(.3, 1., sin(e * 3.1416)) * (.35 + .75 * light); }
    if (r > .86) return .03;
    if (r < .2) {
      float s = fract((a + spin) / TAU - r * 4.2);
      return s < .24 ? 1. : .16 + .35 * light * (1. - r * 3.);
    }
    float b = fract(20. * ((a + spin) / TAU + .16 * r * r));
    float edge = smoothstep(.0, .07, b) * (1. - smoothstep(.07, .92, b));
    return edge * (.35 + .75 * light) * mix(.6, 1.1, (r - .2) / .66) + .02;
  }

  void main() {
    float lum = usePhoto > .5 ? photo : engine(tile.xy);
    float dust = step(1.03, length(tile.xy)) * (1. - usePhoto);
    lum = max(lum, dust * .5 * fract(tile.w * 37.));
    float s = (START + tile.z) / START;
    float roam = step(fract(tile.w * 91.), .28);
    float size = RADIUS / GRID * mix(.25, 1., sqrt(clamp(lum, 0., 1.))) * mix(1., .4, dust);
    size *= mix(s, pow(s, .55) * 2.2 * roam, open);
    vec2 pos = tile.xy * RADIUS * s;
    pos += normalize(tile.xy + 1e-4) * open * 1.6;
    vec3 v = vec3(pos, -tile.z) - cam;
    float d = -v.z;
    size *= smoothstep(.6, 2.6, d);
    v.xy += corner * size;
    vec2 xy = v.xy * FOCAL / vec2(aspect, 1.);
    xy *= mix(fit, 1., open);
    gl_Position = vec4(xy + shift * (1. - open) * d, d * .98 - .2, d);

    float h = fract(tile.w * 53.);
    vec3 tint = h < .62 ? vec3(.86, .89, .88) : h < .78 ? vec3(.56, .76, .87) : h < .92 ? vec3(.85, .80, .29) : vec3(.83, .33, .23);
    tint = mix(tint, vec3(.86, .89, .88), usePhoto * .7 * (1. - open));
    float far = exp(-max(d - 6., 0.) * .035);
    float shine = mix(clamp(lum, 0., 1.), (.3 + .7 * tile.w) * far, open);
    col = mix(vec3(DEEP), tint, shine);
  }`;
  const TILE_FS = `#version 300 es
  precision highp float; in vec3 col; out vec4 o; void main() { o = vec4(col, 1.); }`;

  const PLATE_VS = `#version 300 es
  precision highp float;
  layout(location=0) in vec2 corner;
  uniform vec3 cam, at; uniform vec2 half_; uniform float aspect;
  out vec2 uv;
  void main() {
    vec3 v = at + vec3(corner * half_, 0.) - cam; float d = -v.z;
    uv = corner * vec2(.5, -.5) + .5;
    gl_Position = vec4(v.xy * FOCAL / vec2(aspect, 1.), d * .98 - .2, d);
  }`;
  const PLATE_FS = `#version 300 es
  precision highp float; in vec2 uv; uniform sampler2D pic; uniform float alpha; out vec4 o;
  void main() { o = vec4(texture(pic, uv).rgb, alpha); }`;

  function program(gl, vs, fs) {
    const defs = s => s
      .replace(/\bSTART\b/g, START.toFixed(1)).replace(/\bRADIUS\b/g, RADIUS.toFixed(2)).replace(/\bGRID\b/g, GRID.toFixed(1))
      .replace(/\bFOCAL\b/g, FOCAL.toFixed(3)).replace(/\bDEEP\b/g, DEEP.map(n => n.toFixed(4)).join(","));
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, defs(src)); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n);
    }
    return { p, u };
  }

  async function photoGrid(src) {
    const img = new Image(); img.src = src; await img.decode();
    const c = document.createElement("canvas"); c.width = c.height = GRID;
    const x = c.getContext("2d"), s = Math.min(img.width, img.height);
    x.drawImage(img, (img.width - s) / 2, 0, s, s, 0, 0, GRID, GRID);
    return x.getImageData(0, 0, GRID, GRID).data;
  }

  async function create(canvas, projects, portrait) {
    const gl = canvas.getContext("webgl2", { antialias: true, alpha: false });
    if (!gl) return null;
    const tiles = program(gl, TILE_VS, TILE_FS), plates = program(gl, PLATE_VS, PLATE_FS);
    const length = projects.length * GAP;

    let photo = null;
    if (portrait) try { photo = await photoGrid(portrait); } catch (e) { console.warn("Portrait not loaded, showing the engine.", e); }

    const data = [], add = (x, y, l) => data.push(x, y, Math.pow(Math.random(), 1.3) * length, Math.random(), l);
    for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) {
      const x = (i + .5) / GRID * 2 - 1, y = 1 - (j + .5) / GRID * 2;
      if (photo) {
        const k = (j * GRID + i) * 4;
        add(x, y, Math.pow((photo[k] * .3 + photo[k + 1] * .59 + photo[k + 2] * .11) / 255, .8));
      } else if (x * x + y * y <= 1) add(x, y, 0);
    }
    for (let i = 0; i < 700; i++) { const a = Math.random() * 6.283, r = (photo ? 1.45 : 1.04) + Math.random() * 1.3; add(Math.cos(a) * r, Math.sin(a) * r, photo ? Math.random() * .3 : 0); }
    const count = data.length / 5;

    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 20, 0); gl.vertexAttribDivisor(1, 1);
    gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 20, 16); gl.vertexAttribDivisor(2, 1);

    const pics = projects.map(p => {
      const c = document.createElement("canvas"); c.width = 768; c.height = 512; drawArt(c, p);
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      return t;
    });

    const plateZ = i => -FIRST - i * GAP;
    const stopZ = i => plateZ(i) + STOP;
    const smooth = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

    // Where each plate sits: beside the caption on wide screens, above it on phones
    function layout(i) {
      const aspect = canvas.clientWidth / canvas.clientHeight, narrow = canvas.clientWidth <= 760;
      const hw = STOP / FOCAL * aspect, hh = STOP / FOCAL;
      if (narrow) { const w = Math.min(hw * .86, hh * .62); return { x: 0, y: hh * .36, w, h: w / 1.5 }; }
      const w = Math.min(1.25, hw * .45);
      return { x: (i % 2 ? -1 : 1) * hw * .46, y: 0, w, h: w / 1.5 };
    }

    // pos: 0 is the opening picture, 1 the first project, 2 the second...
    function cameraZ(pos) {
      if (pos <= 1) return START + (stopZ(0) - START) * smooth(0, 1, pos);
      const i = Math.floor(pos - 1), f = smooth(.12, .88, pos - 1 - i);
      return stopZ(i) - GAP * f;
    }

    function draw(pos, time, px, py) {
      const dpr = Math.min(devicePixelRatio || 1, 2), W = Math.round(canvas.clientWidth * dpr), H = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      const aspect = W / H, narrow = canvas.clientWidth <= 760, open = smooth(.05, .8, pos);
      const cam = [px * .16 * Math.min(1, aspect * aspect), py * .12, cameraZ(pos)];
      gl.viewport(0, 0, W, H); gl.clearColor(...DEEP, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(vao);

      gl.useProgram(tiles.p); const u = tiles.u;
      gl.uniform3fv(u.cam, cam); gl.uniform1f(u.aspect, aspect); gl.uniform1f(u.open, open); gl.uniform1f(u.spin, time * .12);
      gl.uniform1f(u.usePhoto, photo ? 1 : 0);
      gl.uniform2f(u.shift, narrow ? 0 : .5, narrow ? .4 : photo ? -.05 : .02);
      gl.uniform1f(u.fit, narrow ? Math.min(.62, aspect * 1.02) : Math.min(photo ? .9 : 1, aspect * .72));
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);

      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(plates.p); const v = plates.u;
      gl.uniform3fv(v.cam, cam); gl.uniform1f(v.aspect, aspect);
      for (let i = projects.length - 1; i >= 0; i--) {
        const d = cam[2] - plateZ(i); if (d < .8 || d > 32) continue;
        const a = open * smooth(.8, 2.6, d) * (1 - smooth(8, 24, d)); if (a < .01) continue;
        const l = layout(i);
        gl.uniform3f(v.at, l.x, l.y, plateZ(i)); gl.uniform2f(v.half_, l.w, l.h); gl.uniform1f(v.alpha, a);
        gl.bindTexture(gl.TEXTURE_2D, pics[i]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    }

    // Is this point (in CSS pixels) on the plate we're stopped at?
    function hit(i, x, y) {
      const l = layout(i), w = canvas.clientWidth, h = canvas.clientHeight, k = FOCAL / STOP * h / 2;
      return Math.abs(x - w / 2 - l.x * k) < l.w * k && Math.abs(h / 2 - y - l.y * k) < l.h * k;
    }
    return { draw, hit };
  }
  return { create };
})();
