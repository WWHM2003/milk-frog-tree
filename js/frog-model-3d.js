/**
 * 官方三视图版 3D 奶蛙（修长深暖黄 + 6 种肢体动作 × 5 种生动神态百变系统）
 * ------------------------------------------------------------
 * 6 种动作 (Pose):
 *  0. classic  - 经典呆萌双臂自然垂落
 *  1. wave     - 单手高举开心动态招手 (Say Hi!) + 微歪姿
 *  2. bellyPat - 双手轻抚圆滚滚大肚皮（吃饱满足态）
 *  3. cheer    - 双手朝上高举欢呼接星光
 *  4. shyCheek - 单手托腮好奇打量 + 俏皮迈步脚
 *  5. wish     - 双手在胸前轻轻合拢许愿
 *
 * 5 种神态 (Expression):
 *  - flat      - 招牌呆萌沉默一字小嘴
 *  - joy       - 欢快微张笑嘴露粉舌
 *  - serene    - 弯弯月牙笑眼 + 温柔微笑弧嘴
 *  - surprised - 好奇呆萌微张小圆嘴 'o'
 *  - wink      - 俏皮单眼眨眼 Wink + 微笑弧嘴
 */
(function (global) {
  const FrogTree = (global.FrogTree = global.FrogTree || {});

  const GLAZE_PRESETS = {
    mochi: {
      name: '浓郁经典黄',
      mainColor: '#E0A300',
      shadeColor: '#BA7E00',
      bellyColor: '#F7D547',
      irisOuter: '#5D873B',
      irisInner: '#7DA856',
      pupilColor: '#151815',
      extremityMid: '#9B650B',
      extremityTip: '#5C3806',
      mouthColor: '#2B1C06'
    },
    celadon: {
      name: '青瓷嫩蛙绿',
      mainColor: '#78B84E',
      shadeColor: '#589434',
      bellyColor: '#C9EB96',
      irisOuter: '#3B692E',
      irisInner: '#5D9445',
      pupilColor: '#141C14',
      extremityMid: '#5F782C',
      extremityTip: '#3F4F1B',
      mouthColor: '#203316'
    },
    amber: {
      name: '焦糖暖琥珀',
      mainColor: '#D67E18',
      shadeColor: '#AD5E0A',
      bellyColor: '#F7C668',
      irisOuter: '#5A823D',
      irisInner: '#7AA358',
      pupilColor: '#1A1714',
      extremityMid: '#94500D',
      extremityTip: '#592C05',
      mouthColor: '#301705'
    },
    velvet: {
      name: '蜜桃软绒粉',
      mainColor: '#DE7696',
      shadeColor: '#BA5675',
      bellyColor: '#FAC2D3',
      irisOuter: '#5B8547',
      irisInner: '#7AA863',
      pupilColor: '#1E171D',
      extremityMid: '#9E5262',
      extremityTip: '#6B313E',
      mouthColor: '#3D1723'
    }
  };

  const POSE_KEYS = ['classic', 'wave', 'bellyPat', 'cheer', 'shyCheek', 'wish'];
  const EXPR_KEYS = ['flat', 'joy', 'serene', 'surprised', 'wink'];

  function createStudioEnvironment(renderer) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0.0, '#ffeec2');
    bg.addColorStop(0.38, '#6f8596');
    bg.addColorStop(0.72, '#1c3430');
    bg.addColorStop(1.0, '#543f26');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);

    const lights = [
      { x: 160, y: 54, r: 78, c: 'rgba(255, 246, 220, 0.72)' },
      { x: 360, y: 66, r: 70, c: 'rgba(220, 240, 235, 0.55)' }
    ];
    lights.forEach((l) => {
      const g = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, l.r);
      g.addColorStop(0, l.c);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
      ctx.fill();
    });

    const equirectTex = new THREE.CanvasTexture(canvas);
    equirectTex.mapping = THREE.EquirectangularReflectionMapping;
    equirectTex.encoding = THREE.sRGBEncoding;

    if (THREE.PMREMGenerator) {
      const pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      const envRT = pmrem.fromEquirectangular(equirectTex);
      equirectTex.dispose();
      pmrem.dispose();
      return envRT.texture;
    }
    return equirectTex;
  }

  function createTorsoSkinTexture(preset) {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    const baseGrad = ctx.createLinearGradient(0, 0, 0, size);
    baseGrad.addColorStop(0.0, preset.mainColor);
    baseGrad.addColorStop(0.72, preset.mainColor);
    baseGrad.addColorStop(1.0, preset.shadeColor);
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, size, size);

    [0, size].forEach((bx) => {
      const backShade = ctx.createRadialGradient(bx, size * 0.58, 12, bx, size * 0.58, size * 0.30);
      backShade.addColorStop(0, 'rgba(110, 62, 0, 0.16)');
      backShade.addColorStop(1, 'rgba(110, 62, 0, 0)');
      ctx.fillStyle = backShade;
      ctx.fillRect(0, 0, size, size);
    });

    ctx.save();
    ctx.translate(size * 0.5, size * 0.61);
    ctx.scale(0.92, 1.26);
    const bellyGrad = ctx.createRadialGradient(0, 0, 20, 0, 0, 114);
    bellyGrad.addColorStop(0.0, preset.bellyColor);
    bellyGrad.addColorStop(0.65, preset.bellyColor);
    bellyGrad.addColorStop(0.88, preset.mainColor);
    bellyGrad.addColorStop(1.0, preset.mainColor);
    ctx.fillStyle = bellyGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 114, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  /**
   * 四肢黄棕渐变贴图（v=1 为肩/大腿根部主色深黄 -> v=0 为指尖/趾尖偏黄棕色）
   */
  function createLimbGradientTexture(preset) {
    const w = 64;
    const h = 256;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, preset.mainColor);
    grad.addColorStop(0.46, preset.mainColor);
    grad.addColorStop(0.68, preset.extremityMid);
    grad.addColorStop(0.86, preset.extremityTip);
    grad.addColorStop(1.0, preset.extremityTip);

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createFrogEyeTexture(preset) {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const cx = size * 0.5;
    const cy = size * 0.5;

    ctx.fillStyle = preset.irisOuter;
    ctx.fillRect(0, 0, size, size);

    const iris = ctx.createRadialGradient(cx, cy, 30, cx, cy, 120);
    iris.addColorStop(0.0, preset.irisInner);
    iris.addColorStop(0.76, preset.irisInner);
    iris.addColorStop(1.0, preset.irisOuter);
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.arc(cx, cy, 122, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = preset.pupilColor;
    ctx.beginPath();
    ctx.arc(cx, cy, 68, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.74)';
    ctx.beginPath();
    ctx.arc(cx - 21, cy - 22, 11, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function mergeBufferGeometriesSimple(geos) {
    const posList = [];
    const normList = [];
    const uvList = [];
    let totalVerts = 0;

    geos.forEach((g) => {
      const nonIndexed = g.index ? g.toNonIndexed() : g;
      if (!nonIndexed.attributes.normal) {
        nonIndexed.computeVertexNormals();
      }
      const p = nonIndexed.attributes.position.array;
      const n = nonIndexed.attributes.normal.array;
      const count = p.length / 3;
      let uvArr;
      if (nonIndexed.attributes.uv) {
        uvArr = nonIndexed.attributes.uv.array;
      } else {
        uvArr = new Float32Array(count * 2);
      }
      posList.push(p);
      normList.push(n);
      uvList.push(uvArr);
      totalVerts += count;
    });

    const mergedPos = new Float32Array(totalVerts * 3);
    const mergedNorm = new Float32Array(totalVerts * 3);
    const mergedUv = new Float32Array(totalVerts * 2);
    let offset3 = 0;
    let offset2 = 0;
    for (let i = 0; i < posList.length; i++) {
      mergedPos.set(posList[i], offset3);
      mergedNorm.set(normList[i], offset3);
      mergedUv.set(uvList[i], offset2);
      offset3 += posList[i].length;
      offset2 += uvList[i].length;
    }

    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(mergedPos, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(mergedNorm, 3));
    out.setAttribute('uv', new THREE.BufferAttribute(mergedUv, 2));
    return out;
  }

  function setConstantUV(geo, vVal) {
    const count = geo.attributes.position.count;
    const uv = new Float32Array(count * 2);
    const clamped = Math.max(0.02, Math.min(0.98, vVal));
    for (let i = 0; i < count; i++) {
      uv[i * 2] = 0.5;
      uv[i * 2 + 1] = clamped;
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return geo;
  }

  /**
   * 修长舒展版水滴梨形躯干（y: -0.43 ~ +0.86）
   */
  function buildSculptedTorsoGeometry() {
    const ctrl = [
      [-0.43, 0.001, 0.001, 0.001],
      [-0.41, 0.18,  0.19,  0.18],
      [-0.35, 0.33,  0.35,  0.33],
      [-0.24, 0.425, 0.470, 0.420],
      [-0.09, 0.455, 0.525, 0.440],
      [0.07,  0.438, 0.502, 0.405],
      [0.23,  0.375, 0.405, 0.340],
      [0.39,  0.295, 0.302, 0.270],
      [0.54,  0.240, 0.246, 0.228],
      [0.67,  0.215, 0.216, 0.210],
      [0.77,  0.172, 0.170, 0.172],
      [0.835, 0.098, 0.096, 0.098],
      [0.86,  0.001, 0.001, 0.001]
    ];

    const curveSide = new THREE.SplineCurve(ctrl.map((c) => new THREE.Vector2(c[0], c[1])));
    const curveFront = new THREE.SplineCurve(ctrl.map((c) => new THREE.Vector2(c[0], c[2])));
    const curveBack = new THREE.SplineCurve(ctrl.map((c) => new THREE.Vector2(c[0], c[3])));

    const radialSegs = 56;
    const heightSegs = 54;
    const sideSamples = curveSide.getPoints(heightSegs);
    const frontSamples = curveFront.getPoints(heightSegs);
    const backSamples = curveBack.getPoints(heightSegs);

    const positions = [];
    const uvs = [];
    const indices = [];

    for (let j = 0; j <= heightSegs; j++) {
      const v = j / heightSegs;
      const y = sideSamples[j].x;
      const rSide = Math.max(0.0005, sideSamples[j].y);
      const rFront = Math.max(0.0005, frontSamples[j].y);
      const rBack = Math.max(0.0005, backSamples[j].y);

      for (let i = 0; i <= radialSegs; i++) {
        const u = i / radialSegs;
        const phi = Math.PI + u * Math.PI * 2;
        const sinP = Math.sin(phi);
        const cosP = Math.cos(phi);

        const rz = cosP >= 0 ? rFront : rBack;
        let x = rSide * sinP;
        let z = rz * cosP;
        let py = y;

        if (cosP > 0.3 && py > 0.49 && py < 0.67) {
          const dy = (py - 0.585) / 0.078;
          const dx = x / 0.128;
          const d2 = dx * dx + dy * dy;
          if (d2 < 1.0) {
            z += Math.pow(1 - d2, 1.6) * 0.028;
          }
        }

        if (py > 0.77) {
          const dx = x / 0.052;
          const dz = (z + 0.042) / 0.052;
          const d2 = dx * dx + dz * dz;
          if (d2 < 1.0) {
            py += Math.pow(1 - d2, 1.5) * 0.032;
          }
        }

        positions.push(x, py, z);
        uvs.push(u, v);
      }
    }

    const rowStride = radialSegs + 1;
    for (let j = 0; j < heightSegs; j++) {
      for (let i = 0; i < radialSegs; i++) {
        const a = j * rowStride + i;
        const b = a + rowStride;
        const c = b + 1;
        const d = a + 1;
        indices.push(a, d, b);
        indices.push(d, c, b);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setIndex(indices);
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    return geo;
  }

  /**
   * 通用渐细手臂+三指肉手生成器（沿任意 3D 曲线路径自动对齐手掌与三指方向，并按曲线弧长 t 精准写入黄棕渐变 UV！）
   * 这使得不管是垂手、高举招手、摸肚皮、托腮还是合十许愿，渐变永远是从肩部明黄 -> 手腕过渡 -> 三指末端焦糖棕！
   */
  function buildPosedArmWithHand(curvePts, sign, handRollRad) {
    const parts = [];
    const armCurve = new THREE.CatmullRomCurve3(curvePts);
    const armSegsT = 24;
    const armSegsR = 16;
    const frames = armCurve.computeFrenetFrames(armSegsT, false);

    const armVerts = [];
    const armUvs = [];
    const armIndices = [];

    for (let j = 0; j <= armSegsT; j++) {
      const t = j / armSegsT; // 0(肩) -> 1(手腕)
      const pt = armCurve.getPointAt(t);
      const N = frames.normals[j];
      const B = frames.binormals[j];
      const rad = 0.083 * (1 - t * 0.25);
      // 肩膀 t=0 对应 v=0.98(黄)，手腕 t=1 对应 v=0.26(黄棕过渡)
      const vGrad = 0.98 - t * 0.72;

      for (let i = 0; i <= armSegsR; i++) {
        const a = (i / armSegsR) * Math.PI * 2;
        const sinA = Math.sin(a);
        const cosA = -Math.cos(a);
        armVerts.push(
          pt.x + rad * (cosA * N.x + sinA * B.x),
          pt.y + rad * (cosA * N.y + sinA * B.y),
          pt.z + rad * (cosA * N.z + sinA * B.z)
        );
        armUvs.push(0.5, vGrad);
      }
    }

    const stride = armSegsR + 1;
    for (let j = 0; j < armSegsT; j++) {
      for (let i = 0; i < armSegsR; i++) {
        const a = j * stride + i;
        const b = a + armStrideHelper(stride);
        const c = b + 1;
        const d = a + 1;
        armIndices.push(a, b, d);
        armIndices.push(b, c, d);
      }
    }
    function armStrideHelper(s) { return s; }

    const armTube = new THREE.BufferGeometry();
    armTube.setIndex(armIndices);
    armTube.setAttribute('position', new THREE.Float32BufferAttribute(armVerts, 3));
    armTube.setAttribute('uv', new THREE.Float32BufferAttribute(armUvs, 2));
    armTube.computeVertexNormals();
    parts.push(armTube);

    // 在局部手腕原点 (0,0,0)、延伸方向为 -Y 处构造标准「三指小肉手」，再旋转平移对齐到曲线末端切线！
    const handLocalParts = [];
    const palm = new THREE.SphereGeometry(0.063, 14, 12);
    palm.scale(0.88, 1.06, 0.95);
    palm.translate(0, -0.02, 0);
    setConstantUV(palm, 0.16);
    handLocalParts.push(palm);

    // 拇指（朝前偏内）
    const thumbC = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-sign * 0.022, -0.02, 0.036),
      new THREE.Vector3(-sign * 0.040, -0.068, 0.056),
      new THREE.Vector3(-sign * 0.048, -0.105, 0.048)
    ]);
    const thumbT = setConstantUV(new THREE.TubeGeometry(thumbC, 8, 0.024, 8, false), 0.05);
    const thumbTip = setConstantUV(new THREE.SphereGeometry(0.024, 8, 8), 0.03);
    thumbTip.translate(-sign * 0.048, -0.105, 0.048);
    handLocalParts.push(thumbT, thumbTip);

    // 两根并排微弯手指
    [0.022, -0.024].forEach((fz, idx) => {
      const len = idx === 0 ? 0.100 : 0.090;
      const fc = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sign * 0.006, -0.045, fz),
        new THREE.Vector3(0, -0.045 - len * 0.55, fz),
        new THREE.Vector3(-sign * 0.024, -0.045 - len, fz + 0.008)
      ]);
      const fr = idx === 0 ? 0.026 : 0.024;
      const ft = setConstantUV(new THREE.TubeGeometry(fc, 8, fr, 8, false), 0.05);
      const ftip = setConstantUV(new THREE.SphereGeometry(fr, 8, 8), 0.03);
      ftip.translate(-sign * 0.024, -0.045 - len, fz + 0.008);
      handLocalParts.push(ft, ftip);
    });

    const handMerged = mergeBufferGeometriesSimple(handLocalParts);
    if (handRollRad) {
      handMerged.rotateY(handRollRad);
    }

    // 计算手腕末端位置与切线方向，将局部 -Y 对齐到切线方向
    const wristPos = armCurve.getPointAt(1);
    const tangent = armCurve.getTangentAt(1).normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), tangent);
    const mat4 = new THREE.Matrix4().compose(wristPos, quat, new THREE.Vector3(1, 1, 1));
    handMerged.applyMatrix4(mat4);
    parts.push(handMerged);

    return mergeBufferGeometriesSimple(parts);
  }

  /**
   * 修长直立双腿 + 扇形三趾蛙脚掌（支持 stepOffset 参数制作俏皮微迈步/翘脚变化）
   */
  function buildLegAndFrogFootGeometry(sign, stepForwardZ, liftY) {
    const parts = [];
    const hipX = sign * 0.195;
    const ankleX = sign * 0.208;
    const fwd = stepForwardZ || 0;
    const lift = liftY || 0;

    const legSegsY = 18;
    const legSegsR = 18;
    const legPos = [];
    const legUv = [];
    const legIdx = [];
    for (let j = 0; j <= legSegsY; j++) {
      const t = j / legSegsY;
      const y = -0.31 - t * (0.49 - lift);
      const r = t < 0.88
        ? 0.165 * (1 - t * 0.52)
        : 0.079 + (t - 0.88) * 0.16;
      const cx = hipX + (ankleX - hipX) * t;
      const cz = -0.02 + fwd * t;
      const vGrad = Math.max(0.18, Math.min(0.98, 1.0 - Math.max(0, (t - 0.35) / 0.65) * 0.80));

      for (let i = 0; i <= legSegsR; i++) {
        const a = (i / legSegsR) * Math.PI * 2;
        legPos.push(cx + Math.cos(a) * r * 0.95, y, cz + Math.sin(a) * r * 1.04);
        legUv.push(0.5, vGrad);
      }
    }
    const stride = legSegsR + 1;
    for (let j = 0; j < legSegsY; j++) {
      for (let i = 0; i < legSegsR; i++) {
        const a = j * stride + i;
        const b = a + stride;
        const c = b + 1;
        const d = a + 1;
        legIdx.push(a, b, d);
        legIdx.push(d, b, c);
      }
    }
    const legGeo = new THREE.BufferGeometry();
    legGeo.setIndex(legIdx);
    legGeo.setAttribute('position', new THREE.Float32BufferAttribute(legPos, 3));
    legGeo.setAttribute('uv', new THREE.Float32BufferAttribute(legUv, 2));
    legGeo.computeVertexNormals();
    parts.push(legGeo);

    const footGroupParts = [];
    const heel = setConstantUV(new THREE.SphereGeometry(0.088, 14, 10), 0.12);
    heel.scale(0.95, 0.58, 1.25);
    heel.translate(0, -0.815, -0.03);
    footGroupParts.push(heel);

    const instep = setConstantUV(new THREE.SphereGeometry(0.112, 14, 10), 0.10);
    instep.scale(1.12, 0.46, 1.35);
    instep.translate(0, -0.822, 0.055);
    footGroupParts.push(instep);

    const toeAngles = [-0.34, 0, 0.34];
    const toeLengths = [0.168, 0.188, 0.168];
    const toeRadii = [0.038, 0.042, 0.038];

    toeAngles.forEach((ang, idx) => {
      const len = toeLengths[idx];
      const rad = toeRadii[idx];
      const dirX = Math.sin(ang);
      const dirZ = Math.cos(ang);

      const tCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(dirX * 0.04, -0.822, 0.05 + dirZ * 0.04),
        new THREE.Vector3(dirX * (0.04 + len * 0.55), -0.828, 0.05 + dirZ * (0.04 + len * 0.55)),
        new THREE.Vector3(dirX * (0.04 + len), -0.830, 0.05 + dirZ * (0.04 + len))
      ]);
      const tTube = setConstantUV(new THREE.TubeGeometry(tCurve, 8, rad, 10, false), 0.05);
      const tip = setConstantUV(new THREE.SphereGeometry(rad * 1.08, 10, 8), 0.03);
      tip.scale(1.05, 0.78, 1.08);
      tip.translate(dirX * (0.04 + len), -0.830, 0.05 + dirZ * (0.04 + len));
      footGroupParts.push(tTube, tip);
    });

    const footMerged = mergeBufferGeometriesSimple(footGroupParts);
    if (lift > 0) {
      // 俏皮微翘脚尖
      footMerged.translate(0, 0.82, 0);
      footMerged.rotateX(-0.22);
      footMerged.translate(0, -0.82, 0);
    }
    footMerged.rotateY(sign * 0.24);
    footMerged.translate(ankleX, lift, -0.01 + fwd);
    parts.push(footMerged);

    const allLeg = mergeBufferGeometriesSimple(parts);
    if (!lift) {
      const pAttr = allLeg.attributes.position;
      for (let i = 0; i < pAttr.count; i++) {
        if (pAttr.getY(i) < -0.858) {
          pAttr.setY(i, -0.858);
        }
      }
      allLeg.computeVertexNormals();
    }
    return allLeg;
  }

  function createFrogFactory() {
    let currentGlazeKey = 'mochi';
    let globalMoodMode = 'varied'; // 'varied' = 每只奶蛙各自展现不同神态；也可统一切换 'flat' | 'joy' | 'serene'

    const torsoGeo = buildSculptedTorsoGeometry();

    // -------- 预构建 6 套生动肢体动作的共享手臂与腿部几何体 --------
    // 1) 标准垂落左右臂
    const armDownL = buildPosedArmWithHand([
      new THREE.Vector3(-0.24, 0.35, -0.01),
      new THREE.Vector3(-0.385, 0.19, 0.01),
      new THREE.Vector3(-0.468, 0.00, 0.025),
      new THREE.Vector3(-0.472, -0.20, 0.032)
    ], -1, 0);

    const armDownR = buildPosedArmWithHand([
      new THREE.Vector3(0.24, 0.35, -0.01),
      new THREE.Vector3(0.385, 0.19, 0.01),
      new THREE.Vector3(0.468, 0.00, 0.025),
      new THREE.Vector3(0.472, -0.20, 0.032)
    ], 1, 0);

    // 2) 高举开心招手右臂（以右肩 (0.24, 0.35, 0) 为原点构建，方便在动画循环中绕肩膀实时摇手打招呼！）
    const waveShoulderOrigin = new THREE.Vector3(0.24, 0.35, 0.01);
    const armWaveLocalR = buildPosedArmWithHand([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.17, 0.06, 0.06),
      new THREE.Vector3(0.28, 0.22, 0.12),
      new THREE.Vector3(0.26, 0.38, 0.16)
    ], 1, Math.PI * 0.45);

    // 3) 双手捧/摸圆滚滚大肚皮左右臂
    const armBellyL = buildPosedArmWithHand([
      new THREE.Vector3(-0.24, 0.35, -0.01),
      new THREE.Vector3(-0.40, 0.16, 0.14),
      new THREE.Vector3(-0.36, -0.02, 0.36),
      new THREE.Vector3(-0.20, -0.10, 0.49)
    ], -1, -0.5);

    const armBellyR = buildPosedArmWithHand([
      new THREE.Vector3(0.24, 0.35, -0.01),
      new THREE.Vector3(0.40, 0.16, 0.14),
      new THREE.Vector3(0.36, -0.02, 0.36),
      new THREE.Vector3(0.20, -0.10, 0.49)
    ], 1, 0.5);

    // 4) 双手朝上欢呼接星光左右臂
    const armCheerL = buildPosedArmWithHand([
      new THREE.Vector3(-0.24, 0.35, 0.01),
      new THREE.Vector3(-0.39, 0.44, 0.08),
      new THREE.Vector3(-0.46, 0.60, 0.14),
      new THREE.Vector3(-0.41, 0.75, 0.18)
    ], -1, -Math.PI * 0.35);

    const armCheerR = buildPosedArmWithHand([
      new THREE.Vector3(0.24, 0.35, 0.01),
      new THREE.Vector3(0.39, 0.44, 0.08),
      new THREE.Vector3(0.46, 0.60, 0.14),
      new THREE.Vector3(0.41, 0.75, 0.18)
    ], 1, Math.PI * 0.35);

    // 5) 单手托腮好奇思考左臂
    const armCheekL = buildPosedArmWithHand([
      new THREE.Vector3(-0.24, 0.35, 0.01),
      new THREE.Vector3(-0.37, 0.25, 0.18),
      new THREE.Vector3(-0.30, 0.38, 0.28),
      new THREE.Vector3(-0.17, 0.50, 0.27)
    ], -1, -0.4);

    // 6) 双手胸前合拢许愿左右臂
    const armWishL = buildPosedArmWithHand([
      new THREE.Vector3(-0.24, 0.35, 0.01),
      new THREE.Vector3(-0.36, 0.22, 0.19),
      new THREE.Vector3(-0.22, 0.21, 0.37),
      new THREE.Vector3(-0.07, 0.28, 0.41)
    ], -1, -0.7);

    const armWishR = buildPosedArmWithHand([
      new THREE.Vector3(0.24, 0.35, 0.01),
      new THREE.Vector3(0.36, 0.22, 0.19),
      new THREE.Vector3(0.22, 0.21, 0.37),
      new THREE.Vector3(0.07, 0.28, 0.41)
    ], 1, 0.7);

    // 腿部：标准站立腿 + 俏皮微迈步翘脚右腿
    const legStdL = buildLegAndFrogFootGeometry(-1, 0, 0);
    const legStdR = buildLegAndFrogFootGeometry(1, 0, 0);
    const legStepR = buildLegAndFrogFootGeometry(1, 0.09, 0.055);

    // -------- 预构建 5 套生动神态的共享五官几何体 --------
    const eyelidRingGeo = new THREE.TorusGeometry(0.054, 0.0135, 14, 28);
    eyelidRingGeo.scale(1.0, 1.06, 0.72);

    const eyeballGeo = new THREE.SphereGeometry(0.052, 24, 20);
    eyeballGeo.scale(1.0, 1.05, 0.68);
    const eyeUv = eyeballGeo.attributes.uv;
    const eyePos = eyeballGeo.attributes.position;
    for (let i = 0; i < eyePos.count; i++) {
      const ex = eyePos.getX(i) / 0.052;
      const ey = eyePos.getY(i) / (0.052 * 1.05);
      const ez = eyePos.getZ(i);
      if (ez > -0.01) {
        eyeUv.setXY(i, 0.5 + ex * 0.47, 0.5 + ey * 0.47);
      } else {
        eyeUv.setXY(i, 0.02, 0.02);
      }
    }

    function createCrescentEyeGeo(sign) {
      const cx = sign * 0.118;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(cx - 0.043, 0.665, 0.182),
        new THREE.Vector3(cx, 0.694, 0.199),
        new THREE.Vector3(cx + 0.043, 0.665, 0.182)
      ]);
      return new THREE.TubeGeometry(curve, 12, 0.0105, 8, false);
    }
    const leftCrescentGeo = createCrescentEyeGeo(-1);
    const rightCrescentGeo = createCrescentEyeGeo(1);

    // 嘴型 1：招牌呆萌平直一字嘴 (flat)
    const flatMouthGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.084, 0.583, 0.236),
        new THREE.Vector3(-0.042, 0.582, 0.254),
        new THREE.Vector3(0, 0.582, 0.260),
        new THREE.Vector3(0.042, 0.582, 0.254),
        new THREE.Vector3(0.084, 0.583, 0.236)
      ]),
      14,
      0.0085,
      8,
      false
    );

    // 嘴型 2：温柔上扬浅笑弧嘴 (serene & wink 共用)
    const gentleSmileGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.078, 0.594, 0.236),
        new THREE.Vector3(-0.038, 0.576, 0.255),
        new THREE.Vector3(0, 0.572, 0.261),
        new THREE.Vector3(0.038, 0.576, 0.255),
        new THREE.Vector3(0.078, 0.594, 0.236)
      ]),
      14,
      0.0085,
      8,
      false
    );

    // 嘴型 3：开心微笑嘴（扁平贴面半月形笑口 + 底部一小抹柔和暗粉小舌，自然不突兀）
    const joyMouthGeo = new THREE.SphereGeometry(0.048, 16, 12);
    joyMouthGeo.scale(1.32, 0.58, 0.24);
    const tongueGeo = new THREE.SphereGeometry(0.026, 12, 10);
    tongueGeo.scale(1.15, 0.42, 0.26);

    // 嘴型 4：呆萌好奇微张小圆 'o' 嘴 (surprised)
    const surprisedMouthGeo = new THREE.SphereGeometry(0.026, 14, 12);
    surprisedMouthGeo.scale(0.95, 1.15, 0.55);

    // 头顶金色挂件五金与少量圣诞帽
    const capBaseGeo = new THREE.CylinderGeometry(0.034, 0.046, 0.026, 16);
    const eyeletGeo = new THREE.TorusGeometry(0.044, 0.011, 10, 22);
    const wireGeo = new THREE.CylinderGeometry(0.0055, 0.0055, 0.24, 8);

    const santaBrimGeo = new THREE.TorusGeometry(0.112, 0.032, 12, 24);
    const santaConeGeo = new THREE.ConeGeometry(0.112, 0.22, 22);
    const pompomGeo = new THREE.SphereGeometry(0.040, 12, 10);

    // -------- 共享材质 --------
    const preset = GLAZE_PRESETS[currentGlazeKey];

    const torsoMat = new THREE.MeshPhysicalMaterial({
      map: createTorsoSkinTexture(preset),
      roughness: 0.75,
      metalness: 0.0,
      clearcoat: 0.04,
      clearcoatRoughness: 0.72,
      reflectivity: 0.18,
      envMapIntensity: 0.26
    });

    const limbGradMat = new THREE.MeshPhysicalMaterial({
      map: createLimbGradientTexture(preset),
      roughness: 0.77,
      metalness: 0.0,
      clearcoat: 0.03,
      clearcoatRoughness: 0.75,
      reflectivity: 0.16,
      envMapIntensity: 0.26
    });

    const eyelidMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(preset.mainColor),
      roughness: 0.75,
      metalness: 0.0,
      clearcoat: 0.04,
      envMapIntensity: 0.26
    });

    const eyeballMat = new THREE.MeshPhysicalMaterial({
      map: createFrogEyeTexture(preset),
      roughness: 0.18,
      metalness: 0.0,
      clearcoat: 0.82,
      clearcoatRoughness: 0.14
    });

    const mouthLineMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(preset.mouthColor),
      roughness: 0.68
    });

    const mouthInnerMat = new THREE.MeshStandardMaterial({
      color: 0x5c1824,
      roughness: 0.74
    });

    const tongueMat = new THREE.MeshStandardMaterial({
      color: 0xd46a7e,
      roughness: 0.68
    });

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffd563,
      roughness: 0.24,
      metalness: 0.88,
      emissive: 0x3b2504,
      emissiveIntensity: 0.22
    });

    const santaRedMat = new THREE.MeshStandardMaterial({
      color: 0xc21d30,
      roughness: 0.72
    });

    const fleeceWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xfffaf0,
      roughness: 0.9
    });

    const instances = [];

    function applyExpressionToInstance(ud, exprKey) {
      // 眼睛状态：
      // flat / joy / surprised -> 左右均睁眼
      // serene -> 左右均弯眼
      // wink -> 左睁眼 + 右弯眼！
      ud.leftOpenEye.visible = exprKey !== 'serene';
      ud.rightOpenEye.visible = exprKey !== 'serene' && exprKey !== 'wink';
      ud.leftCrescentEye.visible = exprKey === 'serene';
      ud.rightCrescentEye.visible = exprKey === 'serene' || exprKey === 'wink';

      // 嘴巴状态：
      ud.flatMouthMesh.visible = exprKey === 'flat';
      ud.gentleSmileMesh.visible = exprKey === 'serene' || exprKey === 'wink';
      ud.joyMouthGroup.visible = exprKey === 'joy';
      ud.surprisedMouthMesh.visible = exprKey === 'surprised';
    }

    /**
     * 创建一只带独立神态与动作的 3D 奶蛙
     */
    function createFrogInstance(options) {
      const opts = options || {};
      const idx = opts.index || 0;
      const poseKey = opts.pose || POSE_KEYS[idx % POSE_KEYS.length];
      // 让动作和自然搭配的神态组合更和谐生动（以呆萌一字嘴、浅笑、弯眼、Wink、小圆o嘴与开心笑丰富交错）
      const defaultExprMap = ['flat', 'wink', 'flat', 'serene', 'surprised', 'joy', 'flat', 'serene', 'flat', 'wink'];
      const ownExpr = opts.expr || defaultExprMap[(idx * 3 + 1) % defaultExprMap.length];

      const root = new THREE.Group();
      const figure = new THREE.Group();
      root.add(figure);

      const torsoMesh = new THREE.Mesh(torsoGeo, torsoMat);
      figure.add(torsoMesh);

      // -------- 根据 poseKey 装配对应肢体动作 --------
      let leftArmMesh;
      let rightArmMesh;
      let wavePivot = null;
      let bodyTiltZ = 0;
      let bodyPitchX = 0;

      if (poseKey === 'wave') {
        leftArmMesh = new THREE.Mesh(armDownL, limbGradMat);
        wavePivot = new THREE.Group();
        wavePivot.position.copy(waveShoulderOrigin);
        rightArmMesh = new THREE.Mesh(armWaveLocalR, limbGradMat);
        wavePivot.add(rightArmMesh);
        figure.add(leftArmMesh, wavePivot);
        bodyTiltZ = -0.07; // 招手时呆萌微歪身
      } else if (poseKey === 'bellyPat') {
        leftArmMesh = new THREE.Mesh(armBellyL, limbGradMat);
        rightArmMesh = new THREE.Mesh(armBellyR, limbGradMat);
        figure.add(leftArmMesh, rightArmMesh);
        bodyPitchX = -0.06; // 摸大肚皮时满足地微微后仰挺肚肚
      } else if (poseKey === 'cheer') {
        leftArmMesh = new THREE.Mesh(armCheerL, limbGradMat);
        rightArmMesh = new THREE.Mesh(armCheerR, limbGradMat);
        figure.add(leftArmMesh, rightArmMesh);
      } else if (poseKey === 'shyCheek') {
        leftArmMesh = new THREE.Mesh(armCheekL, limbGradMat);
        rightArmMesh = new THREE.Mesh(armDownR, limbGradMat);
        figure.add(leftArmMesh, rightArmMesh);
        bodyTiltZ = 0.085; // 托腮好奇歪头
      } else if (poseKey === 'wish') {
        leftArmMesh = new THREE.Mesh(armWishL, limbGradMat);
        rightArmMesh = new THREE.Mesh(armWishR, limbGradMat);
        figure.add(leftArmMesh, rightArmMesh);
      } else {
        leftArmMesh = new THREE.Mesh(armDownL, limbGradMat);
        rightArmMesh = new THREE.Mesh(armDownR, limbGradMat);
        figure.add(leftArmMesh, rightArmMesh);
      }

      // 腿部：部分动作搭配俏皮微迈步/翘脚右腿
      const usePlayfulStep = poseKey === 'wave' || poseKey === 'shyCheek' || poseKey === 'cheer';
      const leftLegMesh = new THREE.Mesh(legStdL, limbGradMat);
      const rightLegMesh = new THREE.Mesh(usePlayfulStep ? legStepR : legStdR, limbGradMat);
      figure.add(leftLegMesh, rightLegMesh);

      figure.rotation.z = bodyTiltZ;
      figure.rotation.x = bodyPitchX;

      // -------- 装配全套可切换五官 --------
      function buildSocketedEye(sign) {
        const g = new THREE.Group();
        g.position.set(sign * 0.118, 0.675, 0.172);
        g.rotation.y = sign * 0.42;
        g.rotation.x = -0.09;
        const rim = new THREE.Mesh(eyelidRingGeo, eyelidMat);
        rim.position.z = 0.008;
        const ball = new THREE.Mesh(eyeballGeo, eyeballMat);
        g.add(ball, rim);
        return g;
      }

      const leftOpenEye = buildSocketedEye(-1);
      const rightOpenEye = buildSocketedEye(1);
      const leftCrescentEye = new THREE.Mesh(leftCrescentGeo, mouthLineMat);
      const rightCrescentEye = new THREE.Mesh(rightCrescentGeo, mouthLineMat);
      figure.add(leftOpenEye, rightOpenEye, leftCrescentEye, rightCrescentEye);

      const flatMouthMesh = new THREE.Mesh(flatMouthGeo, mouthLineMat);
      const gentleSmileMesh = new THREE.Mesh(gentleSmileGeo, mouthLineMat);

      const joyMouthGroup = new THREE.Group();
      const cavity = new THREE.Mesh(joyMouthGeo, mouthInnerMat);
      cavity.position.set(0, 0.578, 0.250);
      const tongue = new THREE.Mesh(tongueGeo, tongueMat);
      tongue.position.set(0, 0.568, 0.254);
      joyMouthGroup.add(cavity, tongue);

      const surprisedMouthMesh = new THREE.Mesh(surprisedMouthGeo, mouthInnerMat);
      surprisedMouthMesh.position.set(0, 0.576, 0.252);

      figure.add(flatMouthMesh, gentleSmileMesh, joyMouthGroup, surprisedMouthMesh);

      // 头顶金色挂环
      const hangerGroup = new THREE.Group();
      const capBase = new THREE.Mesh(capBaseGeo, goldMat);
      capBase.position.set(0, 0.865, -0.01);
      const eyelet = new THREE.Mesh(eyeletGeo, goldMat);
      eyelet.position.set(0, 0.912, -0.01);
      const wire = new THREE.Mesh(wireGeo, goldMat);
      wire.position.set(0, 1.04, -0.01);
      hangerGroup.add(capBase, eyelet, wire);
      figure.add(hangerGroup);

      if (opts.accessory === 'hat') {
        const hatGroup = new THREE.Group();
        const brim = new THREE.Mesh(santaBrimGeo, fleeceWhiteMat);
        brim.rotation.x = Math.PI * 0.5;
        const cone = new THREE.Mesh(santaConeGeo, santaRedMat);
        cone.position.set(0.015, 0.105, 0);
        cone.rotation.z = -0.14;
        const pom = new THREE.Mesh(pompomGeo, fleeceWhiteMat);
        pom.position.set(0.032, 0.22, 0);
        hatGroup.add(brim, cone, pom);
        hatGroup.position.set(0.098, 0.805, -0.02);
        hatGroup.rotation.z = -0.34;
        figure.add(hatGroup);
      }

      const ud = {
        kind: 'frog',
        frogIndex: idx,
        poseKey,
        ownExpr,
        figure,
        wavePivot,
        bodyTiltZ,
        bodyPitchX,
        hangerGroup,
        leftOpenEye,
        rightOpenEye,
        leftCrescentEye,
        rightCrescentEye,
        flatMouthMesh,
        gentleSmileMesh,
        joyMouthGroup,
        surprisedMouthMesh,
        boingTime: -10
      };
      root.userData = ud;

      const activeExpr = globalMoodMode === 'varied' ? ownExpr : globalMoodMode;
      applyExpressionToInstance(ud, activeExpr);

      torsoMesh.userData.hitOwner = root;
      leftArmMesh.userData.hitOwner = root;
      rightArmMesh.userData.hitOwner = root;
      leftLegMesh.userData.hitOwner = root;
      rightLegMesh.userData.hitOwner = root;

      instances.push(root);
      return root;
    }

    function setGlaze(glazeKey) {
      if (!GLAZE_PRESETS[glazeKey]) return;
      currentGlazeKey = glazeKey;
      const p = GLAZE_PRESETS[glazeKey];

      const nextTorsoTex = createTorsoSkinTexture(p);
      const nextLimbTex = createLimbGradientTexture(p);
      const nextEyeTex = createFrogEyeTexture(p);

      if (torsoMat.map) torsoMat.map.dispose();
      if (limbGradMat.map) limbGradMat.map.dispose();
      if (eyeballMat.map) eyeballMat.map.dispose();

      torsoMat.map = nextTorsoTex;
      torsoMat.needsUpdate = true;

      limbGradMat.map = nextLimbTex;
      limbGradMat.needsUpdate = true;

      eyeballMat.map = nextEyeTex;
      eyeballMat.needsUpdate = true;

      eyelidMat.color.set(p.mainColor);
      mouthLineMat.color.set(p.mouthColor);
    }

    /**
     * 设置神态模式：
     * - 'varied'：百变神态（每只奶蛙恢复自己专属的神态：呆萌 / 大笑 / 弯眼 / 好奇o嘴 / Wink）
     * - 'flat' | 'joy' | 'serene'：全员统一展示指定表情
     */
    function setMood(moodKey) {
      const normalized = moodKey === 'smile' ? 'flat' : moodKey;
      globalMoodMode = normalized;
      instances.forEach((inst) => {
        const ud = inst.userData;
        const targetExpr = normalized === 'varied' ? ud.ownExpr : normalized;
        applyExpressionToInstance(ud, targetExpr);
      });
    }

    return {
      createFrogInstance,
      setGlaze,
      setMood,
      POSE_KEYS,
      EXPR_KEYS,
      FOOT_BOTTOM_Y: -0.858,
      getInstances: () => instances
    };
  }

  FrogTree.createStudioEnvironment = createStudioEnvironment;
  FrogTree.createFrogFactory = createFrogFactory;
})(window);
