(() => {
  const wrap = document.getElementById('footerWordWrap');
  const canvas = document.getElementById('footerPaint');
  if (!wrap || !canvas) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // палитра сайта; display как у FluidField: цвет от направления потока
  const C0 = [0.714, 1.0, 0.0]; // #B6FF00
  const C1 = [0.478, 0.455, 0.902]; // #7a74e6
  const C2 = [0.529, 0.114, 0.827]; // #871dd3
  const C3 = [0.984, 0.161, 0.514]; // #fb2983
  const PAPER = [1.0, 0.796, 0.878]; // #ffcbe0

  // параметры как у sbwebdesign FluidCursor / FluidField
  const SIM_SCALE = 0.1;
  const CELL = 110;
  const CURSOR_SIZE = 30;
  const MOUSE_FORCE = 95;
  const DISSIPATION = 0.985;
  const PRESSURE_ITERS = 4;
  const STRAIGHTNESS = 1;
  const DT = 0.014;
  const STEP = 1 / 60;

  const gl =
    canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      preserveDrawingBuffer: false
    }) || null;

  if (!gl || reduced.matches) {
    // без WebGL / reduce: пустая заливка (буквы = фон)
    return;
  }

  const floatExt =
    gl.getExtension('EXT_color_buffer_float') ||
    gl.getExtension('EXT_color_buffer_half_float');
  if (!floatExt) return;
  // без этого LINEAR по float часто даёт нули → заливка не появляется
  gl.getExtension('OES_texture_float_linear');

  const TEX = {
    internal: gl.RGBA16F,
    format: gl.RGBA,
    type: gl.HALF_FLOAT
  };
  let SIM_FILTER = gl.LINEAR;

  // fallback если HALF_FLOAT не рисуется в FBO
  const testFbo = () => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, TEX.internal, 4, 4, 0, TEX.format, TEX.type, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(f);
    gl.deleteTexture(t);
    return ok;
  };

  if (!testFbo()) {
    TEX.internal = gl.RGBA32F;
    TEX.type = gl.FLOAT;
    if (!testFbo()) return;
  }

  // LINEAR даёт мягкие разводы как на sbwebdesign; иначе NEAREST
  SIM_FILTER = gl.getExtension('OES_texture_float_linear') ? gl.LINEAR : gl.NEAREST;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn(gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function program(vsSrc, fsSrc) {
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.warn(gl.getProgramInfoLog(p));
      gl.deleteProgram(p);
      return null;
    }
    return p;
  }

  const VS_BOUND = `#version 300 es
in vec2 aPos;
uniform vec2 uBoundary;
out vec2 vUv;
void main(){
  vec2 pos = aPos * (1.0 - uBoundary * 2.0);
  vUv = 0.5 + pos * 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}`;

  const VS_FULL = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main(){
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

  const FS_ADVECT = `#version 300 es
precision highp float;
uniform sampler2D uVelocity;
uniform float uDt;
uniform float uDissipation;
uniform vec2 uFboSize;
in vec2 vUv;
out vec4 outColor;
void main(){
  vec2 ratio = max(uFboSize.x, uFboSize.y) / uFboSize;
  vec2 spotNew = vUv;
  vec2 velOld = texture(uVelocity, vUv).xy;
  vec2 spotOld = spotNew - velOld * uDt * ratio;
  vec2 velNew1 = texture(uVelocity, spotOld).xy;
  vec2 spotNew2 = spotOld + velNew1 * uDt * ratio;
  vec2 error = spotNew2 - spotNew;
  vec2 spotNew3 = spotNew - error * 0.5;
  vec2 vel2 = texture(uVelocity, spotNew3).xy;
  vec2 spotOld2 = spotNew3 - vel2 * uDt * ratio;
  outColor = vec4(texture(uVelocity, spotOld2).xy * uDissipation, 0.0, 1.0);
}`;

  const FS_DIVERGENCE = `#version 300 es
precision highp float;
uniform sampler2D uVelocity;
uniform float uDt;
uniform vec2 uPx;
in vec2 vUv;
out vec4 outColor;
void main(){
  float x0 = texture(uVelocity, vUv - vec2(uPx.x, 0.0)).x;
  float x1 = texture(uVelocity, vUv + vec2(uPx.x, 0.0)).x;
  float y0 = texture(uVelocity, vUv - vec2(0.0, uPx.y)).y;
  float y1 = texture(uVelocity, vUv + vec2(0.0, uPx.y)).y;
  outColor = vec4((x1 - x0 + y1 - y0) * 0.5 / uDt, 0.0, 0.0, 1.0);
}`;

  const FS_PRESSURE = `#version 300 es
precision highp float;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform float uStraightness;
uniform vec2 uPx;
in vec2 vUv;
out vec4 outColor;
void main(){
  float p0 = texture(uPressure, vUv + vec2(uPx.x * 2.0, 0.0)).r;
  float p1 = texture(uPressure, vUv - vec2(uPx.x * 2.0, 0.0)).r;
  float p2 = texture(uPressure, vUv + vec2(0.0, uPx.y * 2.0)).r;
  float p3 = texture(uPressure, vUv - vec2(0.0, uPx.y * 2.0)).r;
  float div = texture(uDivergence, vUv).r;
  outColor = vec4((p0 + p1 + p2 + p3) / (4.0 + uStraightness) - div, 0.0, 0.0, 1.0);
}`;

  const FS_PROJECT = `#version 300 es
precision highp float;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform float uDt;
uniform vec2 uPx;
in vec2 vUv;
out vec4 outColor;
void main(){
  float p0 = texture(uPressure, vUv + vec2(uPx.x, 0.0)).r;
  float p1 = texture(uPressure, vUv - vec2(uPx.x, 0.0)).r;
  float p2 = texture(uPressure, vUv + vec2(0.0, uPx.y)).r;
  float p3 = texture(uPressure, vUv - vec2(0.0, uPx.y)).r;
  vec2 v = texture(uVelocity, vUv).xy;
  vec2 gradP = vec2(p0 - p1, p2 - p3) * 0.5;
  outColor = vec4(v - gradP * uDt, 0.0, 1.0);
}`;

  const FS_FORCE = `#version 300 es
precision highp float;
uniform sampler2D uVelocity;
uniform vec2 uCenter;
uniform vec2 uForce;
uniform vec2 uScale;
in vec2 vUv;
out vec4 outColor;
void main(){
  vec2 circle = (vUv - uCenter) / uScale;
  float d = 1.0 - min(length(circle), 1.0);
  d *= d;
  outColor = vec4(texture(uVelocity, vUv).xy + uForce * d, 0.0, 1.0);
}`;

  // display как FluidField: альфа только от скорости → старт пустой
  const FS_DISPLAY = `#version 300 es
precision highp float;
uniform sampler2D uVelocity;
uniform vec3 uC0;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform vec3 uPaper;
in vec2 vUv;
out vec4 outColor;
void main(){
  vec2 v = texture(uVelocity, vUv).xy;
  float speed = length(v);
  float ang = atan(v.y, v.x);
  float turn = 0.5 + 0.5 * cos(ang * 2.0);
  float turn2 = 0.5 + 0.5 * sin(ang);
  vec3 colour = mix(uC0, uC1, turn);
  colour = mix(colour, uC2, turn2 * 0.65);
  colour = mix(colour, uC3, (1.0 - turn) * turn2 * 0.55);
  colour = mix(colour, uPaper, smoothstep(0.8, 2.2, speed) * 0.55);
  // чуть раньше и плотнее, чем у sb (0.01..0.45), чтобы заливка читалась в маске
  float alpha = smoothstep(0.008, 0.32, speed);
  alpha = min(1.0, alpha * 1.15);
  outColor = vec4(colour * alpha, alpha);
}`;

  const progAdvect = program(VS_BOUND, FS_ADVECT);
  const progDiv = program(VS_BOUND, FS_DIVERGENCE);
  const progPress = program(VS_BOUND, FS_PRESSURE);
  const progProject = program(VS_BOUND, FS_PROJECT);
  const progForce = program(VS_BOUND, FS_FORCE);
  const progDisplay = program(VS_FULL, FS_DISPLAY);

  if (!progAdvect || !progDiv || !progPress || !progProject || !progForce || !progDisplay) {
    return;
  }

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  function loc(p, name) {
    return gl.getAttribLocation(p, name);
  }

  function bindQuad(p) {
    const a = loc(p, 'aPos');
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  }

  function makeTex(w, h, filter) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, TEX.internal, w, h, 0, TEX.format, TEX.type, null);
    return t;
  }

  function makeFbo(tex) {
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return f;
  }

  function pair(w, h, filter) {
    const a = { tex: makeTex(w, h, filter), fbo: null };
    const b = { tex: makeTex(w, h, filter), fbo: null };
    a.fbo = makeFbo(a.tex);
    b.fbo = makeFbo(b.tex);
    return { read: a, write: b, swap() { const t = this.read; this.read = this.write; this.write = t; } };
  }

  let velocity = null;
  let pressure = null;
  let divergence = null;
  let simW = 0;
  let simH = 0;
  let viewW = 0;
  let viewH = 0;
  const px = [1 / CELL, 1 / CELL];
  const fboSize = [1, 1];
  const forceScale = [0.05, 0.05];

  let pointer = [0.5, 0.5];
  let lastPointer = [0.5, 0.5];
  let hasPointer = false;
  let moved = false;
  let pending = 0;
  let raf = 0;
  let lastTs = 0;

  function clearPair(pairObj) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, pairObj.read.fbo);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, pairObj.write.fbo);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  function resize() {
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    viewW = Math.max(1, Math.round(rect.width * dpr));
    viewH = Math.max(1, Math.round(rect.height * dpr));
    canvas.width = viewW;
    canvas.height = viewH;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    simW = Math.max(8, Math.round(SIM_SCALE * viewW));
    simH = Math.max(8, Math.round(SIM_SCALE * viewH));
    fboSize[0] = simW;
    fboSize[1] = simH;
    px[0] = 1 / CELL;
    px[1] = (simW / simH) / CELL;
    forceScale[0] = (CURSOR_SIZE * px[0]) / 2;
    forceScale[1] = (CURSOR_SIZE * px[1]) / 2;

    velocity = pair(simW, simH, SIM_FILTER);
    pressure = pair(simW, simH, SIM_FILTER);
    divergence = {
      tex: makeTex(simW, simH, gl.NEAREST),
      fbo: null
    };
    divergence.fbo = makeFbo(divergence.tex);
    clearPair(velocity);
    clearPair(pressure);
    gl.bindFramebuffer(gl.FRAMEBUFFER, divergence.fbo);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, viewW, viewH);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  function setUniform(p, name, fn) {
    const locU = gl.getUniformLocation(p, name);
    if (locU != null) fn(locU);
  }

  function draw(prog, targetFbo, w, h, setup) {
    gl.useProgram(prog);
    bindQuad(prog);
    setup();
    gl.viewport(0, 0, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, targetFbo);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function bindTex(unit, tex, locName, prog) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    setUniform(prog, locName, (u) => gl.uniform1i(u, unit));
  }

  function step() {
    // advect velocity
    draw(progAdvect, velocity.write.fbo, simW, simH, () => {
      bindTex(0, velocity.read.tex, 'uVelocity', progAdvect);
      setUniform(progAdvect, 'uDt', (u) => gl.uniform1f(u, DT));
      setUniform(progAdvect, 'uDissipation', (u) => gl.uniform1f(u, DISSIPATION));
      setUniform(progAdvect, 'uFboSize', (u) => gl.uniform2f(u, fboSize[0], fboSize[1]));
      setUniform(progAdvect, 'uBoundary', (u) => gl.uniform2f(u, px[0], px[1]));
    });
    velocity.swap();

    if (moved) {
      const dx = pointer[0] - lastPointer[0];
      const dy = pointer[1] - lastPointer[1];
      const fx = dx * MOUSE_FORCE;
      const fy = dy * MOUSE_FORCE;
      const ox = forceScale[0] + px[0];
      const oy = forceScale[1] + px[1];
      const cx = Math.min(Math.max(pointer[0], ox), 1 - ox);
      const cy = Math.min(Math.max(pointer[1], oy), 1 - oy);

      draw(progForce, velocity.write.fbo, simW, simH, () => {
        bindTex(0, velocity.read.tex, 'uVelocity', progForce);
        setUniform(progForce, 'uCenter', (u) => gl.uniform2f(u, cx, cy));
        setUniform(progForce, 'uForce', (u) => gl.uniform2f(u, fx, fy));
        setUniform(progForce, 'uScale', (u) => gl.uniform2f(u, forceScale[0], forceScale[1]));
        setUniform(progForce, 'uBoundary', (u) => gl.uniform2f(u, px[0], px[1]));
      });
      velocity.swap();
      lastPointer[0] = pointer[0];
      lastPointer[1] = pointer[1];
      moved = false;
      active = true;
    }

    const velTex = velocity.read.tex;

    draw(progDiv, divergence.fbo, simW, simH, () => {
      bindTex(0, velTex, 'uVelocity', progDiv);
      setUniform(progDiv, 'uDt', (u) => gl.uniform1f(u, DT));
      setUniform(progDiv, 'uPx', (u) => gl.uniform2f(u, px[0], px[1]));
      setUniform(progDiv, 'uBoundary', (u) => gl.uniform2f(u, px[0], px[1]));
    });

    for (let i = 0; i < PRESSURE_ITERS; i += 1) {
      draw(progPress, pressure.write.fbo, simW, simH, () => {
        bindTex(0, pressure.read.tex, 'uPressure', progPress);
        bindTex(1, divergence.tex, 'uDivergence', progPress);
        setUniform(progPress, 'uStraightness', (u) => gl.uniform1f(u, STRAIGHTNESS));
        setUniform(progPress, 'uPx', (u) => gl.uniform2f(u, px[0], px[1]));
        setUniform(progPress, 'uBoundary', (u) => gl.uniform2f(u, px[0], px[1]));
      });
      pressure.swap();
    }

    draw(progProject, velocity.write.fbo, simW, simH, () => {
      bindTex(0, pressure.read.tex, 'uPressure', progProject);
      bindTex(1, velTex, 'uVelocity', progProject);
      setUniform(progProject, 'uDt', (u) => gl.uniform1f(u, DT));
      setUniform(progProject, 'uPx', (u) => gl.uniform2f(u, px[0], px[1]));
      setUniform(progProject, 'uBoundary', (u) => gl.uniform2f(u, px[0], px[1]));
    });
    velocity.swap();

    // экран: очистка обязательна (alpha=0 не стирает dst при blend)
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, viewW, viewH);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    draw(progDisplay, null, viewW, viewH, () => {
      bindTex(0, velocity.read.tex, 'uVelocity', progDisplay);
      setUniform(progDisplay, 'uC0', (u) => gl.uniform3fv(u, C0));
      setUniform(progDisplay, 'uC1', (u) => gl.uniform3fv(u, C1));
      setUniform(progDisplay, 'uC2', (u) => gl.uniform3fv(u, C2));
      setUniform(progDisplay, 'uC3', (u) => gl.uniform3fv(u, C3));
      setUniform(progDisplay, 'uPaper', (u) => gl.uniform3fv(u, PAPER));
    });
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  function tick(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    pending += dt;
    if (pending > STEP) {
      pending %= STEP;
      step();
    }
    raf = requestAnimationFrame(tick);
  }

  function onMove(e) {
    const rect = wrap.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = 1 - (e.clientY - rect.top) / rect.height;
    pointer[0] = Math.min(1, Math.max(0, x));
    pointer[1] = Math.min(1, Math.max(0, y));
    if (!hasPointer) {
      lastPointer[0] = pointer[0];
      lastPointer[1] = pointer[1];
      hasPointer = true;
    }
    moved = true;
  }

  function onLeave() {
    hasPointer = false;
  }

  wrap.addEventListener('pointermove', onMove);
  wrap.addEventListener('pointerenter', onMove);
  wrap.addEventListener('pointerleave', onLeave);
  wrap.addEventListener('pointerdown', onMove);

  const ro = new ResizeObserver(resize);
  ro.observe(wrap);
  resize();
  raf = requestAnimationFrame(tick);
  addEventListener('beforeunload', () => cancelAnimationFrame(raf));
})();
