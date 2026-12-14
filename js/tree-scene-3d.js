/**
 * Three.js 梦幻星尘粒子螺旋光丝 3D 圣诞树 + 66+ 只百变神态动作奶蛙 + 精巧迷你 3D 祝福信封引擎
 */
(function (global) {
  const FrogTree = (global.FrogTree = global.FrogTree || {});

  // 4 套高定星夜粒子与流光丝带配色
  const PALETTES = {
    emerald: {
      primary: '#4ce8b3',
      secondary: '#ffe082',
      accent: '#a6f7dc',
      ribbonA: 0xffe596,
      ribbonB: 0x6ff2c5,
      ringColor: 0xffda75,
      fogColor: 0x06121e,
      pointLightA: 0xffe49c,
      pointLightB: 0x45d9a8
    },
    aurora: {
      primary: '#72d6ff',
      secondary: '#d5b8ff',
      accent: '#ffffff',
      ribbonA: 0x9be4ff,
      ribbonB: 0xc9a8ff,
      ringColor: 0x9be4ff,
      fogColor: 0x061128,
      pointLightA: 0xa6e3ff,
      pointLightB: 0xb388ff
    },
    crimson: {
      primary: '#ff6e7f',
      secondary: '#ffd86b',
      accent: '#ffe9b3',
      ribbonA: 0xffd873,
      ribbonB: 0xff6b7e,
      ringColor: 0xffd269,
      fogColor: 0x160814,
      pointLightA: 0xffd478,
      pointLightB: 0xff5c72
    },
    sakura: {
      primary: '#ff9ec7',
      secondary: '#ffe3a3',
      accent: '#e2b8ff',
      ribbonA: 0xffc4de,
      ribbonB: 0xffe39f,
      ringColor: 0xffbfd9,
      fogColor: 0x110b24,
      pointLightA: 0xffcae2,
      pointLightB: 0xd59cff
    }
  };

  // 5 种精巧迷你 3D 信封配色
  const ENVELOPE_STYLES = {
    crimson: { bg1: '#dc3d4e', bg2: '#991b2a', flap: '#eb5262', border: '#ffd984', text: '#fff7e6' },
    cream:   { bg1: '#fff4d6', bg2: '#e2c283', flap: '#fffaf0', border: '#c48723', text: '#4a3319' },
    midnight:{ bg1: '#355cb5', bg2: '#1b316b', flap: '#4771cf', border: '#a8d4ff', text: '#f0f7ff' },
    pine:    { bg1: '#297d65', bg2: '#144a3b', flap: '#37967b', border: '#a8f0d4', text: '#edfff8' },
    blush:   { bg1: '#e6819e', bg2: '#b24b69', flap: '#f299b3', border: '#ffe6ee', text: '#fff7fa' }
  };

  // 按不同动作定制专属互动台词，点不同姿态的奶蛙回应更有趣！
  const POSE_QUOTES = {
    classic: [
      '呱~ 呆萌站好守护整棵星光圣诞树，祝你平安喜乐 ✨',
      '虽然我表面沉默呆萌，心里其实超开心看到你来呀！'
    ],
    wave: [
      '嗨嗨！挥挥我的三指小手，把圣诞好运招到你身边 👋',
      '看到我在朝你招手了吗？快写一封祝福挂上来吧 💌'
    ],
    bellyPat: [
      '拍拍圆滚滚的大肚皮，祝你今年冬天吃嘛嘛香、幸福感爆棚 🍮',
      '肚子里装满了热可可和圣诞祝福，分你一大半！'
    ],
    cheer: [
      '耶！高举双手接住漫天星尘，明年一定万事胜意 🌟',
      '下雪啦！祝你每天都有值得欢呼的小惊喜 ❄️'
    ],
    shyCheek: [
      '歪头托腮偷偷看你一眼~ 你今天许了什么圣诞心愿呀？',
      '嗯……在想怎么把最亮的星星打包送给你 ⭐'
    ],
    wish: [
      '双手合拢替你许个愿：岁岁常欢愉，年年皆胜意 🎄',
      '嘘——对着旋转的星夜粒子树许愿超灵验的哦！'
    ]
  };

  function createGlowDotTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0.0, 'rgba(255, 255, 255, 1)');
    g.addColorStop(0.32, 'rgba(255, 250, 235, 0.82)');
    g.addColorStop(0.7, 'rgba(255, 240, 200, 0.22)');
    g.addColorStop(1.0, 'rgba(255, 240, 200, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
  }

  function createMiniEnvelopeTexture(wish) {
    const w = 320;
    const h = 224;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const st = ENVELOPE_STYLES[wish.color] || ENVELOPE_STYLES.crimson;

    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, st.bg1);
    bg.addColorStop(1, st.bg2);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(w * 0.5, h * 0.46);
    ctx.lineTo(w, h);
    ctx.stroke();

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = st.flap;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w * 0.5, h * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = st.border;
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.globalAlpha = 1;

    const authorLabel = String(wish.author || '好友').slice(0, 8);
    ctx.fillStyle = st.text;
    ctx.font = 'bold 24px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(authorLabel, w * 0.5, h - 24);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createWaxSealTexture(sealEmoji) {
    const size = 96;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    const g = ctx.createRadialGradient(32, 28, 4, 48, 48, 46);
    g.addColorStop(0, '#fff3be');
    g.addColorStop(0.55, '#eab344');
    g.addColorStop(1, '#9e6514');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(48, 48, 45, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '40px "Segoe UI Emoji", "Apple Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sealEmoji || '🐸', 48, 51);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createMiniPhotoSlipTexture(photoSrc) {
    const w = 160;
    const h = 180;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;

    function draw(imgEl) {
      ctx.fillStyle = '#fffdf8';
      ctx.fillRect(0, 0, w, h);
      const pad = 12;
      const iw = w - pad * 2;
      const ih = h - pad * 2 - 18;
      ctx.fillStyle = '#182b49';
      ctx.fillRect(pad, pad, iw, ih);

      if (imgEl) {
        const sc = Math.max(iw / imgEl.width, ih / imgEl.height);
        const sw = iw / sc;
        const sh = ih / sc;
        ctx.drawImage(
          imgEl,
          (imgEl.width - sw) * 0.5,
          (imgEl.height - sh) * 0.5,
          sw,
          sh,
          pad,
          pad,
          iw,
          ih
        );
      }
      tex.needsUpdate = true;
    }

    draw(null);
    if (photoSrc) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => draw(img);
      img.src = photoSrc;
    }
    return tex;
  }

  function createTreeScene3D(container, callbacks) {
    const cb = callbacks || {};

    // -------- 1. 场景、相机与渲染器 --------
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(PALETTES.emerald.fogColor, 0.017);

    const camera = new THREE.PerspectiveCamera(
      44,
      window.innerWidth / window.innerHeight,
      0.1,
      120
    );
    camera.position.set(0, 0.35, 18.0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    container.appendChild(renderer.domElement);

    scene.environment = FrogTree.createStudioEnvironment(renderer);

    // -------- 2. 柔和塑形灯光（保持奶蛙深暖黄色浓郁立体不泛白） --------
    const ambientLight = new THREE.AmbientLight(0xdceeff, 0.42);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xfff1c8, 0x142b3b, 0.45);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffefc7, 0.85);
    keyLight.position.set(7, 11, 10);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7be8d0, 0.50);
    rimLight.position.set(-8, 6, -9);
    scene.add(rimLight);

    const coreLightA = new THREE.PointLight(PALETTES.emerald.pointLightA, 0.82, 22);
    coreLightA.position.set(0, 2.2, 2.5);
    const coreLightB = new THREE.PointLight(PALETTES.emerald.pointLightB, 0.78, 22);
    coreLightB.position.set(0, -2.5, -2.5);
    scene.add(coreLightA, coreLightB);

    // -------- 3. 梦幻星尘粒子螺旋光丝圣诞树 --------
    const treeGroup = new THREE.Group();
    scene.add(treeGroup);

    const glowDotTex = createGlowDotTexture();
    const TREE_BOTTOM_Y = -5.2;
    const TREE_TOP_Y = 5.6;
    const TREE_HEIGHT = TREE_TOP_Y - TREE_BOTTOM_Y; // 10.8
    const TREE_BASE_RADIUS = 4.55;

    function coneRadiusAt(t) {
      return Math.pow(1 - t, 0.92) * TREE_BASE_RADIUS;
    }

    // 3.1 核心香槟金渐细中轴树干
    const trunkGeo = new THREE.CylinderGeometry(0.07, 0.34, TREE_HEIGHT + 0.4, 28);
    const trunkMat = new THREE.MeshStandardMaterial({
      color: 0xc9a072,
      roughness: 0.42,
      metalness: 0.38,
      emissive: 0x3b2612,
      emissiveIntensity: 0.24
    });
    const trunkMesh = new THREE.Mesh(trunkGeo, trunkMat);
    trunkMesh.position.y = (TREE_BOTTOM_Y + TREE_TOP_Y) * 0.5 - 0.15;
    treeGroup.add(trunkMesh);

    // 3.2 5200 颗高密度分层裙摆星尘粒子云
    const FOLIAGE_COUNT = 5200;
    const foliageGeo = new THREE.BufferGeometry();
    const foliagePos = new Float32Array(FOLIAGE_COUNT * 3);
    const foliageColors = new Float32Array(FOLIAGE_COUNT * 3);
    const foliageSeeds = new Float32Array(FOLIAGE_COUNT);

    for (let i = 0; i < FOLIAGE_COUNT; i++) {
      const u = Math.random();
      const t = 1 - Math.pow(u, 0.58);
      const y = TREE_BOTTOM_Y + 0.32 + t * (TREE_HEIGHT - 0.32);
      const maxR = coneRadiusAt(t);
      const shell = 0.36 + 0.68 * Math.pow(Math.random(), 0.45);
      const tierWave = 1 + 0.08 * Math.sin(t * Math.PI * 15);
      const r = maxR * shell * tierWave;
      const theta = Math.random() * Math.PI * 2;

      foliagePos[i * 3] = Math.cos(theta) * r;
      foliagePos[i * 3 + 1] = y;
      foliagePos[i * 3 + 2] = Math.sin(theta) * r;
      foliageSeeds[i] = Math.random();
    }
    foliageGeo.setAttribute('position', new THREE.BufferAttribute(foliagePos, 3));
    foliageGeo.setAttribute('color', new THREE.BufferAttribute(foliageColors, 3));

    const foliageMat = new THREE.PointsMaterial({
      size: 0.145,
      map: glowDotTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    treeGroup.add(new THREE.Points(foliageGeo, foliageMat));

    function applyPaletteToFoliage(pal) {
      const c1 = new THREE.Color(pal.primary);
      const c2 = new THREE.Color(pal.secondary);
      const c3 = new THREE.Color(pal.accent);
      const colAttr = foliageGeo.attributes.color;
      for (let i = 0; i < FOLIAGE_COUNT; i++) {
        const s = foliageSeeds[i];
        const c = s < 0.56 ? c1 : s < 0.84 ? c2 : c3;
        colAttr.setXYZ(i, c.r, c.g, c.b);
      }
      colAttr.needsUpdate = true;
    }
    applyPaletteToFoliage(PALETTES.emerald);

    // 3.3 双螺旋流光丝带灯轨 + 16 颗流动追光星珠
    const SPIRAL_TURNS = 7.2;
    function buildSpiralCurve(turns, phaseOffset, radiusOffset) {
      const pts = [];
      const steps = 160;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const y = TREE_BOTTOM_Y + 0.35 + t * (TREE_HEIGHT - 0.32);
        const r = coneRadiusAt(t) * 1.02 + radiusOffset * (1 - t * 0.7);
        const angle = t * Math.PI * 2 * turns + phaseOffset;
        pts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
      }
      return new THREE.CatmullRomCurve3(pts);
    }

    const spiralCurveA = buildSpiralCurve(SPIRAL_TURNS, 0, 0.05);
    const spiralCurveB = buildSpiralCurve(SPIRAL_TURNS, Math.PI, 0.02);

    const ribbonMatA = new THREE.MeshBasicMaterial({
      color: PALETTES.emerald.ribbonA,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending
    });
    const ribbonMatB = new THREE.MeshBasicMaterial({
      color: PALETTES.emerald.ribbonB,
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending
    });

    treeGroup.add(
      new THREE.Mesh(new THREE.TubeGeometry(spiralCurveA, 220, 0.025, 8, false), ribbonMatA),
      new THREE.Mesh(new THREE.TubeGeometry(spiralCurveB, 220, 0.017, 8, false), ribbonMatB)
    );

    const pulseOrbs = [];
    for (let i = 0; i < 16; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowDotTex,
          color: i % 2 === 0 ? 0xfff0b3 : 0x9ef7dc,
          transparent: true,
          opacity: 0.92,
          blending: THREE.AdditiveBlending
        })
      );
      const scale = 0.32 + (i % 3) * 0.1;
      sp.scale.set(scale, scale, 1);
      treeGroup.add(sp);
      pulseOrbs.push({
        sprite: sp,
        curve: i % 2 === 0 ? spiralCurveA : spiralCurveB,
        t: i / 16,
        speed: 0.036 + (i % 4) * 0.008
      });
    }

    // 3.4 树顶耀眼立体四角星 + 双层交叉旋转星轨金环
    const starGroup = new THREE.Group();
    starGroup.position.set(0, TREE_TOP_Y + 0.45, 0);
    treeGroup.add(starGroup);

    const starCoreMat = new THREE.MeshStandardMaterial({
      color: 0xfff6d1,
      emissive: 0xffd768,
      emissiveIntensity: 0.9,
      roughness: 0.16,
      metalness: 0.32
    });
    const starOcta = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), starCoreMat);
    starOcta.scale.set(1.0, 1.32, 0.46);
    starGroup.add(starOcta);

    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xffe49e,
      emissive: 0xffc84a,
      emissiveIntensity: 0.45,
      roughness: 0.2,
      metalness: 0.85
    });
    const orbitRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.018, 12, 64), ringMat);
    orbitRing1.rotation.x = 0.65;
    orbitRing1.rotation.y = 0.42;
    const orbitRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.015, 12, 64), ringMat);
    orbitRing2.rotation.x = -0.58;
    orbitRing2.rotation.y = -0.45;
    starGroup.add(orbitRing1, orbitRing2);

    const starHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowDotTex,
        color: 0xffe89e,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending
      })
    );
    starHalo.scale.set(3.3, 3.3, 1);
    starGroup.add(starHalo);
    starOcta.userData = { kind: 'star' };

    // 3.5 同心多环发光圆形舞台底座
    const stageGroup = new THREE.Group();
    stageGroup.position.y = TREE_BOTTOM_Y - 0.38;
    treeGroup.add(stageGroup);

    const stageDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(3.55, 3.8, 0.14, 64),
      new THREE.MeshStandardMaterial({
        color: 0x0d1a2d,
        roughness: 0.25,
        metalness: 0.65
      })
    );
    stageGroup.add(stageDisc);

    const stageRings = [];
    [2.2, 3.6, 4.85, 5.75].forEach((radius, idx) => {
      const rMesh = new THREE.Mesh(
        new THREE.TorusGeometry(radius, idx === 1 ? 0.032 : 0.018, 12, 96),
        new THREE.MeshBasicMaterial({
          color: PALETTES.emerald.ringColor,
          transparent: true,
          opacity: idx === 1 ? 0.75 : 0.34,
          blending: THREE.AdditiveBlending
        })
      );
      rMesh.rotation.x = Math.PI * 0.5;
      rMesh.position.y = 0.08;
      stageGroup.add(rMesh);
      stageRings.push(rMesh);
    });

    // 3.6 马卡龙磨砂彩球与多面体水晶菱形宝石点缀
    const pastelColors = [0x80edd1, 0xfff3e0, 0xffb3c8, 0xa3d8ff, 0xffe082];
    const baubleGeo = new THREE.SphereGeometry(0.145, 18, 14);
    const gemGeo = new THREE.OctahedronGeometry(0.155, 0);
    gemGeo.scale(0.82, 1.38, 0.82);

    for (let i = 0; i < 42; i++) {
      const t = 0.07 + (i / 42) * 0.86;
      const y = TREE_BOTTOM_Y + 0.4 + t * (TREE_HEIGHT - 0.5);
      const r = coneRadiusAt(t) * 0.95;
      const angle = i * 2.39996 + 1.25;
      const colorHex = pastelColors[i % pastelColors.length];

      const mesh =
        i % 3 === 0
          ? new THREE.Mesh(
              gemGeo,
              new THREE.MeshPhysicalMaterial({
                color: colorHex,
                roughness: 0.12,
                metalness: 0.1,
                clearcoat: 1.0,
                transparent: true,
                opacity: 0.88
              })
            )
          : new THREE.Mesh(
              baubleGeo,
              new THREE.MeshPhysicalMaterial({
                color: colorHex,
                roughness: 0.28,
                metalness: 0.08,
                clearcoat: 0.65
              })
            );
      mesh.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      treeGroup.add(mesh);
    }

    // -------- 4. 全空间 3D 飘雪 --------
    const SNOW_COUNT = 680;
    const snowGeo = new THREE.BufferGeometry();
    const snowPos = new Float32Array(SNOW_COUNT * 3);
    const snowVel = [];
    for (let i = 0; i < SNOW_COUNT; i++) {
      snowPos[i * 3] = (Math.random() - 0.5) * 34;
      snowPos[i * 3 + 1] = (Math.random() - 0.5) * 24;
      snowPos[i * 3 + 2] = (Math.random() - 0.5) * 30;
      snowVel.push({
        vy: 0.55 + Math.random() * 1.15,
        sway: Math.random() * Math.PI * 2,
        amp: 0.2 + Math.random() * 0.5
      });
    }
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    const snowPoints = new THREE.Points(
      snowGeo,
      new THREE.PointsMaterial({
        size: 0.18,
        map: glowDotTex,
        color: 0xeef7ff,
        transparent: true,
        opacity: 0.76,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    scene.add(snowPoints);

    // -------- 5. 66 只百变神态动作 3D 奶蛙智能螺旋挂载 & 聚会系统 --------
    const frogFactory = FrogTree.createFrogFactory();
    const frogEntries = [];
    const clickableMeshes = [starOcta];
    let gatherActive = false;

    function computeFrogTreeTransform(index, totalCount) {
      const goldenAngle = 2.39996323;
      const u = (index + 0.5) / totalCount;
      // 下密上疏匹配圆锥表面积，使 66 只奶蛙分布饱满且彼此留有呼吸空间
      const t = 0.04 + 0.89 * (1 - Math.pow(1 - u, 0.72));
      const y = TREE_BOTTOM_Y + 0.58 + t * (TREE_HEIGHT - 0.82);
      const r = coneRadiusAt(t) * 1.03 + 0.20;
      const angle = index * goldenAngle;

      // 保持修长醒目的大比例（底部约 0.86，顶部约 0.62）
      const scale = 0.86 - t * 0.24;
      return {
        pos: new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r),
        rotY: Math.atan2(Math.cos(angle), Math.sin(angle)),
        scale,
        angle,
        t
      };
    }

    function spawnFrogAt(index, totalForLayout, withDropAnim) {
      const accessory = index % 11 === 3 ? 'hat' : 'none';
      const frogRoot = frogFactory.createFrogInstance({ accessory, index });
      const tf = computeFrogTreeTransform(index, totalForLayout);

      frogRoot.position.copy(tf.pos);
      frogRoot.rotation.y = tf.rotY;
      frogRoot.scale.setScalar(withDropAnim ? 0.01 : tf.scale);
      treeGroup.add(frogRoot);

      frogRoot.traverse((child) => {
        if (child.isMesh && child.userData.hitOwner) {
          clickableMeshes.push(child);
        }
      });

      // 台下围坐聚会：18 只不同动作神态的奶蛙围站在发光舞台外环开派对
      const gatherCount = 18;
      const canGather = index < gatherCount;
      const gAngle = (index / gatherCount) * Math.PI * 2;
      const gatherScale = 0.90;
      const groundY = TREE_BOTTOM_Y - 0.30 - frogFactory.FOOT_BOTTOM_Y * gatherScale;
      const gatherPos = canGather
        ? new THREE.Vector3(Math.cos(gAngle) * 5.25, groundY, Math.sin(gAngle) * 5.25)
        : tf.pos.clone();
      const gatherRotY = canGather ? Math.atan2(Math.cos(gAngle), Math.sin(gAngle)) : tf.rotY;

      frogEntries.push({
        root: frogRoot,
        treePos: tf.pos,
        treeRotY: tf.rotY,
        baseScale: tf.scale,
        currentScale: withDropAnim ? 0.05 : tf.scale,
        gatherPos,
        gatherRotY,
        gatherScale,
        canGather,
        angle: tf.angle,
        phase: Math.random() * Math.PI * 2
      });

      return frogRoot;
    }

    const INITIAL_FROGS = 66;
    for (let i = 0; i < INITIAL_FROGS; i++) {
      spawnFrogAt(i, INITIAL_FROGS, false);
    }

    function dispenseOneFrog() {
      const nextIdx = frogEntries.length;
      if (nextIdx >= 100) return frogEntries.length;
      const newTotal = nextIdx + 1;
      frogEntries.forEach((entry, idx) => {
        const tf = computeFrogTreeTransform(idx, newTotal);
        entry.treePos.copy(tf.pos);
        entry.treeRotY = tf.rotY;
        entry.baseScale = tf.scale;
        entry.angle = tf.angle;
      });
      const newFrog = spawnFrogAt(nextIdx, newTotal, true);
      newFrog.userData.boingTime = performance.now() * 0.001;
      return frogEntries.length;
    }

    // -------- 6. 精巧迷你 3D 祝福信封（精准挂在螺旋光带节点下方，且自动避让所有奶蛙！） --------
    const wishesGroup = new THREE.Group();
    treeGroup.add(wishesGroup);
    let wishNodes = [];

    const miniEnvBoxGeo = new THREE.BoxGeometry(0.50, 0.35, 0.040);
    const miniSealCylGeo = new THREE.CylinderGeometry(0.068, 0.072, 0.022, 20);
    miniSealCylGeo.rotateX(Math.PI * 0.5);
    const miniPhotoSlipGeo = new THREE.BoxGeometry(0.26, 0.29, 0.018);
    const miniHangerRingGeo = new THREE.TorusGeometry(0.028, 0.008, 8, 18);
    const miniStringGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.18, 6);
    const hangerGoldMat = new THREE.MeshStandardMaterial({
      color: 0xffe082,
      roughness: 0.24,
      metalness: 0.88
    });

    /**
     * 在双螺旋发光灯带（spiralCurveA / B）上智能寻找离所有奶蛙最宽敞的空隙节点挂载小信封！
     * 这样每一封小信封顶部的金色挂线都严丝合缝系在发光螺旋灯带上，既物理真实又绝不遮挡奶蛙！
     */
    function buildSafeRibbonWishSlots(count) {
      const candidates = [];
      const sampleSteps = 180;
      for (let s = 0; s < sampleSteps; s++) {
        const t = 0.14 + (s / sampleSteps) * 0.68; // 树身中段最易查看区域
        [
          { curve: spiralCurveA, phaseOffset: 0 },
          { curve: spiralCurveB, phaseOffset: Math.PI }
        ].forEach((item) => {
          const ribbonPt = item.curve.getPointAt(t);
          const angle = Math.atan2(ribbonPt.z, ribbonPt.x);
          // 信封实际中心在挂点正下方 0.36 处，略向外托出 0.26
          const envCenter = new THREE.Vector3(
            ribbonPt.x + Math.cos(angle) * 0.26,
            ribbonPt.y - 0.36,
            ribbonPt.z + Math.sin(angle) * 0.26
          );

          // 计算与最近一只奶蛙的距离得分
          let minDist = Infinity;
          for (let f = 0; f < frogEntries.length; f++) {
            const d = frogEntries[f].treePos.distanceTo(envCenter);
            if (d < minDist) minDist = d;
          }
          candidates.push({ ribbonPt, angle, envCenter, minDist, t });
        });
      }

      // 按离奶蛙最宽裕的空隙优先排序，并保证信封彼此也均匀分散
      candidates.sort((a, b) => b.minDist - a.minDist);

      const chosen = [];
      for (let i = 0; i < candidates.length && chosen.length < Math.max(count, 28); i++) {
        const c = candidates[i];
        const farFromChosen = chosen.every((ch) => ch.envCenter.distanceTo(c.envCenter) >= 1.15);
        if (farFromChosen) {
          chosen.push(c);
        }
      }
      // 兜底补充
      if (chosen.length < count) {
        for (let i = 0; i < candidates.length && chosen.length < count; i++) {
          if (!chosen.includes(candidates[i])) chosen.push(candidates[i]);
        }
      }
      return chosen;
    }

    function clearWishNodes() {
      wishNodes.forEach((wn) => {
        wn.hitMeshes.forEach((m) => {
          const idx = clickableMeshes.indexOf(m);
          if (idx >= 0) clickableMeshes.splice(idx, 1);
        });
        wn.textures.forEach((t) => t.dispose());
        wishesGroup.remove(wn.group);
      });
      wishNodes = [];
    }

    function rebuildWishes(wishes, newlyAddedId) {
      clearWishNodes();
      const slots = buildSafeRibbonWishSlots(wishes.length);

      wishes.forEach((wish, idx) => {
        const slot = slots[idx % slots.length];
        const radialOut = new THREE.Vector2(Math.cos(slot.angle), Math.sin(slot.angle));

        // 锚定在螺旋流光丝带上（挂线顶端连接流光丝带节点）
        const holder = new THREE.Group();
        holder.position.set(
          slot.ribbonPt.x + radialOut.x * 0.16,
          slot.ribbonPt.y,
          slot.ribbonPt.z + radialOut.y * 0.16
        );
        holder.rotation.y = Math.atan2(Math.cos(slot.angle), Math.sin(slot.angle));

        const inner = new THREE.Group();
        holder.add(inner);

        const textures = [];
        const hitMeshes = [];

        // 系在螺旋光带上的金色挂扣节点 + 细挂丝 + 吊环
        const clipBead = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), hangerGoldMat);
        inner.add(clipBead);

        const stringMesh = new THREE.Mesh(miniStringGeo, hangerGoldMat);
        stringMesh.position.set(0, -0.09, 0);
        inner.add(stringMesh);

        const ringMesh = new THREE.Mesh(miniHangerRingGeo, hangerGoldMat);
        ringMesh.position.set(0, -0.19, 0);
        inner.add(ringMesh);

        // 精巧迷你 3D 信封主体
        const envTex = createMiniEnvelopeTexture(wish);
        textures.push(envTex);

        const st = ENVELOPE_STYLES[wish.color] || ENVELOPE_STYLES.crimson;
        const sideMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(st.bg2),
          roughness: 0.50,
          metalness: 0.06
        });
        const faceMat = new THREE.MeshStandardMaterial({
          map: envTex,
          roughness: 0.42,
          metalness: 0.06,
          emissive: new THREE.Color(st.bg1),
          emissiveIntensity: 0.15
        });

        const envMesh = new THREE.Mesh(miniEnvBoxGeo, [
          sideMat, sideMat, sideMat, sideMat, faceMat, faceMat
        ]);
        envMesh.position.set(0, -0.37, 0);
        envMesh.rotation.z = ((idx % 5) - 2) * 0.035;
        inner.add(envMesh);

        // 立体金色火漆印章
        const sealTex = createWaxSealTexture(wish.seal || '🐸');
        textures.push(sealTex);
        const sealSideMat = new THREE.MeshStandardMaterial({ color: 0xd89d32, roughness: 0.28, metalness: 0.78 });
        const sealFaceMat = new THREE.MeshStandardMaterial({ map: sealTex, roughness: 0.28, metalness: 0.45 });
        const sealMesh = new THREE.Mesh(miniSealCylGeo, [sealSideMat, sealFaceMat, sealFaceMat]);
        sealMesh.position.set(0, -0.01, 0.025);
        envMesh.add(sealMesh);

        // 温和柔光背晕
        const envGlow = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: glowDotTex,
            color: wish.photo ? 0xffe48f : 0xffc49c,
            transparent: true,
            opacity: wish.photo ? 0.48 : 0.30,
            blending: THREE.AdditiveBlending
          })
        );
        envGlow.scale.set(1.05, 0.85, 1);
        envGlow.position.set(0, -0.37, -0.04);
        inner.add(envGlow);

        envMesh.userData = { kind: 'wish', wishId: wish.id, nodeRef: null };
        hitMeshes.push(envMesh);

        // 若含照片：从信封右上角精巧探出一角迷你小拍立得照片
        if (wish.photo) {
          const slipTex = createMiniPhotoSlipTexture(wish.photo);
          textures.push(slipTex);
          const edgeMat = new THREE.MeshStandardMaterial({ color: 0xfffdf8, roughness: 0.4 });
          const photoFaceMat = new THREE.MeshStandardMaterial({
            map: slipTex,
            roughness: 0.34,
            emissive: 0xffffff,
            emissiveIntensity: 0.07
          });
          const slipMesh = new THREE.Mesh(miniPhotoSlipGeo, [
            edgeMat, edgeMat, edgeMat, edgeMat, photoFaceMat, photoFaceMat
          ]);
          slipMesh.position.set(0.16, 0.11, 0.023);
          slipMesh.rotation.z = -0.22;
          envMesh.add(slipMesh);

          slipMesh.userData = { kind: 'wish', wishId: wish.id, nodeRef: null };
          hitMeshes.push(slipMesh);
        }

        const isNew = newlyAddedId && wish.id === newlyAddedId;
        const nodeObj = {
          id: wish.id,
          wish,
          group: holder,
          inner,
          envMesh,
          angle: slot.angle,
          hitMeshes,
          textures,
          targetScale: 1,
          currentScale: isNew ? 0.05 : 1,
          pulseTimer: isNew ? 2.6 : 0,
          phase: idx * 0.95
        };

        hitMeshes.forEach((m) => {
          m.userData.nodeRef = nodeObj;
          clickableMeshes.push(m);
        });

        wishesGroup.add(holder);
        wishNodes.push(nodeObj);
      });

      if (newlyAddedId) {
        focusOnWish(newlyAddedId);
      }
    }

    // -------- 7. 360° 旋转、缩放与精准对焦 --------
    let autoRotate = true;
    let isDragging = false;
    let pointerDownPos = { x: 0, y: 0 };
    let prevPointerPos = { x: 0, y: 0 };
    let rotVelocityY = 0;
    let targetFocusRotY = null;
    let focusHoldTimer = 0;

    const camState = {
      dist: 18.0,
      targetDist: 18.0,
      pitch: 0.05,
      targetPitch: 0.05,
      lookY: 0.15,
      targetLookY: 0.15
    };

    function setCameraPreset(presetName) {
      if (presetName === 'low') {
        camState.targetDist = 16.0;
        camState.targetPitch = -0.21;
        camState.targetLookY = 0.55;
      } else if (presetName === 'macro') {
        camState.targetDist = 9.4;
        camState.targetPitch = 0.03;
        camState.targetLookY = 0.1;
      } else {
        camState.targetDist = 18.0;
        camState.targetPitch = 0.05;
        camState.targetLookY = 0.15;
      }
    }

    function focusOnWish(wishId) {
      const node = wishNodes.find((n) => n.id === wishId);
      if (!node) return;
      const desired = node.angle - Math.PI * 0.5;
      const current = treeGroup.rotation.y;
      const diff = Math.atan2(Math.sin(desired - current), Math.cos(desired - current));
      targetFocusRotY = current + diff;
      focusHoldTimer = 2.8;
      node.pulseTimer = 3.0;
    }

    // -------- 8. Raycaster 射线拾取 --------
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2(-99, -99);
    let hoveredWishNode = null;
    let activeFrogSpeechTarget = null;

    function projectToScreen(worldVec) {
      const v = worldVec.clone().project(camera);
      return {
        x: (v.x * 0.5 + 0.5) * window.innerWidth,
        y: (-v.y * 0.5 + 0.5) * window.innerHeight,
        visible: v.z < 1
      };
    }

    function updateHoverRaycast(clientX, clientY) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);

      let nextWishNode = null;
      let anyInteractive = false;

      if (hits.length > 0) {
        const hitObj = hits[0].object;
        anyInteractive = true;
        if (hitObj.userData && hitObj.userData.kind === 'wish') {
          nextWishNode = hitObj.userData.nodeRef;
        }
      }

      container.classList.toggle('pointer-hover', anyInteractive);

      if (hoveredWishNode !== nextWishNode) {
        if (hoveredWishNode) {
          hoveredWishNode.targetScale = 1.0;
        }
        hoveredWishNode = nextWishNode;
        if (hoveredWishNode) {
          hoveredWishNode.targetScale = 1.35;
          const worldPos = new THREE.Vector3();
          hoveredWishNode.envMesh.getWorldPosition(worldPos);
          worldPos.y += 0.28;
          if (cb.onWishHover) {
            cb.onWishHover(hoveredWishNode.wish, projectToScreen(worldPos));
          }
        } else if (cb.onWishHover) {
          cb.onWishHover(null, null);
        }
      } else if (hoveredWishNode && cb.onWishHoverMove) {
        const worldPos = new THREE.Vector3();
        hoveredWishNode.envMesh.getWorldPosition(worldPos);
        worldPos.y += 0.28;
        cb.onWishHoverMove(projectToScreen(worldPos));
      }
    }

    function handleSceneClick(clientX, clientY) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length === 0) return;

      const hitObj = hits[0].object;

      if (hitObj.userData && hitObj.userData.kind === 'wish') {
        if (cb.onWishClick) cb.onWishClick(hitObj.userData.wishId);
        return;
      }

      if (hitObj.userData && hitObj.userData.kind === 'star') {
        starBurstTimer = 1.2;
        if (cb.onStarClick) cb.onStarClick();
        return;
      }

      const frogOwner = hitObj.userData && hitObj.userData.hitOwner;
      if (frogOwner && frogOwner.userData && frogOwner.userData.kind === 'frog') {
        frogOwner.userData.boingTime = performance.now() * 0.001;
        activeFrogSpeechTarget = {
          obj3D: frogOwner,
          expireAt: performance.now() + 3400
        };
        const pKey = frogOwner.userData.poseKey || 'classic';
        const pool = POSE_QUOTES[pKey] || POSE_QUOTES.classic;
        const quote = pool[Math.floor(Math.random() * pool.length)];
        const wp = new THREE.Vector3();
        frogOwner.getWorldPosition(wp);
        wp.y += 0.82;
        if (cb.onFrogClick) {
          cb.onFrogClick(quote, projectToScreen(wp));
        }
      }
    }

    const activePointers = new Map();
    let initialPinchDist = null;
    let initialCamDist = camState.targetDist;

    renderer.domElement.addEventListener('pointerdown', (e) => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePointers.size === 1) {
        isDragging = true;
        targetFocusRotY = null;
        focusHoldTimer = 0;
        pointerDownPos = { x: e.clientX, y: e.clientY };
        prevPointerPos = { x: e.clientX, y: e.clientY };
      } else if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        initialPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        initialCamDist = camState.targetDist;
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      }

      if (activePointers.size === 2 && initialPinchDist) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (dist > 10) {
          const ratio = initialPinchDist / dist;
          camState.targetDist = Math.max(7.6, Math.min(24.0, initialCamDist * ratio));
        }
        return;
      }

      if (isDragging && activePointers.size === 1) {
        const dx = e.clientX - prevPointerPos.x;
        const dy = e.clientY - prevPointerPos.y;
        prevPointerPos = { x: e.clientX, y: e.clientY };

        rotVelocityY = dx * 0.0068;
        treeGroup.rotation.y += rotVelocityY;
        camState.targetPitch = Math.max(-0.28, Math.min(0.42, camState.targetPitch + dy * 0.0032));
        if (cb.onWishHover) cb.onWishHover(null, null);
        hoveredWishNode = null;
      } else if (!isDragging) {
        updateHoverRaycast(e.clientX, e.clientY);
      }
    });

    window.addEventListener('pointerup', (e) => {
      if (activePointers.size === 1 && isDragging) {
        const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        if (moved <= 6) {
          handleSceneClick(e.clientX, e.clientY);
        }
      }
      activePointers.delete(e.pointerId);
      if (activePointers.size === 0) {
        isDragging = false;
        initialPinchDist = null;
      }
    });

    window.addEventListener('pointercancel', (e) => {
      activePointers.delete(e.pointerId);
      if (activePointers.size === 0) {
        isDragging = false;
        initialPinchDist = null;
      }
    });

    renderer.domElement.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        camState.targetDist = Math.max(7.6, Math.min(24.0, camState.targetDist + e.deltaY * 0.009));
      },
      { passive: false }
    );

    // -------- 9. 主题切换与状态 API --------
    let snowEnabled = true;
    let starBurstTimer = 0;

    function setPalette(paletteKey) {
      const pal = PALETTES[paletteKey];
      if (!pal) return;
      applyPaletteToFoliage(pal);
      ribbonMatA.color.setHex(pal.ribbonA);
      ribbonMatB.color.setHex(pal.ribbonB);
      stageRings.forEach((r) => r.material.color.setHex(pal.ringColor));
      scene.fog.color.setHex(pal.fogColor);
      coreLightA.color.setHex(pal.pointLightA);
      coreLightB.color.setHex(pal.pointLightB);
    }

    function setSnowEnabled(flag) {
      snowEnabled = Boolean(flag);
      snowPoints.visible = snowEnabled;
    }

    function setAutoRotate(flag) {
      autoRotate = Boolean(flag);
      return autoRotate;
    }

    function toggleGatherMode() {
      gatherActive = !gatherActive;
      return gatherActive;
    }

    function captureSnapshotDataUrl() {
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL('image/png');
    }

    // -------- 10. 主动画循环 --------
    let lastTime = performance.now() * 0.001;

    function animate() {
      window.requestAnimationFrame(animate);
      const now = performance.now() * 0.001;
      const dt = Math.min(0.05, now - lastTime);
      lastTime = now;

      if (targetFocusRotY !== null) {
        const diff = targetFocusRotY - treeGroup.rotation.y;
        treeGroup.rotation.y += diff * Math.min(1, dt * 5.2);
        if (Math.abs(diff) < 0.004) {
          treeGroup.rotation.y = targetFocusRotY;
          targetFocusRotY = null;
        }
      } else if (focusHoldTimer > 0 && !isDragging) {
        focusHoldTimer = Math.max(0, focusHoldTimer - dt);
      } else if (!isDragging) {
        if (Math.abs(rotVelocityY) > 0.0002) {
          treeGroup.rotation.y += rotVelocityY;
          rotVelocityY *= 0.92;
        } else if (autoRotate) {
          const hoverSlowdown = hoveredWishNode ? 0.05 : 1.0;
          treeGroup.rotation.y += dt * 0.22 * hoverSlowdown;
        }
      }

      camState.dist += (camState.targetDist - camState.dist) * Math.min(1, dt * 6);
      camState.pitch += (camState.targetPitch - camState.pitch) * Math.min(1, dt * 6);
      camState.lookY += (camState.targetLookY - camState.lookY) * Math.min(1, dt * 6);

      camera.position.x = 0;
      camera.position.y = camState.lookY + Math.sin(camState.pitch) * camState.dist;
      camera.position.z = Math.cos(camState.pitch) * camState.dist;
      camera.lookAt(0, camState.lookY, 0);

      // 树顶星与双轨道环
      orbitRing1.rotation.z += dt * 0.85;
      orbitRing2.rotation.z -= dt * 0.68;
      starOcta.rotation.y += dt * 0.7;

      if (starBurstTimer > 0) {
        starBurstTimer = Math.max(0, starBurstTimer - dt);
        const burst = 1 + Math.sin(starBurstTimer * Math.PI * 2.5) * 0.45;
        starGroup.scale.setScalar(burst);
        starHalo.scale.setScalar(3.3 + starBurstTimer * 2.5);
      } else {
        starGroup.scale.setScalar(1);
        const breathe = 3.2 + Math.sin(now * 2.2) * 0.28;
        starHalo.scale.set(breathe, breathe, 1);
      }

      // 螺旋流光追光星珠
      for (let i = 0; i < pulseOrbs.length; i++) {
        const p = pulseOrbs[i];
        p.t = (p.t + dt * p.speed) % 1;
        p.sprite.position.copy(p.curve.getPointAt(p.t));
      }

      // 66+ 只百变动作奶蛙实时动态（含招手奶蛙挥动小手、微风轻摆与聚会蹦跳）
      for (let i = 0; i < frogEntries.length; i++) {
        const entry = frogEntries[i];
        const root = entry.root;
        const ud = root.userData;

        const destPos = gatherActive && entry.canGather ? entry.gatherPos : entry.treePos;
        const destRotY = gatherActive && entry.canGather ? entry.gatherRotY : entry.treeRotY;
        const destScale = gatherActive && entry.canGather ? entry.gatherScale : entry.baseScale;

        if (ud.hangerGroup) {
          ud.hangerGroup.visible = !(gatherActive && entry.canGather);
        }

        root.position.lerp(destPos, Math.min(1, dt * 4.5));
        entry.currentScale += (destScale - entry.currentScale) * Math.min(1, dt * 6);
        root.scale.setScalar(entry.currentScale);

        // 招手姿态的奶蛙实时摇动小手打招呼！
        if (ud.wavePivot) {
          ud.wavePivot.rotation.z = Math.sin(now * 4.4 + entry.phase) * 0.22;
        }

        if (gatherActive && entry.canGather) {
          root.position.y += Math.abs(Math.sin(now * 3.5 + entry.phase)) * 0.04;
          root.rotation.y = destRotY + Math.sin(now * 2.1 + entry.phase) * 0.15;
          root.rotation.z = Math.sin(now * 3.5 + entry.phase) * 0.05;
        } else {
          root.rotation.y = destRotY + Math.sin(now * 1.3 + entry.phase) * 0.055;
          root.rotation.z = Math.sin(now * 1.7 + entry.phase) * 0.04;
        }

        const elapsed = now - ud.boingTime;
        if (elapsed >= 0 && elapsed < 0.78) {
          const decay = Math.exp(-elapsed * 5.2);
          const wave = Math.sin(elapsed * 24);
          ud.figure.scale.set(1 + wave * 0.22 * decay, 1 - wave * 0.20 * decay, 1 + wave * 0.22 * decay);
        } else {
          ud.figure.scale.set(1, 1, 1);
        }
      }

      // 精巧迷你信封随流光丝带轻摆
      for (let i = 0; i < wishNodes.length; i++) {
        const wn = wishNodes[i];
        let desiredScale = wn.targetScale;
        if (wn.pulseTimer > 0) {
          wn.pulseTimer = Math.max(0, wn.pulseTimer - dt);
          desiredScale *= 1 + Math.sin(wn.pulseTimer * 9) * 0.18;
        }
        wn.currentScale += (desiredScale - wn.currentScale) * Math.min(1, dt * 10);
        wn.inner.scale.setScalar(wn.currentScale);
        wn.inner.rotation.z = Math.sin(now * 1.8 + wn.phase) * 0.06;
        wn.inner.rotation.x = Math.cos(now * 1.5 + wn.phase) * 0.04;
      }

      // 奶蛙头顶跟随气泡
      if (activeFrogSpeechTarget) {
        if (performance.now() > activeFrogSpeechTarget.expireAt) {
          activeFrogSpeechTarget = null;
          if (cb.onFrogSpeechHide) cb.onFrogSpeechHide();
        } else if (cb.onFrogSpeechMove) {
          const wp = new THREE.Vector3();
          activeFrogSpeechTarget.obj3D.getWorldPosition(wp);
          wp.y += 0.82;
          cb.onFrogSpeechMove(projectToScreen(wp));
        }
      }

      // 飘雪
      if (snowEnabled) {
        const sp = snowGeo.attributes.position;
        for (let i = 0; i < SNOW_COUNT; i++) {
          let x = sp.getX(i);
          let y = sp.getY(i);
          const v = snowVel[i];
          y -= v.vy * dt;
          x += Math.sin(now * 1.2 + v.sway) * v.amp * dt;
          if (y < -12) {
            y = 12;
            x = (Math.random() - 0.5) * 34;
          }
          sp.setXY(i, x, y);
        }
        sp.needsUpdate = true;
      }

      renderer.render(scene, camera);
    }

    function handleResize() {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }
    window.addEventListener('resize', handleResize);

    animate();

    return {
      rebuildWishes,
      focusOnWish,
      setCameraPreset,
      setPalette,
      setGlaze: frogFactory.setGlaze,
      setMood: frogFactory.setMood,
      setSnowEnabled,
      setAutoRotate,
      dispenseOneFrog,
      toggleGatherMode,
      captureSnapshotDataUrl,
      getFrogCount: () => frogEntries.length
    };
  }

  FrogTree.createTreeScene3D = createTreeScene3D;
})(window);
