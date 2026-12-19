/**
 * Minimal WebGL2 stable-fluids velocity field, rendered through a text mask.
 * Low-res sim grid + half-float targets keep it cheap; the owner decides when to step.
 */

const SIM_WIDTH = 160;
const PRESSURE_ITERATIONS = 14;
const PRESSURE_DECAY = 0.8;
const DISSIPATION = 0.04;
const SPLAT_RADIUS = 0.012;
const SPLAT_FORCE = 1.5;
const MAX_SPLAT = 8;

const VERT = `#version 300 es
in vec2 aPos;
uniform vec2 uTexel;
out vec2 vUv;
out vec2 vL;
out vec2 vR;
out vec2 vT;
out vec2 vB;
void main() {
  vUv = aPos * 0.5 + 0.5;
  vL = vUv - vec2(uTexel.x, 0.0);
  vR = vUv + vec2(uTexel.x, 0.0);
  vT = vUv + vec2(0.0, uTexel.y);
  vB = vUv - vec2(0.0, uTexel.y);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const HEAD = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 o;
`;

const FRAG = {
  splat: `${HEAD}
uniform sampler2D uTarget;
uniform float uAspect;
uniform vec3 uColor;
uniform vec2 uPoint;
uniform float uRadius;
void main() {
  vec2 p = vUv - uPoint;
  p.x *= uAspect;
  o = vec4(texture(uTarget, vUv).xyz + exp(-dot(p, p) / uRadius) * uColor, 1.0);
}`,
  advect: `${HEAD}
uniform sampler2D uVel;
uniform vec2 uTexel;
uniform float uDt;
uniform float uDissipation;
void main() {
  vec2 c = vUv - uDt * texture(uVel, vUv).xy * uTexel;
  o = texture(uVel, c) / (1.0 + uDissipation * uDt);
}`,
  divergence: `${HEAD}
uniform sampler2D uVel;
void main() {
  float L = texture(uVel, vL).x;
  float R = texture(uVel, vR).x;
  float T = texture(uVel, vT).y;
  float B = texture(uVel, vB).y;
  vec2 C = texture(uVel, vUv).xy;
  if (vL.x < 0.0) L = -C.x;
  if (vR.x > 1.0) R = -C.x;
  if (vT.y > 1.0) T = -C.y;
  if (vB.y < 0.0) B = -C.y;
  o = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`,
  clear: `${HEAD}
uniform sampler2D uTex;
uniform float uValue;
void main() {
  o = uValue * texture(uTex, vUv);
}`,
  pressure: `${HEAD}
uniform sampler2D uPressure;
uniform sampler2D uDiv;
void main() {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  float d = texture(uDiv, vUv).x;
  o = vec4((L + R + B + T - d) * 0.25, 0.0, 0.0, 1.0);
}`,
  gradient: `${HEAD}
uniform sampler2D uPressure;
uniform sampler2D uVel;
void main() {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  vec2 v = texture(uVel, vUv).xy - vec2(R - L, T - B) * 0.5;
  o = vec4(v, 0.0, 1.0);
}`,
  // Flow direction picks the colour, flow speed reveals it inside the letters.
  render: `${HEAD}
uniform sampler2D uVel;
uniform sampler2D uMask;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uBase;
uniform vec3 uBaseTop;
uniform float uBaseAlpha;
void main() {
  vec2 v = texture(uVel, vUv).xy;
  float speed = length(v);
  float turn = 0.5 + 0.5 * cos(atan(v.y, v.x + 1e-6) * 2.0);
  vec3 fluid = mix(uColorB, uColorA, turn);
  vec4 m = texture(uMask, vUv);
  float fa = smoothstep(0.02, 0.6, speed) * m.a;
  float fillA = uBaseAlpha * m.a * (1.0 - fa);
  // vUv.y is 1 at the top of the text: dark up top, light concentrated at the very bottom.
  float glow = pow(1.0 - vUv.y, 4.0); // stays near zero until the last stretch
  vec3 base = mix(uBaseTop, uBase, glow);
  o = vec4(fluid * fa + base * fillA, fa + fillA);
}`,
};

export class FluidSim {
  constructor(canvas) {
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    if (!gl) throw new Error("WebGL2 unavailable");
    if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) {
      throw new Error("Float render targets unavailable");
    }

    this.canvas = canvas;
    this.gl = gl;
    this.prev = null;
    this.programs = {};
    for (const name of Object.keys(FRAG)) this.programs[name] = this.createProgram(FRAG[name]);

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.vao = vao;

