// =========================================================================
// EDULWEISS STUDIO — RICKS CLIPS 2D-IN-3D WEBGL PIPELINE v2
// 5-Pass Post Pipeline: Main -> World Normal/Depth (skip NOINK) ->
// Anti-Aliased Silhouette & Crease Ink -> Thin-Lens DOF Bokeh ->
// Filmic Color Grade (Sat/Contrast/Warm-Cool Split/Vignette/Flash)
// + Two-Tone Cel Shader + Lit 2D Stick-Capsule & Mosquito Cards +
// Volumetric Light Cones + GLB Auto-Toon Spawner
// =========================================================================
(function (global) {
  'use strict';

  const NOINK = 3;

  function setNoInk(obj) {
    if (!obj) return obj;
    obj.traverse((child) => {
      child.layers.set(NOINK);
    });
    return obj;
  }

  // -----------------------------------------------------------------------
  // 1. PROCEDURAL PAINTED TEXTURE GENERATOR (ZERO EXTERNAL ASSETS)
  // -----------------------------------------------------------------------
  const texCache = new Map();

  function makeTex(type, opts = {}) {
    const key = `${type}_${JSON.stringify(opts)}`;
    if (texCache.has(key)) return texCache.get(key);

    const size = opts.size || 512;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    const base = opts.color || '#cbd5e1';
    const accent = opts.accent || '#94a3b8';
    const grout = opts.grout || '#334155';

    let seed = opts.seed || 1337;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);

    if (type === 'tile' || type === 'subway_tile') {
      const cols = opts.cols || (type === 'subway_tile' ? 4 : 6);
      const rows = opts.rows || (type === 'subway_tile' ? 8 : 6);
      const tw = size / cols;
      const th = size / rows;
      for (let r = 0; r < rows; r++) {
        const off = (type === 'subway_tile' && r % 2 === 1) ? tw * 0.5 : 0;
        for (let col = -1; col <= cols; col++) {
          const x = col * tw + off;
          const y = r * th;
          const v = (rnd() - 0.5) * 18;
          ctx.fillStyle = base;
          ctx.fillRect(x, y, tw, th);
          ctx.fillStyle = v > 0 ? `rgba(255,255,255,${v / 210})` : `rgba(18,12,35,${-v / 170})`;
          ctx.fillRect(x + 2, y + 2, tw - 4, th - 4);
          ctx.fillStyle = 'rgba(255,255,255,0.14)';
          ctx.fillRect(x + 2, y + 2, tw - 4, 3);
          ctx.strokeStyle = grout;
          ctx.lineWidth = Math.max(2, size * 0.006);
          ctx.strokeRect(x, y, tw, th);
        }
      }
    } else if (type === 'wood') {
      const planks = opts.planks || 8;
      const ph = size / planks;
      for (let i = 0; i < planks; i++) {
        const y = i * ph;
        ctx.fillStyle = i % 2 === 0 ? base : accent;
        ctx.fillRect(0, y, size, ph);
        for (let g = 0; g < 18; g++) {
          ctx.strokeStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(28,16,38,0.14)';
          ctx.lineWidth = 1 + rnd() * 2.5;
          ctx.beginPath();
          const gy = y + rnd() * ph;
          ctx.moveTo(0, gy);
          ctx.bezierCurveTo(size * 0.3, gy + (rnd() - 0.5) * 6, size * 0.7, gy + (rnd() - 0.5) * 6, size, gy);
          ctx.stroke();
        }
        ctx.strokeStyle = grout;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(size, y);
        ctx.stroke();
        const jx = (0.18 + rnd() * 0.64) * size;
        ctx.beginPath();
        ctx.moveTo(jx, y);
        ctx.lineTo(jx, y + ph);
        ctx.stroke();
      }
    } else if (type === 'concrete' || type === 'plaster' || type === 'asphalt') {
      const blotches = type === 'asphalt' ? 460 : 220;
      for (let i = 0; i < blotches; i++) {
        const x = rnd() * size;
        const y = rnd() * size;
        const r = (type === 'asphalt' ? 2 : 12) + rnd() * (type === 'asphalt' ? 9 : 46);
        ctx.fillStyle = rnd() > 0.5
          ? `rgba(255,255,255,${0.035 + rnd() * 0.055})`
          : `rgba(18,12,34,${0.045 + rnd() * 0.085})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (type === 'plaster' && opts.wainscot !== false) {
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        ctx.fillRect(0, size * 0.78, size, 10);
        ctx.fillStyle = 'rgba(0,0,0,0.06)';
        ctx.fillRect(0, size * 0.78 + 10, size, size * 0.22);
      }
      if (type === 'concrete') {
        ctx.strokeStyle = 'rgba(20,14,36,0.18)';
        ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, size - 2, size - 2);
        ctx.beginPath();
        ctx.moveTo(0, size * 0.5);
        ctx.lineTo(size, size * 0.5);
        ctx.stroke();
      }
      if (type === 'asphalt' && opts.stripe) {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(size * 0.46, size * 0.1, size * 0.08, size * 0.8);
      }
    } else if (type === 'brick') {
      const rows = 10;
      const cols = 5;
      const bw = size / cols;
      const bh = size / rows;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (bw * 0.5);
        for (let col = -1; col <= cols; col++) {
          const x = col * bw + off;
          const y = r * bh;
          ctx.fillStyle = rnd() > 0.45 ? base : accent;
          ctx.fillRect(x + 2, y + 2, bw - 4, bh - 4);
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.fillRect(x + 2, y + 2, bw - 4, 4);
          ctx.strokeStyle = grout;
          ctx.lineWidth = 3;
          ctx.strokeRect(x, y, bw, bh);
        }
      }
    } else if (type === 'roof') {
      const rows = 8;
      const cols = 6;
      const rh = size / rows;
      const cw = size / cols;
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          ctx.fillStyle = rnd() > 0.5 ? base : accent;
          ctx.beginPath();
          ctx.roundRect(col * cw + 2, r * rh + 2, cw - 4, rh - 2, [0, 0, 12, 12]);
          ctx.fill();
          ctx.strokeStyle = grout;
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }
    } else if (type === 'quilt') {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      const step = size / 8;
      for (let i = -size; i < size * 2; i += step) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + size, size); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(i + size, 0); ctx.lineTo(i, size); ctx.stroke();
      }
    } else if (type === 'rug') {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 18;
      ctx.strokeRect(28, 28, size - 56, size - 56);
      ctx.fillStyle = grout;
      ctx.beginPath();
      ctx.moveTo(size / 2, 86); ctx.lineTo(size - 86, size / 2);
      ctx.lineTo(size / 2, size - 86); ctx.lineTo(86, size / 2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.moveTo(size / 2, 152); ctx.lineTo(size - 152, size / 2);
      ctx.lineTo(size / 2, size - 152); ctx.lineTo(152, size / 2);
      ctx.closePath(); ctx.fill();
    } else if (type === 'grass') {
      for (let i = 0; i < 320; i++) {
        const x = rnd() * size, y = rnd() * size;
        ctx.strokeStyle = rnd() > 0.5 ? accent : 'rgba(255,255,255,0.1)';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rnd() - 0.5) * 14, y - 10 - rnd() * 14); ctx.stroke();
      }
    } else if (type === 'checkered') {
      const n = opts.cells || 6;
      const s = size / n;
      for (let r = 0; r < n; r++) {
        for (let col = 0; col < n; col++) {
          ctx.fillStyle = (r + col) % 2 === 0 ? base : accent;
          ctx.fillRect(col * s, r * s, s, s);
        }
      }
    }

    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(20,12,36,0.04)';
      ctx.fillRect(rnd() * size, rnd() * size, 12 + rnd() * 40, 2 + rnd() * 5);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    if (opts.repeat) tex.repeat.set(opts.repeat[0], opts.repeat[1]);
    texCache.set(key, tex);
    return tex;
  }

  // -----------------------------------------------------------------------
  // 2. UPGRADED TWO-TONE CEL SHADER (PRESERVES SHADOW MAPS & MULTI-LIGHTS!)
  // -----------------------------------------------------------------------
  function toonMat(opts = {}) {
    const mat = new THREE.MeshLambertMaterial({
      color: opts.color !== undefined ? opts.color : 0xffffff,
      map: opts.map || (opts.texType ? makeTex(opts.texType, opts.texOpts || {}) : null),
      emissive: opts.emissive !== undefined ? opts.emissive : 0x000000,
      emissiveIntensity: opts.emissiveIntensity !== undefined ? opts.emissiveIntensity : 1.0,
      side: opts.side !== undefined ? opts.side : THREE.FrontSide,
      transparent: !!opts.transparent,
      opacity: opts.opacity !== undefined ? opts.opacity : 1.0
    });

    const litCol = new THREE.Vector3(...(opts.litCol || [1.26, 1.18, 1.06]));
    const shadeCol = new THREE.Vector3(...(opts.shadeCol || [0.34, 0.31, 0.48]));
    const shadeLift = new THREE.Vector3(...(opts.shadeLift || [0.04, 0.03, 0.09]));
    const rimStrength = opts.rimStrength !== undefined ? opts.rimStrength : 0.22;
    const rimCol = new THREE.Vector3(...(opts.rimCol || [1.0, 0.90, 0.72]));

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uLitCol = { value: litCol };
      shader.uniforms.uShadeCol = { value: shadeCol };
      shader.uniforms.uShadeLift = { value: shadeLift };
      shader.uniforms.uRimStrength = { value: rimStrength };
      shader.uniforms.uRimCol = { value: rimCol };
      shader.fragmentShader =
        `uniform vec3 uLitCol;\nuniform vec3 uShadeCol;\nuniform vec3 uShadeLift;\nuniform float uRimStrength;\nuniform vec3 uRimCol;\n` +
        shader.fragmentShader.replace(
          '#include <lights_fragment_end>',
          `#include <lights_fragment_end>
           vec3 dDiff = reflectedLight.directDiffuse;
           float lumDir = dot(dDiff, vec3(0.299, 0.587, 0.114));
           float celStep = smoothstep(0.14, 0.32, lumDir);
           vec3 lightHue = lumDir > 0.001 ? clamp(dDiff / max(lumDir, 0.08), 0.75, 1.45) : vec3(1.0);
           vec3 celTint = mix(uShadeCol, uLitCol * mix(vec3(1.0), lightHue, 0.45), celStep);
           vec3 rim = uRimCol * pow(1.0 - max(dot(normalize(vNormal), vec3(0.0, 0.0, 1.0)), 0.0), 2.8) * uRimStrength * (0.35 + 0.65 * celStep);
           reflectedLight.directDiffuse = diffuseColor.rgb * celTint * 0.78 + uShadeLift * (1.0 - celStep) + rim;
           reflectedLight.indirectDiffuse *= 0.55;
          `
        );
    };
    mat.customProgramCacheKey = () => `edl_toon_v2_${litCol.toArray().join('_')}_${shadeCol.toArray().join('_')}_${rimStrength}`;
    return mat;
  }

  // -----------------------------------------------------------------------
  // 3. UPGRADED LIT 2D CHARACTER CARD SHADER (SCENE-AWARE LIGHTING + RIM!)
  // -----------------------------------------------------------------------
  function cardMat(texture, opts = {}) {
    const tint = new THREE.Color(opts.tint || '#ffffff');
    const shadeCol = new THREE.Color(opts.shadeCol || '#b8b0d4');
    const rimCol = new THREE.Color(opts.rimCol || '#ffe8b8');
    const shadeFloor = opts.shadeFloor !== undefined ? opts.shadeFloor : 0.80;
    const rimStrength = opts.rimStrength !== undefined ? opts.rimStrength : 0.12;
    const sunDir = opts.sunDir !== undefined ? opts.sunDir : 0.42;
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      alphaTest: 0.38,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: texture },
        uTint: { value: tint },
        uShadeCol: { value: shadeCol },
        uRimCol: { value: rimCol },
        uShadeFloor: { value: shadeFloor },
        uRimStrength: { value: rimStrength },
        uSunDir: { value: sunDir }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform vec3 uTint;
        uniform vec3 uShadeCol;
        uniform vec3 uRimCol;
        uniform float uShadeFloor;
        uniform float uRimStrength;
        uniform float uSunDir;
        varying vec2 vUv;
        void main() {
          vec4 tex = texture2D(uMap, vUv);
          if (tex.a < 0.38) discard;
          float grad = clamp(0.5 + (vUv.x - 0.5) * uSunDir * 0.72 + (vUv.y - 0.35) * 0.22, 0.0, 1.0);
          vec3 litCol = mix(uShadeCol * uShadeFloor, uTint * 1.05, smoothstep(0.18, 0.72, grad));
          float edgeRim = smoothstep(0.52, 0.96, abs(vUv.x - 0.5) * 2.0) * uRimStrength;
          vec3 finalCol = tex.rgb * litCol + uRimCol * edgeRim * (0.25 + 0.75 * tex.rgb);
          gl_FragColor = vec4(finalCol, tex.a);
        }
      `
    });
  }

  // -----------------------------------------------------------------------
  // 4. VOLUMETRIC LIGHT CONE & CONTACT SHADOW HELPERS (NOINK LAYER!)
  // -----------------------------------------------------------------------
  function createLightCone(opts = {}) {
    const topR = opts.topRadius !== undefined ? opts.topRadius : 0.15;
    const botR = opts.bottomRadius !== undefined ? opts.bottomRadius : 1.65;
    const h = opts.height !== undefined ? opts.height : 3.8;
    const col = new THREE.Color(opts.color || '#ffe599');
    const opacity = opts.opacity !== undefined ? opts.opacity : 0.24;

    const geo = new THREE.CylinderGeometry(topR, botR, h, 24, 1, true);
    geo.translate(0, -h * 0.5, 0);

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: col },
        uOpacity: { value: opacity }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNorm;
        varying vec3 vView;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNorm = normalize(normalMatrix * normal);
          vView = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        varying vec3 vNorm;
        varying vec3 vView;
        void main() {
          float fadeLen = smoothstep(0.0, 0.78, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
          float fres = pow(abs(dot(vNorm, vView)), 1.5);
          float a = fadeLen * fres * uOpacity;
          gl_FragColor = vec4(uColor * a, a);
        }
      `
    });
    const mesh = new THREE.Mesh(geo, mat);
    setNoInk(mesh);
    return {
      mesh,
      setOpacity: (v) => { mat.uniforms.uOpacity.value = v; },
      setColor: (hex) => { mat.uniforms.uColor.value.set(hex); }
    };
  }

  function createContactShadow(radius = 0.65, opacity = 0.36) {
    const tex = makeTex('concrete', { size: 128, color: '#ffffff' });
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 6, 64, 64, 62);
    gr.addColorStop(0, `rgba(10, 6, 18, ${opacity})`);
    gr.addColorStop(0.6, `rgba(10, 6, 18, ${opacity * 0.45})`);
    gr.addColorStop(1, 'rgba(10, 6, 18, 0.0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    const shTex = new THREE.CanvasTexture(c);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(radius * 2, radius * 2),
      new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.02;
    setNoInk(m);
    return m;
  }

  // -----------------------------------------------------------------------
  // 5. RICKS CLIPS 2D-IN-3D STICK-CAPSULE CHARACTER ENGINE v2
  // -----------------------------------------------------------------------
  function drawBeanPath(ctx, cx, cy, rx, ry) {
    ctx.beginPath();
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const exp = sa < 0 ? 1.82 : 2.22;
      const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 2 / exp);
      const sy = Math.sign(sa) * Math.pow(Math.abs(sa), 2 / exp);
      const taper = 1.0 - 0.07 * Math.max(0, sa);
      const x = cx + sx * rx * taper;
      const y = cy + sy * ry;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function createStickCapsule(cfg = {}) {
    const W = 512, H = 768;
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;

    const inkCol = cfg.ink || '#1d1424';
    const headCol = cfg.headColor || '#faf6f0';
    const headShade = cfg.headShade || '#d8d0e2';
    const outfitCol = cfg.outfit || '#189678';
    const outfitShade = cfg.outfitShade || '#0e614e';
    const accentCol = cfg.accent || '#7c3aed';
    const hairCol = cfg.hairColor || '#26202f';
    const style = cfg.style || 'hoodie'; // hoodie, jacket, sweater, koko_sarung
    const propItem = cfg.prop || 'none'; // none, sling, glasses, beanie, headphones, peci, hair

    let lastKey = '';

    function redraw(pose = {}) {
      const expr = pose.expr || 'deadpan';
      const walk = pose.walk || 0;
      const talk = pose.talk || 0;
      const blink = !!pose.blink;
      const lookX = pose.lookX || 0;
      const lookY = pose.lookY || 0;
      const arms = pose.arms || 'custom';
      const armL = pose.armL !== undefined ? pose.armL : 0.2;
      const armR = pose.armR !== undefined ? pose.armR : -0.2;
      const lean = pose.lean || 0;
      const sweat = !!pose.sweat;
      const vein = !!pose.vein;
      const flashlight = !!pose.flashlight;
      const sqX = pose.squishX !== undefined ? pose.squishX : 1;
      const sqY = pose.squishY !== undefined ? pose.squishY : 1;

      const key = `${expr}|${walk.toFixed(2)}|${talk.toFixed(1)}|${blink}|${lookX.toFixed(1)}|${lookY.toFixed(1)}|${arms}|${armL.toFixed(2)}|${armR.toFixed(2)}|${lean.toFixed(2)}|${sweat}|${vein}|${flashlight}|${sqX.toFixed(2)}|${sqY.toFixed(2)}`;
      if (key === lastKey) return;
      lastKey = key;

      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.translate(W * 0.5, H * 0.87);
      ctx.rotate(lean);
      ctx.scale(sqX, sqY);

      const bob = Math.abs(Math.sin(walk)) * 8;
      const legSwing = Math.sin(walk) * 28;

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = inkCol;
      ctx.lineWidth = 14;

      // Stick legs + shoes
      const spread = arms === 'powerup' ? 42 : 28;
      ctx.beginPath();
      ctx.moveTo(-spread, -152 - bob);
      ctx.quadraticCurveTo(-spread - 8 - legSwing * 0.4, -75, -spread - legSwing, -10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(spread, -152 - bob);
      ctx.quadraticCurveTo(spread + 8 + legSwing * 0.4, -75, spread + legSwing, -10);
      ctx.stroke();
      ctx.fillStyle = '#252c3f'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.ellipse(-spread - legSwing - 8, -4, 24, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(spread + legSwing + 8, -4, 24, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Stick arms
      const drawArm = (side, angle, palmGlow = false) => {
        const sx = side * 66;
        const sy = -288 - bob;
        const ex = sx + Math.sin(angle) * 105 + side * 24;
        const ey = sy + Math.cos(angle) * 105;
        ctx.strokeStyle = inkCol;
        ctx.lineWidth = 13.5;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo((sx + ex) * 0.5 + side * 14, (sy + ey) * 0.5 + 8, ex, ey);
        ctx.stroke();
        if (palmGlow) {
          ctx.fillStyle = 'rgba(255, 72, 108, 0.48)';
          ctx.beginPath(); ctx.arc(ex, ey, 38, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fff5c2'; ctx.strokeStyle = inkCol; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.arc(ex, ey, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          ctx.fillStyle = inkCol;
          ctx.beginPath(); ctx.arc(ex, ey, 11, 0, Math.PI * 2); ctx.fill();
        }
        return { x: ex, y: ey };
      };

      if (arms === 'wave') {
        drawArm(-1, -2.2 + Math.sin(walk * 3) * 0.25);
        drawArm(1, 2.2 - Math.sin(walk * 3) * 0.25);
      } else if (arms === 'throw') {
        drawArm(-1, -0.5);
        drawArm(1, 2.35);
      } else if (arms === 'powerup') {
        drawArm(-1, -0.8);
        drawArm(1, 2.45, true);
      } else if (arms === 'slap') {
        drawArm(-1, -1.5);
        drawArm(1, 1.55, true);
      } else if (arms === 'flashlight') {
        drawArm(-1, -0.25);
        const hand = drawArm(1, 1.15);
        if (flashlight) {
          ctx.save();
          ctx.translate(hand.x, hand.y);
          ctx.rotate(-0.2);
          ctx.fillStyle = '#334155'; ctx.strokeStyle = inkCol; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.roundRect(-14, -12, 46, 24, 6); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath(); ctx.ellipse(32, 0, 7, 13, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      } else {
        drawArm(-1, armL);
        drawArm(1, armR);
      }

      // Capsule torso
      const ty = -336 - bob;
      const tw = 148, th = 194;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-tw * 0.5, ty, tw, th, [68, 68, 36, 36]);
      ctx.fillStyle = outfitCol;
      ctx.fill();
      ctx.clip();

      if (style === 'koko_sarung') {
        // Checkered green-navy Indonesian sarung on bottom half
        ctx.fillStyle = '#255f52';
        ctx.fillRect(-tw, ty + 88, tw * 2, th);
        ctx.strokeStyle = 'rgba(220,245,220,0.26)';
        ctx.lineWidth = 6;
        for (let x = -72; x <= 72; x += 28) { ctx.beginPath(); ctx.moveTo(x, ty + 88); ctx.lineTo(x, ty + th); ctx.stroke(); }
        for (let y = ty + 108; y < ty + th; y += 26) { ctx.beginPath(); ctx.moveTo(-tw, y); ctx.lineTo(tw, y); ctx.stroke(); }
        ctx.strokeStyle = inkCol; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(-tw, ty + 88); ctx.lineTo(tw, ty + 88); ctx.stroke();
        // Koko center placket
        ctx.beginPath(); ctx.moveTo(0, ty + 8); ctx.lineTo(0, ty + 88); ctx.stroke();
      } else {
        ctx.fillStyle = outfitShade;
        ctx.beginPath();
        ctx.ellipse(tw * 0.44, ty + th * 0.55, tw * 0.36, th * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      if (style === 'hoodie') {
        ctx.fillStyle = 'rgba(0,0,0,0.16)';
        ctx.beginPath(); ctx.roundRect(-42, ty + 114, 84, 48, 14); ctx.fill();
        ctx.strokeStyle = '#f1f5f9'; ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(-16, ty + 24); ctx.lineTo(-18, ty + 78);
        ctx.moveTo(16, ty + 24); ctx.lineTo(18, ty + 74);
        ctx.stroke();
      } else if (style === 'jacket') {
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath(); ctx.moveTo(-24, ty + 8); ctx.lineTo(24, ty + 8); ctx.lineTo(0, ty + 88); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = inkCol; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(0, ty + 84); ctx.lineTo(0, ty + th); ctx.stroke();
      } else if (style === 'sweater') {
        ctx.fillStyle = accentCol;
        ctx.fillRect(-tw, ty + 62, tw * 2, 26);
      }

      if (propItem === 'sling') {
        ctx.strokeStyle = accentCol; ctx.lineWidth = 18;
        ctx.beginPath(); ctx.moveTo(-64, ty + 16); ctx.lineTo(66, ty + 158); ctx.stroke();
        ctx.strokeStyle = inkCol; ctx.lineWidth = 4; ctx.stroke();
      }
      ctx.restore();

      ctx.beginPath();
      ctx.roundRect(-tw * 0.5, ty, tw, th, [68, 68, 36, 36]);
      ctx.strokeStyle = inkCol; ctx.lineWidth = 13.5; ctx.stroke();

      // Superellipse Bean Head
      const hy = -444 - bob;
      const rx = 114, ry = 104;

      ctx.save();
      drawBeanPath(ctx, 0, hy, rx, ry);
      ctx.fillStyle = headCol;
      ctx.fill();
      ctx.clip();

      ctx.fillStyle = headShade;
      ctx.beginPath(); ctx.arc(40, hy + 28, rx * 0.96, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = headCol;
      ctx.beginPath(); ctx.arc(-10, hy - 14, rx * 0.94, 0, Math.PI * 2); ctx.fill();

      // Clean smooth parted hair bangs tucked inside head outline
      if (propItem === 'hair' || propItem === 'sling' || propItem === 'none') {
        ctx.fillStyle = hairCol;
        ctx.beginPath();
        ctx.moveTo(-rx - 10, hy - 26);
        ctx.quadraticCurveTo(-55, hy - ry - 18, 0, hy - ry - 12);
        ctx.quadraticCurveTo(55, hy - ry - 18, rx + 10, hy - 26);
        ctx.quadraticCurveTo(72, hy - 62, 32, hy - 44);
        ctx.quadraticCurveTo(4, hy - 68, -22, hy - 42);
        ctx.quadraticCurveTo(-66, hy - 60, -rx - 10, hy - 26);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      drawBeanPath(ctx, 0, hy, rx, ry);
      ctx.strokeStyle = inkCol; ctx.lineWidth = 14; ctx.stroke();

      // Expressive Rick's Clips Face
      const fx = lookX * 14;
      const fy = hy + 10 + lookY * 10;

      if (expr === 'sleep') {
        ctx.strokeStyle = inkCol; ctx.lineWidth = 7.5;
        ctx.beginPath(); ctx.arc(fx - 32, fy + 2, 18, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        ctx.beginPath(); ctx.arc(fx + 32, fy + 2, 18, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      } else if (expr === 'relief') {
        ctx.strokeStyle = inkCol; ctx.lineWidth = 7.5;
        ctx.beginPath(); ctx.arc(fx - 32, fy + 2, 18, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(fx + 32, fy + 2, 18, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      } else if (blink) {
        ctx.strokeStyle = inkCol; ctx.lineWidth = 7.5;
        ctx.beginPath();
        ctx.moveTo(fx - 48, fy - 4); ctx.lineTo(fx - 16, fy - 4);
        ctx.moveTo(fx + 16, fy - 4); ctx.lineTo(fx + 48, fy - 4);
        ctx.stroke();
      } else if (expr === 'focus') {
        // Intense crimson-gold anime power-up eyes
        [-32, 32].forEach((ex, idx) => {
          const dir = idx === 0 ? 1 : -1;
          ctx.fillStyle = '#ff3658'; ctx.strokeStyle = inkCol; ctx.lineWidth = 6.5;
          ctx.beginPath();
          ctx.moveTo(fx + ex - 22 * dir, fy - 12);
          ctx.lineTo(fx + ex + 20 * dir, fy - 2);
          ctx.lineTo(fx + ex + 10 * dir, fy + 16);
          ctx.lineTo(fx + ex - 18 * dir, fy + 10);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#fff5b8';
          ctx.beginPath(); ctx.arc(fx + ex, fy + 2, 5.5, 0, Math.PI * 2); ctx.fill();
        });
      } else if (expr === 'shock' || expr === 'worried' || expr === 'annoyed') {
        if (expr === 'annoyed') {
          ctx.strokeStyle = 'rgba(90,72,115,0.45)'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(fx - 32, fy + 12, 18, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
          ctx.beginPath(); ctx.arc(fx + 32, fy + 12, 18, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        }
        [-32, 32].forEach((ex) => {
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = inkCol; ctx.lineWidth = 6.5;
          ctx.beginPath(); ctx.arc(fx + ex, fy - 4, expr === 'shock' ? 23 : 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = inkCol;
          ctx.beginPath(); ctx.arc(fx + ex + lookX * 4, fy - 4 + lookY * 3, expr === 'shock' ? 5.5 : 7, 0, Math.PI * 2); ctx.fill();
        });
        if (expr === 'annoyed') {
          ctx.strokeStyle = inkCol; ctx.lineWidth = 8;
          ctx.beginPath();
          ctx.moveTo(fx - 52, fy - 28); ctx.lineTo(fx - 14, fy - 16);
          ctx.moveTo(fx + 52, fy - 28); ctx.lineTo(fx + 14, fy - 16);
          ctx.stroke();
        } else if (expr === 'worried') {
          ctx.strokeStyle = inkCol; ctx.lineWidth = 6.5;
          ctx.beginPath();
          ctx.moveTo(fx - 48, fy - 26); ctx.lineTo(fx - 16, fy - 36);
          ctx.moveTo(fx + 48, fy - 26); ctx.lineTo(fx + 16, fy - 36);
          ctx.stroke();
        }
      } else if (expr === 'deadpan' || expr === 'squint') {
        [-30, 30].forEach((ex) => {
          ctx.fillStyle = inkCol;
          ctx.beginPath(); ctx.ellipse(fx + ex, fy - 1, 10.5, 7, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = inkCol; ctx.lineWidth = 7;
          ctx.beginPath(); ctx.moveTo(fx + ex - 19, fy - 12); ctx.lineTo(fx + ex + 19, fy - 12); ctx.stroke();
        });
      } else {
        [-30, 30].forEach((ex) => {
          ctx.fillStyle = inkCol;
          ctx.beginPath(); ctx.ellipse(fx + ex, fy - 5, 9.5, 13, 0, 0, Math.PI * 2); ctx.fill();
        });
      }

      if (propItem === 'glasses') {
        ctx.strokeStyle = inkCol; ctx.lineWidth = 5.5;
        ctx.strokeRect(fx - 56, fy - 24, 46, 32);
        ctx.strokeRect(fx + 10, fy - 24, 46, 32);
        ctx.beginPath(); ctx.moveTo(fx - 10, fy - 10); ctx.lineTo(fx + 10, fy - 10); ctx.stroke();
      }

      // Optional Bapak-bapak mustache (Pak RT)
      if (cfg.mustache) {
        ctx.fillStyle = '#201e26';
        ctx.beginPath();
        ctx.moveTo(fx, fy + 22);
        ctx.quadraticCurveTo(fx - 34, fy + 16, fx - 44, fy + 40);
        ctx.quadraticCurveTo(fx - 16, fy + 34, fx, fy + 34);
        ctx.quadraticCurveTo(fx + 16, fy + 34, fx + 44, fy + 40);
        ctx.quadraticCurveTo(fx + 34, fy + 16, fx, fy + 22);
        ctx.fill();
      }

      // Mouth
      const my = fy + (cfg.mustache ? 48 : 38);
      ctx.strokeStyle = inkCol; ctx.fillStyle = inkCol; ctx.lineWidth = 7.5;
      if (expr === 'focus') {
        ctx.fillStyle = '#ffffff'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.roundRect(fx - 32, my - 10, 64, 24, 8); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(fx - 32, my + 2); ctx.lineTo(fx + 32, my + 2);
        ctx.moveTo(fx - 10, my - 10); ctx.lineTo(fx - 10, my + 14);
        ctx.moveTo(fx + 10, my - 10); ctx.lineTo(fx + 10, my + 14); ctx.stroke();
      } else if (talk > 0.25) {
        ctx.beginPath(); ctx.ellipse(fx, my, 18, 7 + talk * 16, 0, 0, Math.PI * 2); ctx.fill();
      } else if (expr === 'shock') {
        ctx.beginPath(); ctx.ellipse(fx, my + 2, 16, 22, 0, 0, Math.PI * 2); ctx.fill();
      } else if (expr === 'sleep') {
        ctx.fillStyle = '#381e2c';
        ctx.beginPath(); ctx.ellipse(fx, my, 11, 8, 0, 0, Math.PI * 2); ctx.fill();
      } else if (expr === 'worried' || expr === 'annoyed') {
        ctx.beginPath(); ctx.arc(fx, my + 16, 18, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
      } else if (expr === 'smug' || expr === 'relief') {
        ctx.beginPath(); ctx.arc(fx, my - 6, 22, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(fx - 20, my); ctx.lineTo(fx + 20, my); ctx.stroke();
      }

      // Anger Vein (💢)
      if (vein) {
        ctx.save(); ctx.translate(66, hy - 58);
        ctx.strokeStyle = '#e63946'; ctx.lineWidth = 7.5;
        ctx.beginPath();
        ctx.arc(-11, -11, 11, 0, 0.5 * Math.PI);
        ctx.moveTo(11, -22); ctx.arc(11, -11, 11, 0.5 * Math.PI, Math.PI);
        ctx.moveTo(-11, 22); ctx.arc(-11, 11, 11, -0.5 * Math.PI, 0);
        ctx.moveTo(22, 11); ctx.arc(11, 11, 11, Math.PI, 1.5 * Math.PI);
        ctx.stroke(); ctx.restore();
      }

      if (sweat) {
        ctx.fillStyle = '#7dd3fc'; ctx.strokeStyle = inkCol; ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(-78, hy - 52);
        ctx.quadraticCurveTo(-56, hy - 14, -78, hy - 4);
        ctx.quadraticCurveTo(-100, hy - 14, -78, hy - 52);
        ctx.fill(); ctx.stroke();
      }

      // Headgear: Indonesian Black Velvet Peci / Beanie / Headphones
      if (propItem === 'peci') {
        ctx.fillStyle = '#181620'; ctx.strokeStyle = inkCol; ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(-98, hy - 46);
        ctx.lineTo(-86, hy - 134);
        ctx.quadraticCurveTo(0, hy - 148, 86, hy - 134);
        ctx.lineTo(98, hy - 46);
        ctx.quadraticCurveTo(0, hy - 62, -98, hy - 46);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(-66, hy - 122, 22, 58);
      } else if (propItem === 'beanie') {
        ctx.fillStyle = accentCol; ctx.strokeStyle = inkCol; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(0, hy - 22, rx * 0.96, Math.PI * 1.06, Math.PI * 1.94); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(-rx * 0.98, hy - 52, rx * 1.96, 26, 12); ctx.fill(); ctx.stroke();
      } else if (propItem === 'headphones') {
        ctx.strokeStyle = inkCol; ctx.lineWidth = 12;
        ctx.beginPath(); ctx.arc(0, hy - 8, rx + 8, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
        ctx.fillStyle = accentCol; ctx.lineWidth = 7;
        [-rx - 6, rx + 6].forEach((hxp) => {
          ctx.beginPath(); ctx.roundRect(hxp - 14, hy - 24, 28, 48, 12); ctx.fill(); ctx.stroke();
        });
      }

      ctx.restore();
      tex.needsUpdate = true;
    }

    redraw({});

    const h = cfg.height || 2.15;
    const w = h * (W / H);
    const mat = cardMat(tex, { tint: cfg.tint || '#ffffff', shadeFloor: cfg.shadeFloor !== undefined ? cfg.shadeFloor : 0.84 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.y = h * 0.44;
    mesh.layers.set(NOINK);

    const shadowDisc = createContactShadow(w * 0.36, 0.38);
    const group = new THREE.Group();
    group.add(mesh);
    group.add(shadowDisc);

    return {
      group,
      mesh,
      mat,
      setPose: redraw,
      setTint: (hex) => { mat.uniforms.uTint.value.set(hex); },
      setLighting: (opts = {}) => {
        if (opts.tint) mat.uniforms.uTint.value.set(opts.tint);
        if (opts.shadeCol) mat.uniforms.uShadeCol.value.set(opts.shadeCol);
        if (opts.rimCol) mat.uniforms.uRimCol.value.set(opts.rimCol);
        if (opts.shadeFloor !== undefined) mat.uniforms.uShadeFloor.value = opts.shadeFloor;
        if (opts.rimStrength !== undefined) mat.uniforms.uRimStrength.value = opts.rimStrength;
        if (opts.sunDir !== undefined) mat.uniforms.uSunDir.value = opts.sunDir;
      },
      faceCamera: (cam) => {
        mesh.lookAt(cam.position.x, group.position.y + mesh.position.y, cam.position.z);
      }
    };
  }

  // Lit 2D-in-3D Mosquito Character Card
  function createMosquitoCard(cfg = {}) {
    const S = 256;
    const c = document.createElement('canvas');
    c.width = S; c.height = S;
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;

    let lastStep = -1;
    function setPose(opts = {}) {
      const t = opts.t || 0;
      const landed = !!opts.landed;
      const step = Math.floor(t * 24) * 2 + (landed ? 1 : 0);
      if (step === lastStep) return;
      lastStep = step;

      ctx.clearRect(0, 0, S, S);
      ctx.save();
      ctx.translate(S * 0.5, S * 0.54);
      const wf = landed ? 0.1 : Math.sin(t * 80);

      // Wings
      ctx.fillStyle = 'rgba(232,244,255,0.82)'; ctx.strokeStyle = '#181222'; ctx.lineWidth = 5;
      ctx.save(); ctx.translate(-8, -14); ctx.rotate(-0.55 + wf * 0.65);
      ctx.beginPath(); ctx.ellipse(-18, -28, 13, 34, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(10, -14); ctx.rotate(0.45 - wf * 0.65);
      ctx.beginPath(); ctx.ellipse(18, -28, 13, 34, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();

      // Legs
      ctx.strokeStyle = '#181222'; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-12, 16); ctx.lineTo(-32, 42);
      ctx.moveTo(0, 18); ctx.lineTo(-4, 46);
      ctx.moveTo(14, 16); ctx.lineTo(36, 42);
      ctx.stroke();

      // Striped body
      ctx.fillStyle = '#25222e'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(-28, 8, 30, 16, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-34, -5); ctx.lineTo(-34, 21); ctx.moveTo(-18, -5); ctx.lineTo(-18, 21); ctx.stroke();

      // Head + Needle proboscis
      ctx.fillStyle = '#332d3d'; ctx.strokeStyle = '#181222'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(16, 0, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(38, 6); ctx.lineTo(74, 18); ctx.stroke();

      // Smug cheeky eye & smirk
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(22, -5, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#181222';
      ctx.beginPath(); ctx.arc(24, -5, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(10, -19); ctx.lineTo(34, -12); ctx.stroke();
      ctx.beginPath(); ctx.arc(18, 8, 9, 0.1 * Math.PI, 0.85 * Math.PI); ctx.stroke();

      ctx.restore();
      tex.needsUpdate = true;
    }

    setPose({});
    const size = cfg.size || 0.55;
    const mat = cardMat(tex, { tint: '#ffffff', shadeFloor: 0.92, rimStrength: 0.25 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
    mesh.layers.set(NOINK);
    return {
      mesh,
      setPose,
      faceCamera: (cam) => mesh.lookAt(cam.position)
    };
  }

  // -----------------------------------------------------------------------
  // 6. AUTO-TOON GLB SPAWNER (WORKS WITH STUDIO'S EXISTING assets MAP)
  // -----------------------------------------------------------------------
  function spawnGLB(assetsMap, name, opts = {}) {
    const holder = new THREE.Group();
    const keys = assetsMap ? Object.keys(assetsMap) : [];
    const targetName = name || (keys.length > 0 ? keys[0] : null);
    const entry = targetName && assetsMap ? assetsMap[targetName] : null;
    const src = entry ? (entry.scene || entry) : null;

    if (!src) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 1.1, 1.1),
        toonMat({ color: 0x7c3aed, texType: 'concrete', texOpts: { color: '#a78bfa' } })
      );
      box.position.y = 0.55; box.castShadow = true; box.receiveShadow = true;
      holder.add(box);
      return holder;
    }

    const clone = src.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size); box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const s = (opts.scale || 1.8) / maxDim;
    clone.scale.setScalar(s);
    clone.position.set(-center.x * s, -box.min.y * s, -center.z * s);

    clone.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true; child.receiveShadow = true;
        if (opts.autoToon !== false && child.material) {
          const old = Array.isArray(child.material) ? child.material[0] : child.material;
          child.material = toonMat({
            color: old.color ? old.color.getHex() : 0xffffff,
            map: old.map || null,
            emissive: old.emissive ? old.emissive.getHex() : 0x000000
          });
        }
      }
    });

    holder.add(clone);
    return holder;
  }

  // -----------------------------------------------------------------------
  // 7. 5-PASS WEBGL POST PIPELINE (INK + DOF BOKEH + FILMIC COLOR GRADE!)
  // -----------------------------------------------------------------------
  function createPostPipeline(renderer) {
    const hasDepthTex = !!(renderer.capabilities.isWebGL2 || renderer.extensions.get('WEBGL_depth_texture'));
    let rtW = 540, rtH = 960;

    function makeRT(w, h, withDepth) {
      const rt = new THREE.WebGLRenderTarget(w, h, {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: THREE.UnsignedByteType,
        depthBuffer: true,
        stencilBuffer: false
      });
      if (withDepth && hasDepthTex) {
        rt.depthTexture = new THREE.DepthTexture(w, h);
        rt.depthTexture.type = THREE.UnsignedIntType;
      }
      return rt;
    }

    let mainRT = makeRT(rtW, rtH, true);
    let worldRT = makeRT(rtW, rtH, true);
    let inkRT = makeRT(rtW, rtH, false);
    let dofRT = makeRT(rtW, rtH, false);

    const worldNormalMat = new THREE.MeshNormalMaterial();
    const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const fsGeo = new THREE.PlaneGeometry(2, 2);

    // Pass 3: Silhouette + Crease Ink Pass
    const inkUniforms = {
      tColor: { value: mainRT.texture },
      tMainDepth: { value: mainRT.depthTexture },
      tWorldNormal: { value: worldRT.texture },
      tWorldDepth: { value: worldRT.depthTexture },
      uRes: { value: new THREE.Vector2(rtW, rtH) },
      uNear: { value: 0.1 },
      uFar: { value: 250.0 },
      uInkWidth: { value: 1.35 },
      uInkStrength: { value: 0.92 },
      uInkColor: { value: new THREE.Color('#0e0818') },
      uEnableInk: { value: 1.0 }
    };

    const inkPassMat = new THREE.ShaderMaterial({
      uniforms: inkUniforms,
      depthTest: false, depthWrite: false,
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: `
        #include <packing>
        uniform sampler2D tColor;
        uniform sampler2D tMainDepth;
        uniform sampler2D tWorldNormal;
        uniform sampler2D tWorldDepth;
        uniform vec2 uRes;
        uniform float uNear;
        uniform float uFar;
        uniform float uInkWidth;
        uniform float uInkStrength;
        uniform vec3 uInkColor;
        uniform float uEnableInk;
        varying vec2 vUv;

        float getLinearZ(sampler2D depthTex, vec2 uv) {
          return -perspectiveDepthToViewZ(texture2D(depthTex, uv).x, uNear, uFar);
        }
        vec3 getNormal(vec2 uv) {
          return normalize(texture2D(tWorldNormal, uv).rgb * 2.0 - 1.0);
        }

        void main() {
          vec4 base = texture2D(tColor, vUv);
          if (uEnableInk < 0.5 || uInkStrength <= 0.001) {
            gl_FragColor = base;
            return;
          }
          float wZ = getLinearZ(tWorldDepth, vUv);
          float mZ = getLinearZ(tMainDepth, vUv);

          // Skip NOINK foreground 2D cards & sky horizon cleanly
          if (mZ + 0.08 < wZ || wZ > uFar * 0.85) {
            gl_FragColor = base;
            return;
          }

          float distScale = clamp(1.28 - wZ * 0.02, 0.55, 1.28);
          vec2 px = (uInkWidth * distScale) / uRes;

          float zL = getLinearZ(tWorldDepth, vUv + vec2(-px.x, 0.0));
          float zR = getLinearZ(tWorldDepth, vUv + vec2( px.x, 0.0));
          float zU = getLinearZ(tWorldDepth, vUv + vec2(0.0,  px.y));
          float zD = getLinearZ(tWorldDepth, vUv + vec2(0.0, -px.y));

          float dz = max(max(abs(wZ - zL), abs(wZ - zR)), max(abs(wZ - zU), abs(wZ - zD)));
          float depthThresh = max(0.22, wZ * 0.052);
          float depthEdge = smoothstep(depthThresh * 0.62, depthThresh * 1.4, dz);

          vec3 nC = getNormal(vUv);
          float dn = max(
            max(1.0 - dot(nC, getNormal(vUv + vec2(-px.x, 0.0))), 1.0 - dot(nC, getNormal(vUv + vec2( px.x, 0.0)))),
            max(1.0 - dot(nC, getNormal(vUv + vec2(0.0,  px.y))), 1.0 - dot(nC, getNormal(vUv + vec2(0.0, -px.y))))
          );
          float normalEdge = smoothstep(0.26, 0.54, dn) * smoothstep(uFar * 0.65, 3.5, wZ);
          float skyFade = smoothstep(uFar * 0.82, uFar * 0.45, wZ);
          float edge = clamp(max(depthEdge, normalEdge * 0.88), 0.0, 1.0) * uInkStrength * skyFade;
          gl_FragColor = vec4(mix(base.rgb, uInkColor, edge), 1.0);
        }
      `
    });
    const inkScene = new THREE.Scene();
    inkScene.add(new THREE.Mesh(fsGeo, inkPassMat));

    // Pass 4: Thin-Lens DOF Bokeh Pass
    const dofUniforms = {
      tColor: { value: inkRT.texture },
      tDepth: { value: mainRT.depthTexture },
      uRes: { value: new THREE.Vector2(rtW, rtH) },
      uNear: { value: 0.1 },
      uFar: { value: 250.0 },
      uFocusDist: { value: 5.5 },
      uFocusRange: { value: 6.0 },
      uDofBlur: { value: 1.4 },
      uEnableDof: { value: 1.0 }
    };

    const dofPassMat = new THREE.ShaderMaterial({
      uniforms: dofUniforms,
      depthTest: false, depthWrite: false,
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: `
        #include <packing>
        uniform sampler2D tColor;
        uniform sampler2D tDepth;
        uniform vec2 uRes;
        uniform float uNear;
        uniform float uFar;
        uniform float uFocusDist;
        uniform float uFocusRange;
        uniform float uDofBlur;
        uniform float uEnableDof;
        varying vec2 vUv;

        float getZ(vec2 uv) { return -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, uNear, uFar); }

        void main() {
          vec3 col = texture2D(tColor, vUv).rgb;
          if (uEnableDof > 0.5 && uDofBlur > 0.02) {
            float z = getZ(vUv);
            float coc = clamp((abs(z - uFocusDist) - uFocusRange * 0.22) / max(uFocusRange, 0.5), 0.0, 1.0);
            float radius = coc * uDofBlur * 3.8;
            if (radius > 0.35) {
              vec2 px = radius / uRes;
              vec3 acc = col;
              float wSum = 1.0;
              vec2 offs[12];
              offs[0] = vec2( 1.00,  0.00); offs[1] = vec2( 0.50,  0.866); offs[2] = vec2(-0.50,  0.866);
              offs[3] = vec2(-1.00,  0.00); offs[4] = vec2(-0.50, -0.866); offs[5] = vec2( 0.50, -0.866);
              offs[6] = vec2( 0.45,  0.22); offs[7] = vec2(-0.22,  0.45);  offs[8] = vec2(-0.45, -0.22);
              offs[9] = vec2( 0.22, -0.45); offs[10] = vec2( 0.72, -0.48); offs[11] = vec2(-0.72,  0.48);
              for (int i = 0; i < 12; i++) {
                vec2 suv = clamp(vUv + offs[i] * px, vec2(0.002), vec2(0.998));
                float sz = getZ(suv);
                float bleedGuard = (sz + 0.35 < z && z > uFocusDist) ? 0.14 : 1.0;
                acc += texture2D(tColor, suv).rgb * bleedGuard;
                wSum += bleedGuard;
              }
              col = acc / wSum;
            }
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    const dofScene = new THREE.Scene();
    dofScene.add(new THREE.Mesh(fsGeo, dofPassMat));

    // Pass 5: Filmic Color Grade + Warm/Cool Split + Vignette + Impact Flash
    const gradeUniforms = {
      tColor: { value: dofRT.texture },
      uSat: { value: 1.14 },
      uContrast: { value: 1.06 },
      uExposure: { value: 1.02 },
      uWarmth: { value: 0.04 },
      uVignette: { value: 0.24 },
      uFlash: { value: 0.0 }
    };

    const gradePassMat = new THREE.ShaderMaterial({
      uniforms: gradeUniforms,
      depthTest: false, depthWrite: false,
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: `
        uniform sampler2D tColor;
        uniform float uSat;
        uniform float uContrast;
        uniform float uExposure;
        uniform float uWarmth;
        uniform float uVignette;
        uniform float uFlash;
        varying vec2 vUv;

        void main() {
          vec3 col = texture2D(tColor, vUv).rgb * uExposure;
          // Gentle warm highlights / cool indigo shadows split
          float lum = dot(col, vec3(0.299, 0.587, 0.114));
          col += mix(vec3(-0.02, -0.01, 0.04), vec3(uWarmth, uWarmth * 0.45, -uWarmth * 0.65), smoothstep(0.25, 0.85, lum));
          // Contrast around mid-grey
          col = (col - 0.5) * uContrast + 0.5;
          // Saturation pop
          float l2 = dot(col, vec3(0.299, 0.587, 0.114));
          col = mix(vec3(l2), col, uSat);
          // Subtle cinematic vignette
          float d = length((vUv - 0.5) * vec2(1.0, 0.88));
          float vig = 1.0 - smoothstep(0.36, 0.82, d) * uVignette;
          col *= vig;
          // Impact flash
          col = mix(col, vec3(1.0), clamp(uFlash, 0.0, 1.0));
          gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
        }
      `
    });
    const gradeScene = new THREE.Scene();
    gradeScene.add(new THREE.Mesh(fsGeo, gradePassMat));

    function resize(w, h) {
      const nw = Math.max(64, Math.round(w));
      const nh = Math.max(64, Math.round(h));
      if (nw === rtW && nh === rtH) return;
      rtW = nw; rtH = nh;
      mainRT.dispose(); worldRT.dispose(); inkRT.dispose(); dofRT.dispose();
      mainRT = makeRT(rtW, rtH, true);
      worldRT = makeRT(rtW, rtH, true);
      inkRT = makeRT(rtW, rtH, false);
      dofRT = makeRT(rtW, rtH, false);

      inkUniforms.tColor.value = mainRT.texture;
      inkUniforms.tMainDepth.value = mainRT.depthTexture;
      inkUniforms.tWorldNormal.value = worldRT.texture;
      inkUniforms.tWorldDepth.value = worldRT.depthTexture;
      inkUniforms.uRes.value.set(rtW, rtH);

      dofUniforms.tColor.value = inkRT.texture;
      dofUniforms.tDepth.value = mainRT.depthTexture;
      dofUniforms.uRes.value.set(rtW, rtH);

      gradeUniforms.tColor.value = dofRT.texture;
    }

    function render(scene, camera, opts = {}) {
      const inkStrength = Math.max(0, Math.min(1, opts.inkStrength || 0));
      const dofBlur = Math.max(0, opts.dofBlur || 0);
      const usePost = hasDepthTex && (inkStrength > 0.005 || dofBlur > 0.01 || (opts.flash || 0) > 0.005);

      camera.layers.enable(0);
      camera.layers.enable(NOINK);

      if (!usePost) {
        renderer.setRenderTarget(null);
        renderer.render(scene, camera);
        return;
      }

      const drawSize = new THREE.Vector2();
      renderer.getDrawingBufferSize(drawSize);
      resize(drawSize.x, drawSize.y);

      inkUniforms.uNear.value = camera.near;
      inkUniforms.uFar.value = camera.far;
      inkUniforms.uEnableInk.value = inkStrength > 0.005 ? 1.0 : 0.0;
      inkUniforms.uInkWidth.value = opts.inkWidth || 1.35;
      inkUniforms.uInkStrength.value = inkStrength;

      dofUniforms.uNear.value = camera.near;
      dofUniforms.uFar.value = camera.far;
      dofUniforms.uEnableDof.value = dofBlur > 0.01 ? 1.0 : 0.0;
      dofUniforms.uFocusDist.value = opts.dofFocus || 5.5;
      dofUniforms.uFocusRange.value = opts.dofRange || 6.0;
      dofUniforms.uDofBlur.value = dofBlur;

      gradeUniforms.uSat.value = opts.sat !== undefined ? opts.sat : 1.14;
      gradeUniforms.uContrast.value = opts.contrast !== undefined ? opts.contrast : 1.06;
      gradeUniforms.uExposure.value = opts.exposure !== undefined ? opts.exposure : 1.02;
      gradeUniforms.uWarmth.value = opts.warmth !== undefined ? opts.warmth : 0.04;
      gradeUniforms.uVignette.value = opts.vignette !== undefined ? opts.vignette : 0.24;
      gradeUniforms.uFlash.value = opts.flash !== undefined ? opts.flash : 0.0;

      // Pass 1: Main Scene (World + Lit 2D Cards + Light Cones)
      renderer.setRenderTarget(mainRT);
      renderer.clear();
      renderer.render(scene, camera);

      // Pass 2: World-Only Normal + Depth (Skips NOINK layer 3)
      if (inkStrength > 0.005) {
        camera.layers.disable(NOINK);
        const prevBg = scene.background;
        scene.background = null;
        scene.overrideMaterial = worldNormalMat;
        renderer.setRenderTarget(worldRT);
        renderer.setClearColor(0x000000, 0);
        renderer.clear();
        renderer.render(scene, camera);
        scene.overrideMaterial = null;
        scene.background = prevBg;
        camera.layers.enable(NOINK);
      }

      // Pass 3: Silhouette + Crease Ink
      renderer.setRenderTarget(inkRT);
      renderer.render(inkScene, fsCam);

      // Pass 4: Thin-Lens DOF Bokeh
      renderer.setRenderTarget(dofRT);
      renderer.render(dofScene, fsCam);

      // Pass 5: Filmic Color Grade to Screen
      renderer.setRenderTarget(null);
      renderer.render(gradeScene, fsCam);
    }

    return { render, resize, hasDepthTex };
  }

  // -----------------------------------------------------------------------
  // 8. BUILT-IN RICKS CLIPS 2D-IN-3D STARTER TEMPLATES
  // -----------------------------------------------------------------------
  const RICKS_TEMPLATES = {
    ricksTepokNyamuk: `/* meta {"dur": 72, "ratio": "9:16"} */
/* look {"env": "off", "exposure": 1.02, "ink": 92, "inkWidth": 1.35, "dofBlur": 46, "dofFocus": 4.2, "sat": 116, "vignette": 22} */
/* props [{"key":"showCaption","label":"Tampilkan Subtitel","type":"boolean","value":true},{"key":"showWatermark","label":"Tampilkan Watermark edlwss","type":"boolean","value":true}] */

// Tepok Satu Nyamuk di Kamar (72s) — TRUE 2D-in-3D Rick's Clips Engine v2
// Sinkron penuh dengan tepok_nyamuk_in_this_town_mix.mp3 (72.096s)
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const smooth = (x) => { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); };
const rnd = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

scene.background = new THREE.Color('#161b34');
scene.fog = new THREE.Fog('#161b34', 14, 42);

// 3-Point Warm/Cool Lighting
const hemi = new THREE.HemisphereLight('#a8c4ff', '#4a3528', 0.95);
scene.add(hemi);
const key = new THREE.DirectionalLight('#ffe4b8', 1.25);
key.position.set(5, 9, 6);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
scene.add(key);

const lampLight = new THREE.PointLight('#ffbb5c', 2.4, 9);
lampLight.position.set(-2.35, 1.65, -1.75);
scene.add(lampLight);

const powerLight = new THREE.PointLight('#ff3d66', 0, 12);
powerLight.position.set(-0.6, 2.2, -1.0);
scene.add(powerLight);

// --- SET A: BEDROOM INTERIOR (Two-Tone Cel + Painted Procedural Textures) ---
const room = new THREE.Group();
scene.add(room);

const floor = new THREE.Mesh(
  new THREE.BoxGeometry(9.2, 0.2, 8.2),
  helpers.toonMat({ texType: 'wood', texOpts: { color: '#9c6a44', accent: '#aa7750', grout: '#3b2212', repeat: [2, 2] } })
);
floor.position.y = -0.1; floor.receiveShadow = true; room.add(floor);

const rug = new THREE.Mesh(
  new THREE.BoxGeometry(3.8, 0.04, 2.7),
  helpers.toonMat({ texType: 'rug', texOpts: { color: '#d98a4e', accent: '#f5e7cb', grout: '#b85a3a' } })
);
rug.position.set(0.35, 0.02, 0.35); rug.receiveShadow = true; room.add(rug);

const matWall = helpers.toonMat({ texType: 'plaster', texOpts: { color: '#e8dcc7', repeat: [2, 1] } });
const matBrick = helpers.toonMat({ texType: 'brick', texOpts: { color: '#b4533c', accent: '#99412d', grout: '#5c4b41', repeat: [2, 2] } });

const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 5.2, 8.2), matWall);
wallL.position.set(-4.4, 2.5, 0); wallL.receiveShadow = true; room.add(wallL);
const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 5.2, 8.2), matWall);
wallR.position.set(4.4, 2.5, 0); wallR.receiveShadow = true; room.add(wallR);
const ceil = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.2, 8.2), helpers.toonMat({ color: '#d4cab6' }));
ceil.position.y = 5.0; room.add(ceil);

// Intact vs Broken Back Wall
const intactWall = new THREE.Mesh(new THREE.BoxGeometry(9.2, 5.2, 0.34), matWall);
intactWall.position.set(0, 2.5, -3.65); intactWall.receiveShadow = true; room.add(intactWall);

const brokenWall = new THREE.Group();
brokenWall.visible = false;
const bL = new THREE.Mesh(new THREE.BoxGeometry(2.3, 5.2, 0.36), matWall); bL.position.set(-3.3, 2.5, -3.65);
const bR = new THREE.Mesh(new THREE.BoxGeometry(2.3, 5.2, 0.36), matWall); bR.position.set(3.3, 2.5, -3.65);
const bT = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.35, 0.36), matWall); bT.position.set(0, 4.35, -3.65);
const bB = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.85, 0.36), matWall); bB.position.set(0, 0.4, -3.65);
brokenWall.add(bL, bR, bT, bB);
for (let i = 0; i < 14; i++) {
  const a = (i / 14) * Math.PI * 2;
  const ch = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 0.42), matBrick);
  ch.position.set(Math.cos(a) * (2.05 + rnd(i) * 0.18), 2.2 + Math.sin(a) * (1.35 + rnd(i + 9) * 0.18), -3.65);
  ch.rotation.z = (rnd(i + 3) - 0.5) * 0.8;
  brokenWall.add(ch);
}
const skyBg = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), new THREE.MeshBasicMaterial({ color: '#10183a' }));
skyBg.position.set(0, 3.2, -10.5); helpers.setNoInk(skyBg); brokenWall.add(skyBg);
const moon = new THREE.Mesh(new THREE.CircleGeometry(1.15, 32), new THREE.MeshBasicMaterial({ color: '#fff3c4' }));
moon.position.set(-0.65, 3.15, -9.8); helpers.setNoInk(moon); brokenWall.add(moon);
room.add(brokenWall);

// Bed + Quilt + Pillows
const bed = new THREE.Group();
bed.position.set(-0.9, 0, -1.25);
const frame = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.44, 2.9), helpers.toonMat({ color: '#5c3c28' }));
frame.position.y = 0.22; frame.castShadow = true; bed.add(frame);
const hb = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.15, 0.18), helpers.toonMat({ color: '#7e5336' }));
hb.position.set(0, 0.72, -1.4); bed.add(hb);
const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.34, 2.7), helpers.toonMat({ color: '#f4efe2' }));
mattress.position.set(0, 0.56, 0.02); bed.add(mattress);
const quilt = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.38, 1.95), helpers.toonMat({ texType: 'quilt', texOpts: { color: '#2b8f94', accent: '#1b5f63' } }));
quilt.position.set(0, 0.58, 0.42); bed.add(quilt);
room.add(bed);

const pillow1 = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.24, 0.54), helpers.toonMat({ color: '#faf6ef' }));
pillow1.position.set(-1.35, 0.85, -2.15); room.add(pillow1);
const pillow2 = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.24, 0.54), helpers.toonMat({ color: '#faf6ef' }));
pillow2.position.set(-0.45, 0.85, -2.15); room.add(pillow2);

// Nightstand & Volumetric Bedside Lamp
const stand = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.8, 0.75), helpers.toonMat({ color: '#7e5336' }));
stand.position.set(-2.55, 0.4, -2.0); stand.castShadow = true; room.add(stand);

const lamp = new THREE.Group();
lamp.position.set(-2.55, 0.8, -2.0);
const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 0.34, 18), new THREE.MeshBasicMaterial({ color: '#ffe5a3' }));
shade.position.y = 0.55; lamp.add(shade);
const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.46, 12), helpers.toonMat({ color: '#c4963f' }));
pole.position.y = 0.25; lamp.add(pole);
const lampCone = helpers.createLightCone({ topRadius: 0.22, bottomRadius: 1.55, height: 2.3, color: '#ffcf70', opacity: 0.22 });
lampCone.mesh.position.y = 0.42;
lamp.add(lampCone.mesh);
room.add(lamp);

// Floating Study Books
const books = [];
['#d14d4d', '#3e7fa1', '#e2b13c', '#579667'].forEach((col, i) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.09, 0.48), helpers.toonMat({ color: col }));
  b.position.set(2.45, 0.95 + i * 0.1, -1.8); b.userData.base = b.position.clone();
  books.push(b); room.add(b);
});

// Volumetric Moonlight Window Shaft (left wall)
const moonCone = helpers.createLightCone({ topRadius: 0.7, bottomRadius: 2.6, height: 5.5, color: '#9abaff', opacity: 0.12 });
moonCone.mesh.position.set(-4.1, 2.75, -0.5);
moonCone.mesh.rotation.z = -1.15;
room.add(moonCone.mesh);

// --- SET B: EXTERIOR STREET (37.58 -> 45.15s) ---
const ext = new THREE.Group(); ext.visible = false; scene.add(ext);
const road = new THREE.Mesh(new THREE.BoxGeometry(28, 0.2, 12), helpers.toonMat({ texType: 'asphalt', texOpts: { color: '#2b303c', repeat: [3, 2] } }));
road.position.set(0, -0.1, 5.5); ext.add(road);
const house = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.4, 5.0), helpers.toonMat({ texType: 'plaster', texOpts: { color: '#e2d4be', wainscot: false } }));
house.position.set(0, 2.2, -2.5); ext.add(house);
const hole = new THREE.Mesh(new THREE.CircleGeometry(1.5, 16), new THREE.MeshBasicMaterial({ color: '#ffad4d' }));
hole.position.set(0, 2.2, 0.04); helpers.setNoInk(hole); ext.add(hole);
const roofMat = helpers.toonMat({ texType: 'roof', texOpts: { color: '#b84b34', accent: '#993a27', grout: '#421c12', repeat: [3, 2] } });
const roofL = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.28, 5.8), roofMat); roofL.position.set(-1.9, 5.2, -2.5); roofL.rotation.z = 0.45; ext.add(roofL);
const roofR = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.28, 5.8), roofMat); roofR.position.set(1.9, 5.2, -2.5); roofR.rotation.z = -0.45; ext.add(roofR);
const tiles = [];
for (let i = 0; i < 16; i++) {
  const tile = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.72), roofMat);
  tile.userData = { x0: (rnd(i) - 0.5) * 4.5, vx: (rnd(i + 2) - 0.5) * 7, vy: 5.5 + rnd(i + 4) * 6.5, vz: 1.5 + rnd(i + 6) * 4 };
  tiles.push(tile); ext.add(tile);
}
const scooter = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.75, 0.55), helpers.toonMat({ color: '#d44545' }));
scooter.position.set(-2.6, 0.45, 2.2); ext.add(scooter);

// --- TRUE LIT 2D-IN-3D CHARACTER CARDS (INSIDE 3D WORLD!) ---
const hero = helpers.createStickCapsule({ outfit: '#189678', outfitShade: '#0d5e4b', style: 'hoodie', prop: 'hair', height: 2.15 });
hero.group.position.set(-0.85, 0.0, -1.25);
room.add(hero.group);

const pakRT = helpers.createStickCapsule({ outfit: '#f4ece0', outfitShade: '#d9ceb8', style: 'koko_sarung', prop: 'peci', mustache: true, height: 2.18 });
pakRT.group.position.set(0.35, 0.0, -4.15);
pakRT.group.visible = false;
room.add(pakRT.group);

const rtBeam = helpers.createLightCone({ topRadius: 0.08, bottomRadius: 1.3, height: 3.4, color: '#ffe885', opacity: 0.28 });
rtBeam.mesh.position.set(0.72, 1.35, -3.9);
rtBeam.mesh.rotation.x = Math.PI * 0.48;
rtBeam.mesh.rotation.z = -0.15;
rtBeam.mesh.visible = false;
room.add(rtBeam.mesh);

const mosquito = helpers.createMosquitoCard({ size: 0.48 });
room.add(mosquito.mesh);

const CAPS = [
  [0.35, 1.35, 'JAM 2 PAGI'], [1.45, 2.45, 'TUGAS KELAR'], [2.55, 4.88, 'KASUR EMPUK'],
  [5.01, 6.38, 'MIMPI INDAH...'], [6.61, 8.28, '3 DETIK MEREM'], [8.41, 10.48, 'SUARA NYEBELIN!'],
  [10.59, 12.88, 'NYAMUK NGEJEK'], [13.01, 14.45, 'DIKIPAS GAK PERGI'], [14.57, 16.58, 'LAMPU MENTAL!'],
  [16.81, 19.98, 'DISEMPROT SANTAI'], [20.19, 21.60, 'SABAR HABIS!'], [21.73, 24.30, 'PASANG KUDA-KUDA'],
  [24.55, 27.98, 'BANTAL MELAYANG'], [28.21, 32.10, 'TENAGA 100%!'], [32.35, 34.48, 'BERHENTI SANTAI'],
  [34.65, 35.18, 'HENING...'], [35.37, 36.22, 'SATU...'], [36.41, 37.02, 'DUA...'],
  [37.58, 38.20, 'PLAK!!'], [38.22, 40.48, 'TEMBOK JEBOL!'], [40.60, 41.90, 'GENTENG TERBANG!'],
  [42.02, 44.95, 'MOTOR ROBOH!'], [45.20, 47.54, 'KELIHATAN BULAN'], [49.06, 51.30, 'AKHIRNYA BERES...'],
  [51.56, 55.45, 'DI DEPAN HIDUNG!'], [56.86, 61.65, 'PAK RT NONGOL!'],
  [61.88, 63.78, 'HINGGAP DI PECI'], [65.40, 67.55, 'TEMBOK GAK PAPA'], [67.78, 69.85, 'NYAMUK PELIHARAAN']
];

return function render(t, D, P, g) {
  const isExt = t >= 37.58 && t < 45.15;
  const isBroken = t >= 37.58;
  room.visible = !isExt; ext.visible = isExt;
  intactWall.visible = !isBroken; brokenWall.visible = isBroken;

  // Dynamic Mood Lighting + Color Grade
  helpers.post.flash = (t >= 37.56 && t < 37.98) ? (1 - (t - 37.56) / 0.42) : 0;
  if (isExt) {
    scene.background.set('#0e1530'); powerLight.intensity = 0; lampLight.intensity = 0;
    helpers.post.warmth = 0.02; helpers.post.sat = 1.18;
  } else if (t < 20.19) {
    scene.background.set('#161b34'); lampLight.intensity = t > 15.2 ? 0.55 : 2.5;
    lampCone.setOpacity(t > 15.2 ? 0.05 : 0.24); powerLight.intensity = 0;
    hero.setLighting({ tint: '#ffeed2', shadeCol: '#a6a0c8', rimCol: '#ffd080', rimStrength: 0.16 });
    helpers.post.warmth = 0.06; helpers.post.sat = 1.14;
  } else if (t < 34.65) {
    const p = smooth((t - 20.19) / 4.2);
    scene.background.set('#1a0e28'); powerLight.intensity = p * 4.5;
    lampLight.intensity = 1.2 * (0.6 + 0.4 * Math.sin(t * 28));
    hero.setLighting({ tint: '#ffd6de', shadeCol: '#7b6aa8', rimCol: '#ff4870', rimStrength: 0.34 });
    helpers.post.warmth = -0.02; helpers.post.sat = 1.28;
  } else if (t < 37.58) {
    scene.background.set('#0c0b18'); powerLight.intensity = 1.8; lampLight.intensity = 0.2;
    helpers.post.warmth = -0.04; helpers.post.sat = 1.05;
  } else if (t < 56.86) {
    scene.background.set('#101938'); powerLight.intensity = 0; lampLight.intensity = 0; lampCone.setOpacity(0);
    hero.setLighting({ tint: '#dceaff', shadeCol: '#8d9fc9', rimCol: '#cde0ff', rimStrength: 0.2 });
    helpers.post.warmth = -0.03; helpers.post.sat = 1.12;
  } else {
    scene.background.set('#111834'); powerLight.intensity = 0; lampLight.intensity = 0; lampCone.setOpacity(0);
    hero.setLighting({ tint: '#fff0d0', shadeCol: '#98a2c4', rimCol: '#ffe290', rimStrength: 0.22 });
    pakRT.setLighting({ tint: '#fff0cc', shadeCol: '#9ea8c8', rimCol: '#ffdf88', rimStrength: 0.26 });
    helpers.post.warmth = 0.04; helpers.post.sat = 1.16;
  }

  // Props motion
  if (t >= 24.55 && t < 37.58) {
    pillow1.position.set(Math.cos(t * 2.5) * 1.9, 1.9 + Math.sin(t * 3) * 0.3, -1.2 + Math.sin(t * 2.5) * 1.2);
    pillow2.position.set(Math.cos(t * 2.5 + 3.14) * 1.9, 2.2, -1.2 + Math.sin(t * 2.5 + 3.14) * 1.2);
    books.forEach((b, i) => b.position.set(Math.cos(t * 3 + i * 1.5) * 1.6, 2.3 + Math.sin(t * 2 + i) * 0.35, -1.35 + Math.sin(t * 3 + i * 1.5) * 0.9));
  } else if (t >= 14.57 && t < 24.55) {
    const tp = clamp((t - 14.57) / 0.7, 0, 1);
    pillow1.position.set(lerp(-1.35, -2.3, tp), 0.85 + Math.sin(tp * Math.PI) * 1.0, -2.1);
    lamp.rotation.z = clamp((t - 15.15) / 0.4, 0, 1) * 1.25;
  } else {
    pillow1.position.set(-1.35, 0.85, -2.15); pillow2.position.set(-0.45, 0.85, -2.15); lamp.rotation.z = 0;
  }

  if (isExt) {
    const td = Math.max(0, t - 37.58);
    tiles.forEach((tile) => {
      tile.position.set(tile.userData.x0 + tile.userData.vx * td * 0.65, 5.2 + tile.userData.vy * td - 3.6 * td * td, -1.2 + tile.userData.vz * td * 0.65);
      tile.rotation.set(td * 6, 0, td * 5);
    });
    scooter.rotation.x = smooth((t - 41.8) / 0.6) * 1.45;
  }

  // Characters acting & 3D positioning
  const talking = CAPS.some(([s, e]) => t >= s && t <= e);
  const blink = (t % 3.4) > 3.26;
  const onBed = t >= 21.73 && t < 37.58;
  hero.group.position.set(-0.85, onBed ? 0.72 : 0.0, -1.25);

  if (t < 6.61) hero.setPose({ expr: 'sleep', arms: 'down', lean: -0.14 });
  else if (t < 13.01) hero.setPose({ expr: 'annoyed', vein: true, blink, talk: talking ? 0.5 : 0 });
  else if (t < 20.19) hero.setPose({ expr: 'annoyed', vein: true, arms: t < 16.5 ? 'throw' : 'wave', walk: t * 3 });
  else if (t < 34.65) hero.setPose({ expr: 'focus', arms: 'powerup', talk: talking ? 0.5 : 0 });
  else if (t < 37.58) hero.setPose({ expr: 'focus', arms: 'slap' });
  else if (t < 51.56) hero.setPose({ expr: 'relief', sweat: true });
  else if (t < 56.86) hero.setPose({ expr: 'shock', sweat: true, arms: 'wave', walk: t * 4 });
  else hero.setPose({ expr: 'deadpan', sweat: true });

  // Pak RT + Flashlight Reveal
  pakRT.group.visible = t >= 56.86;
  rtBeam.mesh.visible = t >= 56.86;
  if (pakRT.group.visible) {
    pakRT.setPose({ expr: 'deadpan', arms: 'flashlight', flashlight: true, talk: (talking && t >= 64) ? 0.6 : 0 });
  }

  // Mosquito 3D flight path
  mosquito.mesh.visible = !isExt && t >= 6.61;
  if (t < 32.35) mosquito.mesh.position.set(-0.6 + Math.sin(t * 3.8) * 0.85, 2.0 + Math.cos(t * 5.2) * 0.32, -0.8 + Math.cos(t * 2.4) * 0.45);
  else if (t < 37.58) mosquito.mesh.position.set(0.0, 1.95, -2.85);
  else if (t < 56.86) mosquito.mesh.position.set(-0.82 + Math.sin(t * 2.5) * 0.16, 1.82 + Math.cos(t * 3.2) * 0.08, -0.55);
  else {
    const lp = smooth((t - 61.0) / 1.15);
    mosquito.mesh.position.set(lerp(-0.55, 0.35, lp), lerp(2.05, 2.26, lp), lerp(-1.2, -4.12, lp));
  }
  mosquito.setPose({ t, landed: t >= 62.15 });

  // Dynamic Camera + Focus Distance
  let shake = 0;
  if (t < 6.61) {
    const k = smooth(t / 6.61);
    camera.position.set(lerp(1.5, 0.4, k), lerp(2.15, 1.8, k), lerp(4.2, 2.9, k));
    camera.lookAt(-0.7, 1.35, -1.4); helpers.post.dofFocus = 4.5 - k * 1.1; helpers.post.dofBlur = 1.45;
  } else if (t < 13.01) {
    camera.position.set(-0.15, 1.72, 1.35); camera.lookAt(-0.85, 1.55, -1.3);
    helpers.post.dofFocus = 2.75; helpers.post.dofBlur = 1.9;
  } else if (t < 20.19) {
    camera.position.set(1.65, 2.05, 2.45); camera.lookAt(-1.1, 1.35, -1.6);
    helpers.post.dofFocus = 4.2; helpers.post.dofBlur = 1.4;
  } else if (t < 28.21) {
    const k = smooth((t - 20.19) / 8);
    camera.position.set(lerp(-1.9, 1.5, k), 1.25, 2.7); camera.lookAt(-0.75, 1.95, -1.25);
    helpers.post.dofFocus = 4.0; helpers.post.dofBlur = 1.65; shake = 0.04;
  } else if (t < 32.35) {
    camera.position.set(-0.2, 2.15, 0.95); camera.lookAt(-0.85, 2.1, -1.25);
    helpers.post.dofFocus = 2.3; helpers.post.dofBlur = 2.2; shake = 0.055;
  } else if (t < 37.58) {
    camera.position.set(0.45, 1.95, -0.8); camera.lookAt(0, 1.95, -2.85);
    helpers.post.dofFocus = 2.1; helpers.post.dofBlur = 2.4;
  } else if (t < 45.15) {
    const ex = Math.exp(-(t - 37.58) * 2.0) * 0.35;
    camera.position.set(0.6, 3.1, 12.2); camera.lookAt(0, 2.4, -1.5);
    helpers.post.dofFocus = 13.5; helpers.post.dofBlur = 0.9; shake = ex;
  } else if (t < 56.86) {
    camera.position.set(-0.35, 1.8, 1.4); camera.lookAt(-0.82, 1.72, -1.1);
    helpers.post.dofFocus = 2.5; helpers.post.dofBlur = 2.0;
  } else {
    const k = smooth((t - 56.86) / 14);
    camera.position.set(lerp(1.0, 0.45, k), 1.85, lerp(2.9, 2.1, k));
    camera.lookAt(-0.1, 1.65, -2.9);
    helpers.post.dofFocus = 4.2; helpers.post.dofBlur = 1.5;
  }
  if (shake > 0) { camera.position.x += Math.sin(t * 73) * shake; camera.position.y += Math.cos(t * 61) * shake; }

  hero.faceCamera(camera);
  pakRT.faceCamera(camera);
  mosquito.faceCamera(camera);

  if (g) {
    const W = g.canvas.width, H = g.canvas.height;
    g.clearRect(0, 0, W, H);
    if (P.showWatermark !== false) {
      g.font = '900 ' + Math.round(W * 0.036) + 'px Manrope, sans-serif';
      g.textAlign = 'left'; g.textBaseline = 'top';
      g.strokeStyle = 'rgba(15,10,24,0.75)'; g.lineWidth = 4; g.fillStyle = 'rgba(255,255,255,0.86)';
      g.strokeText('edlwss', W * 0.045, H * 0.032); g.fillText('edlwss', W * 0.045, H * 0.032);
    }
    if (P.showCaption !== false) {
      const hit = CAPS.find(([s, e]) => t >= s && t <= e);
      if (hit) {
        const fs = Math.round(W * 0.068);
        g.font = '900 ' + fs + 'px "Arial Black", Impact, sans-serif';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.lineJoin = 'round'; g.lineWidth = Math.max(8, fs * 0.22);
        g.strokeStyle = '#120a1f'; g.strokeText(hit[2], W * 0.5, H * 0.725);
        g.fillStyle = '#ffe14d'; g.fillText(hit[2], W * 0.5, H * 0.725);
      }
    }
  }
};`,

    ricksBayangan: `/* meta {"dur": 124, "ratio": "9:16"} */
/* look {"env": "off", "exposure": 0.96, "ink": 92, "inkWidth": 1.35, "dofBlur": 45, "dofFocus": 5.5, "sat": 112, "vignette": 26} */
/* props [{"key":"fog","label":"Kabut","type":"range","min":0.01,"max":0.05,"step":0.005,"value":0.022}] */

scene.background = new THREE.Color('#141128');
scene.fog = new THREE.FogExp2('#15122b', P.fog || 0.022);
scene.add(new THREE.HemisphereLight('#a5b4fc', '#241b3d', 1.18));
const keyLight = new THREE.DirectionalLight('#ffdfb0', 1.55);
keyLight.position.set(7, 14, 9); keyLight.castShadow = true; keyLight.shadow.mapSize.set(1024, 1024); scene.add(keyLight);

const floor = new THREE.Mesh(new THREE.BoxGeometry(9.5, 1.2, 48), helpers.toonMat({ texType: 'tile', texOpts: { color: '#475569', grout: '#1e293b', cols: 4, rows: 4, repeat: [6, 18] } }));
floor.position.set(0.5, -0.6, -8); floor.receiveShadow = true; scene.add(floor);
const strip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 48), helpers.toonMat({ color: '#facc15' }));
strip.position.set(-3.7, 0.02, -8); scene.add(strip);
const wall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 7.2, 48), helpers.toonMat({ texType: 'subway_tile', texOpts: { color: '#cbd5e1', grout: '#475569', repeat: [12, 3] } }));
wall.position.set(5.2, 3.0, -8); wall.receiveShadow = true; scene.add(wall);
const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.42, 48), helpers.toonMat({ color: '#7c3aed' }));
stripe.position.set(5.16, 2.35, -8); scene.add(stripe);

const hero = helpers.createStickCapsule({ outfit: '#334155', outfitShade: '#1e293b', accent: '#7c3aed', style: 'hoodie', prop: 'sling', tint: '#e4e0ff', height: 2.2 });
hero.group.position.set(0.1, 0, 0.8); scene.add(hero.group);
const cA = helpers.createStickCapsule({ outfit: '#475569', outfitShade: '#1e293b', accent: '#38bdf8', style: 'jacket', prop: 'glasses', tint: '#d8d4f5', height: 2.18 });
cA.group.position.set(-1.7, 0, -2.6); scene.add(cA.group);

return function render(t) {
  camera.position.set(-1.2 + Math.sin(t * 0.2) * 0.6, 2.0, 5.8 - (t / 124) * 1.8);
  camera.lookAt(0, 1.5, -1.8);
  helpers.post.dofFocus = 5.0; helpers.post.dofBlur = 1.45;
  hero.setPose({ expr: t > 40 ? 'shock' : 'deadpan', sweat: t > 40, blink: (t % 3.5) > 3.35 });
  cA.setPose({ expr: 'deadpan', walk: t * 1.8 });
  hero.faceCamera(camera); cA.faceCamera(camera);
};`,

    ricksDaylight: `/* meta {"dur": 16, "ratio": "9:16"} */
/* look {"env": "off", "exposure": 0.98, "ink": 92, "inkWidth": 1.4, "dofBlur": 50, "dofFocus": 5.0, "sat": 116, "vignette": 18} */

scene.background = new THREE.Color('#60a5fa');
scene.fog = new THREE.Fog('#93c5fd', 18, 52);
scene.add(new THREE.HemisphereLight('#fef3c7', '#6d5c8c', 0.95));
const sun = new THREE.DirectionalLight('#fff2cc', 1.65);
sun.position.set(9, 15, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); scene.add(sun);

const deck = new THREE.Mesh(new THREE.BoxGeometry(14, 0.6, 26), helpers.toonMat({ texType: 'wood', texOpts: { color: '#d97706', accent: '#b45309', grout: '#451a03', repeat: [3, 5] } }));
deck.position.set(0, -0.3, -4); deck.receiveShadow = true; scene.add(deck);
const plaza = new THREE.Mesh(new THREE.BoxGeometry(10, 0.5, 26), helpers.toonMat({ texType: 'checkered', texOpts: { color: '#f8fafc', accent: '#38bdf8', repeat: [2, 6] } }));
plaza.position.set(10, -0.35, -4); plaza.receiveShadow = true; scene.add(plaza);
const bldg = new THREE.Mesh(new THREE.BoxGeometry(10, 6.5, 6), helpers.toonMat({ texType: 'brick', texOpts: { color: '#c2410c', accent: '#9a3412', grout: '#fed7aa', repeat: [3, 2] } }));
bldg.position.set(-2.5, 3.25, -11); bldg.castShadow = true; scene.add(bldg);

const c1 = helpers.createStickCapsule({ outfit: '#0284c7', outfitShade: '#0369a1', accent: '#facc15', style: 'hoodie', prop: 'beanie', tint: '#fff9ed', height: 2.25 });
c1.group.position.set(-0.95, 0, 0); scene.add(c1.group);
const c2 = helpers.createStickCapsule({ outfit: '#7c3aed', outfitShade: '#5b21b6', accent: '#f472b6', style: 'jacket', prop: 'glasses', tint: '#fff9ed', height: 2.25 });
c2.group.position.set(1.05, 0, -0.5); scene.add(c2.group);

return function render(t) {
  const k = t / 16;
  camera.position.set(Math.sin(t * 0.4) * 0.8, 1.9, 5.6 - k * 1.7);
  camera.lookAt(0, 1.45, -0.2);
  helpers.post.dofFocus = 5.5 - k * 1.6; helpers.post.dofBlur = 1.65;
  c1.setPose({ expr: t > 7 ? 'shock' : 'deadpan', sweat: t > 7, talk: Math.sin(t * 12) > 0.3 ? 0.6 : 0, armL: 0.4 + Math.sin(t * 4) * 0.25 });
  c2.setPose({ expr: 'smug', talk: Math.cos(t * 10) > 0.4 ? 0.5 : 0, armR: -0.6 });
  c1.faceCamera(camera); c2.faceCamera(camera);
};`
  };

  global.EdulweissRicks = {
    NOINK,
    setNoInk,
    makeTex,
    toonMat,
    cardMat,
    createLightCone,
    createContactShadow,
    createStickCapsule,
    createMosquitoCard,
    spawnGLB,
    createPostPipeline,
    TEMPLATES: RICKS_TEMPLATES
  };
})(window);