    this.maskTex = gl.createTexture();
    this.colors = { a: [1, 1, 1], b: [1, 1, 1], base: [0, 0, 0], baseTop: [0, 0, 0], baseAlpha: 1 };
  }

  createProgram(fragSrc) {
    const gl = this.gl;
    const compile = (type, src) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      return shader;
    };
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragSrc));
    gl.bindAttribLocation(program, 0, "aPos");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    const locations = {};
    return {
      program,
      loc: (name) => (locations[name] ??= gl.getUniformLocation(program, name)),
    };
  }

  createTarget(w, h, filter) {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fbo, w, h };
  }

  createDouble(w, h, filter) {
    const pair = {
      read: this.createTarget(w, h, filter),
      write: this.createTarget(w, h, filter),
      swap() {
        [this.read, this.write] = [this.write, this.read];
      },
    };
    return pair;
  }

  freeTargets() {
    const gl = this.gl;
    for (const t of [this.vel?.read, this.vel?.write, this.pressure?.read, this.pressure?.write, this.div]) {
      if (!t) continue;
      gl.deleteTexture(t.tex);
      gl.deleteFramebuffer(t.fbo);
    }
  }

  resize(width, height) {
    const gl = this.gl;
    this.canvas.width = width;
    this.canvas.height = height;
    this.aspect = width / height;
    this.simW = SIM_WIDTH;
    this.simH = Math.max(16, Math.round(SIM_WIDTH / this.aspect));
    this.texel = [1 / this.simW, 1 / this.simH];
    this.freeTargets();
    this.vel = this.createDouble(this.simW, this.simH, gl.LINEAR);
    this.pressure = this.createDouble(this.simW, this.simH, gl.NEAREST);
    this.div = this.createTarget(this.simW, this.simH, gl.NEAREST);
    this.prev = null;
  }

  setMask(maskCanvas) {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.maskTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, maskCanvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  setColors(colors) {
    this.colors = { ...this.colors, ...colors };
  }

  use(name, textures = []) {
    const gl = this.gl;
    const p = this.programs[name];
    gl.useProgram(p.program);
    gl.uniform2f(p.loc("uTexel"), this.texel[0], this.texel[1]);
    textures.forEach(([uniform, tex], unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(p.loc(uniform), unit);
    });
    return p;
  }

  blit(target) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fbo : null);
    gl.viewport(0, 0, target ? target.w : this.canvas.width, target ? target.h : this.canvas.height);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  splat(u, v, vx, vy) {
    const gl = this.gl;
    const p = this.use("splat", [["uTarget", this.vel.read.tex]]);
    gl.uniform1f(p.loc("uAspect"), this.aspect);
    gl.uniform2f(p.loc("uPoint"), u, v);
    gl.uniform3f(p.loc("uColor"), vx, vy, 0);
    gl.uniform1f(p.loc("uRadius"), SPLAT_RADIUS);
    this.blit(this.vel.write);
    this.vel.swap();
  }

  /** Pointer in 0..1 coordinates, origin bottom-left. Injects velocity from the movement delta. */
  pointer(u, v) {
    if (this.prev) {
      let vx = (u - this.prev.u) * this.simW * SPLAT_FORCE;
      let vy = (v - this.prev.v) * this.simH * SPLAT_FORCE;
      const len = Math.hypot(vx, vy);
      if (len > MAX_SPLAT) {
        vx = (vx / len) * MAX_SPLAT;
        vy = (vy / len) * MAX_SPLAT;
      }
      if (len > 1e-4) this.splat(u, v, vx, vy);
    }
    this.prev = { u, v };
  }

  release() {
    this.prev = null;
  }

  /** Advance the simulation. dt is in 60fps frames. */
  step(dt) {
    const gl = this.gl;

    let p = this.use("advect", [["uVel", this.vel.read.tex]]);
    gl.uniform1f(p.loc("uDt"), dt);
    gl.uniform1f(p.loc("uDissipation"), DISSIPATION);
    this.blit(this.vel.write);
    this.vel.swap();

    this.use("divergence", [["uVel", this.vel.read.tex]]);
    this.blit(this.div);

    p = this.use("clear", [["uTex", this.pressure.read.tex]]);
    gl.uniform1f(p.loc("uValue"), PRESSURE_DECAY);
    this.blit(this.pressure.write);
    this.pressure.swap();

    for (let i = 0; i < PRESSURE_ITERATIONS; i++) {
      this.use("pressure", [
        ["uPressure", this.pressure.read.tex],
        ["uDiv", this.div.tex],
      ]);
      this.blit(this.pressure.write);
      this.pressure.swap();
    }

    this.use("gradient", [
      ["uPressure", this.pressure.read.tex],
      ["uVel", this.vel.read.tex],
    ]);
    this.blit(this.vel.write);
    this.vel.swap();
  }

  render() {
    const gl = this.gl;
    const { a, b, base, baseTop, baseAlpha } = this.colors;
    const p = this.use("render", [
      ["uVel", this.vel.read.tex],
      ["uMask", this.maskTex],
    ]);
    gl.uniform3f(p.loc("uColorA"), a[0], a[1], a[2]);
    gl.uniform3f(p.loc("uColorB"), b[0], b[1], b[2]);
    gl.uniform3f(p.loc("uBase"), base[0], base[1], base[2]);
    gl.uniform3f(p.loc("uBaseTop"), baseTop[0], baseTop[1], baseTop[2]);
    gl.uniform1f(p.loc("uBaseAlpha"), baseAlpha);
    this.blit(null);
  }

  dispose() {
    this.freeTargets();
    this.gl.deleteTexture(this.maskTex);
  }
}
