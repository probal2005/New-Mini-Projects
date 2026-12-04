// Shared Clay Material Factory (Soft Matte Polymer Clay Look)
function clayMat(hexColor, roughness = 0.78, metalness = 0.03) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(hexColor),
    roughness: roughness,
    metalness: metalness
  });
}

// Shared Studio Warm Three-Point Lighting Setup
function addClayStudioLights(scene, intensityScale = 1.0) {
  const hemi = new THREE.HemisphereLight(
    0xfffaf0,
    0xc9bca6,
    0.92 * intensityScale
  );
  hemi.position.set(0, 10, 0);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff5e4, 0.88 * intensityScale);
  keyLight.position.set(5, 8, 7);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  keyLight.shadow.bias = -0.001;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xdce6f2, 0.45 * intensityScale);
  rimLight.position.set(-6, 4, -4);
  scene.add(rimLight);
}

// Registry of active Three.js mini-viewports for unified animation & responsive resize
const clayScenes = [];

function registerClayViewport(containerId, setupFn) {
  const container = document.getElementById(containerId);
  if (!container) return null;

  const scene = new THREE.Scene();
  const width = container.clientWidth || 120;
  const height = container.clientHeight || 120;

  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "high-performance"
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;

  container.innerHTML = "";
  container.appendChild(renderer.domElement);

  const state = setupFn(scene, camera, renderer, container);
  const entry = { container, scene, camera, renderer, state };
  clayScenes.push(entry);
  return entry;
}

// Helper: Rounded Box Geometry via ExtrudeGeometry
function createRoundedBox(w, h, d, radius = 0.15, material) {
  const shape = new THREE.Shape();
  const hw = w / 2 - radius;
  const hh = h / 2 - radius;
  shape.moveTo(-hw, -h / 2);
  shape.lineTo(hw, -h / 2);
  shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -hh);
  shape.lineTo(w / 2, hh);
  shape.quadraticCurveTo(w / 2, h / 2, hw, h / 2);
  shape.lineTo(-hw, h / 2);
  shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, hh);
  shape.lineTo(-w / 2, -hh);
  shape.quadraticCurveTo(-w / 2, -h / 2, -hw, -h / 2);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, d - radius * 2),
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: radius,
    bevelThickness: radius
  });
  geo.center();
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// Helper: Sleek 3D Clay Geometric Isometric Cube & Bolt Emblem (Replaces Floral & Heart Motifs)
function createClayGeoEmblem(
  primaryColor = 0x2b3a4a,
  accentColor = 0xc85a32,
  coreColor = 0xd99b38,
  scale = 1
) {
  const group = new THREE.Group();

  // Tilted outer rounded clay cube
  const outerCube = createRoundedBox(
    0.95,
    0.95,
    0.95,
    0.18,
    clayMat(primaryColor, 0.72)
  );
  outerCube.rotation.set(0.55, 0.78, 0.15);
  group.add(outerCube);

  // Orbiting terracotta ring
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.09, 14, 32),
    clayMat(accentColor, 0.72)
  );
  ring.rotation.set(1.1, 0.45, 0);
  ring.castShadow = true;
  group.add(ring);

  // Ochre corner node
  const node = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 16, 16),
    clayMat(coreColor, 0.68)
  );
  node.position.set(0.58, 0.48, 0.36);
  group.add(node);

  group.scale.setScalar(scale);
  return group;
}

// Helper: 3D Clay Code Bracket Voxel (`</>`) for Particle Bursts
function createClayVoxelBracket(color = 0xc85a32, scale = 1) {
  const group = new THREE.Group();
  const mat = clayMat(color, 0.72);
  const barTop = createRoundedBox(0.45, 0.14, 0.16, 0.05, mat);
  barTop.position.set(0, 0.13, 0);
  barTop.rotation.z = 0.55;
  const barBot = createRoundedBox(0.45, 0.14, 0.16, 0.05, mat);
  barBot.position.set(0, -0.13, 0);
  barBot.rotation.z = -0.55;
  group.add(barTop, barBot);
  group.scale.setScalar(scale);
  return group;
}

// Global Normalized Mouse Coordinates for Subtle Parallax Across All Scenes
const pointer = { x: 0, y: 0 };
window.addEventListener(
  "pointermove",
  (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  },
  { passive: true }
);

let heroDioramaController = null;
function triggerHeroWave() {
  if (heroDioramaController) {
    heroDioramaController.waveBoost = 1.0;
    heroDioramaController.bounceVel = 0.16;
    heroDioramaController.spawnSparkles();
  }
}

function initAllClayScenes() {
  // 1. TOP-LEFT BRAND LOGO: 3D CLAY GEOMETRIC CUBE EMBLEM
  registerClayViewport("brand-emblem-canvas", (scene, camera) => {
    camera.position.set(0, 0, 3.2);
    addClayStudioLights(scene, 1.05);
    const emblem = createClayGeoEmblem(0x2b3a4a, 0xc85a32, 0xd99b38, 1.08);
    scene.add(emblem);
    return {
      update(t) {
        emblem.rotation.y = t * 0.65 + pointer.x * 0.4;
        emblem.rotation.x = Math.sin(t * 1.2) * 0.18 - pointer.y * 0.25;
      }
    };
  });

  // 2. HERO FLOATING 3D CLAY GEOMETRIC EMBLEM NEXT TO "with"
  registerClayViewport(
    "hero-emblem-canvas",
    (scene, camera, renderer, container) => {
      camera.position.set(0, 0, 3.2);
      addClayStudioLights(scene, 1.08);
      const emblem = createClayGeoEmblem(0xc85a32, 0x2b3a4a, 0xd99b38, 1.05);
      scene.add(emblem);

      let spinBoost = 0;
      container.addEventListener("click", () => {
        spinBoost = 1.0;
      });

      return {
        update(t) {
          spinBoost *= 0.92;
          const pulse =
            1 +
            Math.sin(t * 3.0) * 0.04 +
            Math.sin(spinBoost * Math.PI * 2) * 0.16 * spinBoost;
          emblem.scale.setScalar(1.05 * pulse);
          emblem.position.y = Math.sin(t * 2.4) * 0.08;
          emblem.rotation.y += 0.015 + spinBoost * 0.22;
          emblem.rotation.x = Math.sin(t * 1.5) * 0.22 - pointer.y * 0.3;
        }
      };
    }
  );

  // 3. HERO MAIN 3D CLAY MALE DEVELOPER DIORAMA (Short Textured Hair + Neat Beard + Terracotta Overshirt + Gunmetal Laptop + Snake Plant + Espresso Mug)
  registerClayViewport(
    "hero-diorama-canvas",
    (scene, camera, renderer, container) => {
      camera.position.set(0, 1.45, 7.6);
      camera.lookAt(0.15, 0.65, 0);
      addClayStudioLights(scene, 1.05);

      const root = new THREE.Group();
      root.position.set(-0.15, -0.35, 0);
      scene.add(root);

      // Masculine Clay Materials
      const skinMat = clayMat(0xe6a77e, 0.76);
      const hairMat = clayMat(0x2b211b, 0.85);
      const beardMat = clayMat(0x362a22, 0.86);
      const eyeMat = clayMat(0x1e1713, 0.32);
      const teeMat = clayMat(0xf5f1e8, 0.82);
      const overshirtMat = clayMat(0xc85a32, 0.8);
      const slateDeskMat = clayMat(0x384b60, 0.78);
      const laptopMat = clayMat(0x26323e, 0.68, 0.08);
      const concretePotMat = clayMat(0x8c8881, 0.85);
      const snakeLeafMat = clayMat(0x4e7a5b, 0.76);
      const snakeEdgeMat = clayMat(0xd99b38, 0.76);
      const mugCharcoalMat = clayMat(0x2a2927, 0.74);
      const mugWoodMat = clayMat(0x8c583a, 0.8);

      // Slate Navy Clay Desk Table
      const desk = createRoundedBox(5.6, 1.15, 2.7, 0.42, slateDeskMat);
      desk.position.set(0.55, -0.45, 0.45);
      root.add(desk);

      // Male Character Group
      const character = new THREE.Group();
      character.position.set(0.15, 0.35, -0.35);
      root.add(character);

      // Broader Athletic Torso (Crew-neck Alabaster Tee + Open Terracotta Overshirt)
      const torso = new THREE.Mesh(
        new THREE.CylinderGeometry(0.84, 0.94, 1.4, 24),
        overshirtMat
      );
      torso.scale.set(1.06, 1.0, 0.88);
      torso.position.set(0, 0.35, 0);
      torso.castShadow = true;
      character.add(torso);

      // Inner Alabaster Crew-Neck Shirt Panel
      const innerTee = createRoundedBox(0.54, 1.12, 0.78, 0.14, teeMat);
      innerTee.position.set(0, 0.42, 0.14);
      character.add(innerTee);

      // Overshirt Collar Lapels
      [-0.34, 0.34].forEach((cx) => {
        const lapel = createRoundedBox(0.24, 0.82, 0.14, 0.06, overshirtMat);
        lapel.position.set(cx, 0.56, 0.48);
        lapel.rotation.z = cx < 0 ? -0.14 : 0.14;
        character.add(lapel);
      });

      // Neck
      const neck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.29, 0.33, 0.4, 18),
        skinMat
      );
      neck.position.set(0, 1.12, 0);
      character.add(neck);

      // Head Group (Interactive look-at cursor)
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 1.8, 0.05);
      character.add(headGroup);

      // Slightly Squarer Jawline Head Mesh
      const headMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.82, 32, 32),
        skinMat
      );
      headMesh.scale.set(1.02, 1.02, 0.96);
      headMesh.castShadow = true;
      headGroup.add(headMesh);

      // Ears
      [-0.82, 0.82].forEach((ex) => {
        const ear = new THREE.Mesh(
          new THREE.SphereGeometry(0.17, 16, 16),
          skinMat
        );
        ear.position.set(ex, -0.04, 0);
        headGroup.add(ear);
      });

      // Short Textured Male Hair with Clean Fade & Styled Quiff
      const hairBack = new THREE.Mesh(
        new THREE.SphereGeometry(0.86, 28, 28),
        hairMat
      );
      hairBack.position.set(0, 0.18, -0.12);
      hairBack.scale.set(1.02, 0.96, 0.96);
      hairBack.castShadow = true;
      headGroup.add(hairBack);

      // Top Textured Quiff Locks
      const quiffPuffs = [
        [0, 0.82, 0.22, 0.42],
        [-0.32, 0.76, 0.18, 0.34],
        [0.32, 0.76, 0.18, 0.34],
        [-0.16, 0.9, 0.34, 0.32],
        [0.18, 0.88, 0.3, 0.32],
        [-0.64, 0.48, 0.04, 0.26],
        [0.64, 0.48, 0.04, 0.26]
      ];
      quiffPuffs.forEach(([qx, qy, qz, r]) => {
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(r, 18, 18),
          hairMat
        );
        puff.scale.set(1.1, 0.85, 1.05);
        puff.position.set(qx, qy, qz);
        puff.castShadow = true;
        headGroup.add(puff);
      });

      // Neat Sculpted Clay Beard & Mustache
      const jawBeard = new THREE.Mesh(
        new THREE.TorusGeometry(0.56, 0.16, 14, 28, Math.PI * 1.05),
        beardMat
      );
      jawBeard.rotation.set(0.32, 0, Math.PI * 0.975);
      jawBeard.position.set(0, -0.26, 0.44);
      headGroup.add(jawBeard);

      const chinPatch = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 16, 16),
        beardMat
      );
      chinPatch.scale.set(1.25, 0.82, 0.65);
      chinPatch.position.set(0, -0.46, 0.66);
      headGroup.add(chinPatch);

      const mustache = createRoundedBox(0.38, 0.085, 0.1, 0.035, beardMat);
      mustache.position.set(0, -0.2, 0.79);
      headGroup.add(mustache);

      // Confident Eyes + White Highlights + Defined Eyebrows + Smile
      [-0.28, 0.28].forEach((eyeX) => {
        const eye = new THREE.Mesh(
          new THREE.SphereGeometry(0.09, 16, 16),
          eyeMat
        );
        eye.scale.set(0.98, 1.1, 0.7);
        eye.position.set(eyeX, 0.05, 0.76);
        headGroup.add(eye);

        const glint = new THREE.Mesh(
          new THREE.SphereGeometry(0.03, 10, 10),
          clayMat(0xffffff, 0.2)
        );
        glint.position.set(eyeX + 0.028, 0.085, 0.82);
        headGroup.add(glint);

        // Defined Eyebrow
        const brow = createRoundedBox(0.25, 0.075, 0.06, 0.025, hairMat);
        brow.position.set(eyeX, 0.24, 0.76);
        brow.rotation.z = eyeX < 0 ? 0.08 : -0.08;
        headGroup.add(brow);
      });

      // Nose
      const nose = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 14, 14),
        skinMat
      );
      nose.scale.set(0.95, 1.12, 1.05);
      nose.position.set(0, -0.05, 0.83);
      headGroup.add(nose);

      // Warm Confident Smile Arc
      const smileCurve = new THREE.Mesh(
        new THREE.TorusGeometry(0.12, 0.028, 10, 20, Math.PI),
        clayMat(0x6e3226, 0.6)
      );
      smileCurve.rotation.z = Math.PI;
      smileCurve.position.set(0, -0.27, 0.79);
      headGroup.add(smileCurve);

      // Waving Right Arm (Viewer's Left)
      const waveArmPivot = new THREE.Group();
      waveArmPivot.position.set(-0.88, 0.78, 0.05);
      character.add(waveArmPivot);

      const sleeveL = new THREE.Mesh(
        new THREE.SphereGeometry(0.31, 16, 16),
        overshirtMat
      );
      sleeveL.position.set(-0.12, 0.05, 0);
      waveArmPivot.add(sleeveL);

      const armL = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.18, 0.78, 16),
        skinMat
      );
      armL.position.set(-0.36, 0.36, 0.12);
      armL.rotation.z = 0.55;
      waveArmPivot.add(armL);

      // Hand with Fingers
      const handGroup = new THREE.Group();
      handGroup.position.set(-0.58, 0.75, 0.18);
      handGroup.rotation.z = 0.35;
      waveArmPivot.add(handGroup);

      const palm = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 16, 16),
        skinMat
      );
      palm.scale.set(1.02, 1.05, 0.55);
      handGroup.add(palm);

      const fingerAngles = [-0.45, -0.15, 0.15, 0.42];
      fingerAngles.forEach((fa, idx) => {
        const finger = new THREE.Mesh(
          new THREE.CylinderGeometry(0.044, 0.046, 0.25, 10),
          skinMat
        );
        finger.position.set(
          Math.sin(fa) * 0.16,
          0.22 - Math.abs(idx - 1.5) * 0.02,
          0
        );
        finger.rotation.z = -fa;
        handGroup.add(finger);
      });

      // Typing Arm (Viewer's Right, resting toward gunmetal laptop)
      const armR = new THREE.Mesh(
        new THREE.CylinderGeometry(0.17, 0.17, 0.8, 16),
        skinMat
      );
      armR.position.set(0.9, 0.35, 0.28);
      armR.rotation.set(0.55, 0, -0.38);
      character.add(armR);

      // Matte Gunmetal / Dark Slate Laptop on the Desk
      const laptopGroup = new THREE.Group();
      laptopGroup.position.set(-0.22, 0.16, 0.92);
      laptopGroup.rotation.y = 0.14;
      root.add(laptopGroup);

      const laptopBase = createRoundedBox(2.05, 0.14, 1.35, 0.06, laptopMat);
      laptopBase.position.set(0, 0.04, 0.22);
      laptopGroup.add(laptopBase);

      const laptopLid = createRoundedBox(2.05, 1.38, 0.15, 0.07, laptopMat);
      laptopLid.position.set(0, 0.68, -0.35);
      laptopLid.rotation.x = -0.14;
      laptopGroup.add(laptopLid);

      // 3D Clay Geometric Cube Emblem on Laptop Lid
      const lidEmblem = createClayGeoEmblem(0xc85a32, 0xd99b38, 0xf5f1e8, 0.44);
      lidEmblem.position.set(0, 0.68, -0.22);
      lidEmblem.rotation.x = -0.14;
      laptopGroup.add(lidEmblem);

      // Concrete Planter with Architectural Snake Plant (Sansevieria)
      const plantGroup = new THREE.Group();
      plantGroup.position.set(1.52, 0.12, 0.62);
      root.add(plantGroup);

      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.38, 0.56, 24),
        concretePotMat
      );
      pot.position.y = 0.28;
      pot.castShadow = true;
      plantGroup.add(pot);

      const potRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.44, 0.055, 12, 24),
        concretePotMat
      );
      potRim.rotation.x = Math.PI / 2;
      potRim.position.y = 0.54;
      plantGroup.add(potRim);

      // Upright Sword-Shaped Snake Plant Blades
      const bladeConfigs = [
        [0, 0.96, 0, 0.04, 0, 1.25],
        [-0.18, 0.86, 0.08, 0.08, 0.16, 1.05],
        [0.18, 0.88, 0.06, -0.06, -0.15, 1.1],
        [-0.1, 0.8, -0.12, -0.14, 0.1, 0.95],
        [0.12, 0.82, -0.1, -0.12, -0.12, 0.98]
      ];
      bladeConfigs.forEach(([lx, ly, lz, rx, rz, sc], idx) => {
        const bladeGeo = new THREE.ConeGeometry(0.14, 1.05 * sc, 12);
        bladeGeo.scale(1.1, 1.0, 0.28);
        const blade = new THREE.Mesh(
          bladeGeo,
          idx % 2 === 0 ? snakeLeafMat : snakeEdgeMat
        );
        blade.position.set(lx, ly, lz);
        blade.rotation.set(rx, 0, rz);
        blade.castShadow = true;
        plantGroup.add(blade);
      });

      // Matte Charcoal Espresso Mug with Walnut Lid (Far Right on Desk)
      const cupGroup = new THREE.Group();
      cupGroup.position.set(2.38, 0.12, 0.95);
      root.add(cupGroup);

      const cupBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.26, 0.68, 22),
        mugCharcoalMat
      );
      cupBody.position.y = 0.34;
      cupBody.castShadow = true;
      cupGroup.add(cupBody);

      const cupBand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.315, 0.29, 0.24, 22),
        clayMat(0xc85a32, 0.8)
      );
      cupBand.position.y = 0.36;
      cupGroup.add(cupBand);

      const lid1 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.35, 0.35, 0.09, 22),
        mugWoodMat
      );
      lid1.position.y = 0.71;
      cupGroup.add(lid1);

      const lid2 = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.31, 0.1, 22),
        mugWoodMat
      );
      lid2.position.y = 0.79;
      cupGroup.add(lid2);

      // Floating 3D Geometric Code Voxels (`</>`) when clicked
      const sparkles = [];
      const burstColors = [0xc85a32, 0xd99b38, 0x4e7a5b, 0x2b3a4a, 0xc85a32];
      for (let i = 0; i < 5; i++) {
        const sp = createClayVoxelBracket(burstColors[i], 0.55);
        sp.visible = false;
        root.add(sp);
        sparkles.push({ mesh: sp, life: 0, vx: 0, vy: 0 });
      }

      const ctrl = {
        waveBoost: 0,
        bounceVel: 0,
        bounceY: 0,
        spawnSparkles() {
          sparkles.forEach((s, idx) => {
            s.mesh.visible = true;
            s.mesh.position.set(-0.35 + idx * 0.24, 2.35, 0.4);
            s.vx = (Math.random() - 0.5) * 0.045;
            s.vy = 0.032 + Math.random() * 0.025;
            s.life = 1.0;
          });
        }
      };
      heroDioramaController = ctrl;

      container.addEventListener("click", () => {
        ctrl.waveBoost = 1.0;
        ctrl.bounceVel = 0.14;
        ctrl.spawnSparkles();
      });

      return {
        update(t) {
          ctrl.waveBoost *= 0.96;
          // Spring bounce physics
          ctrl.bounceVel += -ctrl.bounceY * 0.18;
          ctrl.bounceVel *= 0.78;
          ctrl.bounceY += ctrl.bounceVel;

          character.position.y = 0.35 + ctrl.bounceY + Math.sin(t * 2.0) * 0.03;

          // Head gently tracks mouse pointer
          const targetRotY = pointer.x * 0.26;
          const targetRotX = -pointer.y * 0.14;
          headGroup.rotation.y += (targetRotY - headGroup.rotation.y) * 0.08;
          headGroup.rotation.x += (targetRotX - headGroup.rotation.x) * 0.08;

          // Friendly waving arm oscillation
          const waveSpeed = 3.2 + ctrl.waveBoost * 7.0;
          const waveAmp = 0.24 + ctrl.waveBoost * 0.28;
          waveArmPivot.rotation.z = Math.sin(t * waveSpeed) * waveAmp;

          // Subtle scene parallax
          root.rotation.y = pointer.x * 0.07;

          // Update floating code bracket sparkles
          sparkles.forEach((s) => {
            if (s.life > 0) {
              s.life -= 0.018;
              s.mesh.position.x += s.vx;
              s.mesh.position.y += s.vy;
              s.mesh.rotation.y += 0.09;
              s.mesh.scale.setScalar(0.58 * Math.max(0, s.life));
              if (s.life <= 0) s.mesh.visible = false;
            }
          });
        }
      };
    }
  );

  // 4. FOUR MINI 3D CLAY ICONS IN THE DISCIPLINES STRIP
  // Icon 0: Swiss Grid Layout / UI Wireframe
  registerClayViewport("icon-canvas-0", (scene, camera) => {
    camera.position.set(0, 0, 3.6);
    addClayStudioLights(scene, 1.1);
    const group = new THREE.Group();
    const board = createRoundedBox(1.42, 1.65, 0.28, 0.14, clayMat(0xfaf7f0));
    group.add(board);

    // Modular UI Grid Blocks
    const topBlock = createRoundedBox(
      1.02,
      0.44,
      0.14,
      0.06,
      clayMat(0xc85a32)
    );
    topBlock.position.set(0, 0.36, 0.15);
    const leftBlock = createRoundedBox(
      0.46,
      0.62,
      0.14,
      0.06,
      clayMat(0xd99b38)
    );
    leftBlock.position.set(-0.28, -0.26, 0.15);
    const rightBlock = createRoundedBox(
      0.46,
      0.62,
      0.14,
      0.06,
      clayMat(0x4e7a5b)
    );
    rightBlock.position.set(0.28, -0.26, 0.15);
    group.add(topBlock, leftBlock, rightBlock);

    scene.add(group);
    return {
      update(t) {
        group.rotation.y = Math.sin(t * 1.6) * 0.22 + pointer.x * 0.25;
        group.position.y = Math.sin(t * 2.2) * 0.05;
      }
    };
  });

  // Icon 1: 3D Clay Polyhedron / Shader Cube (Creative Coding)
  registerClayViewport("icon-canvas-1", (scene, camera) => {
    camera.position.set(0, 0, 3.6);
    addClayStudioLights(scene, 1.1);
    const group = new THREE.Group();
    const icosa = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.68, 0),
      clayMat(0xfaf7f0, 0.65)
    );
    icosa.castShadow = true;
    group.add(icosa);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.88, 0.08, 12, 30),
      clayMat(0xd99b38, 0.68)
    );
    ring.rotation.x = 1.1;
    group.add(ring);

    scene.add(group);
    return {
      update(t) {
        icosa.rotation.y = t * 0.8 + pointer.x * 0.35;
        icosa.rotation.x = t * 0.5;
        ring.rotation.y = -t * 0.6;
        group.position.y = Math.cos(t * 2.2) * 0.05;
      }
    };
  });

  // Icon 2: Rising 3D Clay Analytics Bars (Enterprise Apps)
  registerClayViewport("icon-canvas-2", (scene, camera) => {
    camera.position.set(0, 0, 3.6);
    addClayStudioLights(scene, 1.1);
    const group = new THREE.Group();
    const bars = [
      { x: -0.46, h: 0.68, color: 0xd99b38 },
      { x: 0.0, h: 1.05, color: 0xfaf7f0 },
      { x: 0.46, h: 1.42, color: 0xc85a32 }
    ];
    bars.forEach((b) => {
      const mesh = createRoundedBox(0.36, b.h, 0.36, 0.09, clayMat(b.color));
      mesh.position.set(b.x, -0.68 + b.h / 2, 0);
      group.add(mesh);
    });
    scene.add(group);
    return {
      update(t) {
        group.rotation.y = Math.sin(t * 1.5 + 1) * 0.24 + pointer.x * 0.25;
        group.position.y = Math.sin(t * 2.2 + 1) * 0.05;
      }
    };
  });

  // Icon 3: 3D Clay Code Terminal / Brackets (`</>`) (Frontend Craft)
  registerClayViewport("icon-canvas-3", (scene, camera) => {
    camera.position.set(0, 0, 3.6);
    addClayStudioLights(scene, 1.1);
    const group = new THREE.Group();
    const slab = createRoundedBox(1.56, 1.16, 0.36, 0.2, clayMat(0x2b3a4a));
    group.add(slab);

    const leftBracket = createClayVoxelBracket(0xfaf7f0, 1.1);
    leftBracket.position.set(-0.34, 0, 0.2);
    const rightBracket = createClayVoxelBracket(0xc85a32, 1.1);
    rightBracket.rotation.z = Math.PI;
    rightBracket.position.set(0.34, 0, 0.2);
    group.add(leftBracket, rightBracket);

    scene.add(group);
    return {
      update(t) {
        group.rotation.y = Math.sin(t * 1.7 + 2) * 0.22 + pointer.x * 0.25;
        group.position.y = Math.cos(t * 2.2 + 2) * 0.05;
      }
    };
  });

  // 5. FOREST CARD: 3D CLAY ISOMETRIC MOUNTAIN PEAK & OCHRE SUN SCULPTURE
  registerClayViewport(
    "mountain-canvas",
    (scene, camera, renderer, container) => {
      camera.position.set(0, 0.85, 4.6);
      camera.lookAt(0, 0.15, 0);
      addClayStudioLights(scene, 1.08);

      const peakGroup = new THREE.Group();
      scene.add(peakGroup);

      // Rounded Sandstone/Alabaster Base Plinth
      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(1.38, 1.46, 0.32, 32),
        clayMat(0xefe9dc, 0.8)
      );
      plinth.position.y = -0.62;
      plinth.receiveShadow = true;
      peakGroup.add(plinth);

      // Main Slate Navy Mountain Peak
      const mainPeak = new THREE.Mesh(
        new THREE.ConeGeometry(0.86, 1.55, 6),
        clayMat(0x2b3a4a, 0.78)
      );
      mainPeak.position.set(-0.18, 0.28, 0.05);
      mainPeak.castShadow = true;
      peakGroup.add(mainPeak);

      // Snow/Alabaster Cap on Main Peak
      const snowCap = new THREE.Mesh(
        new THREE.ConeGeometry(0.34, 0.62, 6),
        clayMat(0xfaf7f0, 0.74)
      );
      snowCap.position.set(-0.18, 0.75, 0.05);
      peakGroup.add(snowCap);

      // Secondary Terracotta Ridge Peak
      const subPeak = new THREE.Mesh(
        new THREE.ConeGeometry(0.64, 1.12, 6),
        clayMat(0xc85a32, 0.78)
      );
      subPeak.position.set(0.55, 0.06, 0.22);
      subPeak.castShadow = true;
      peakGroup.add(subPeak);

      // Warm Ochre Clay Sun Sphere Behind Peaks
      const sun = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 24, 24),
        clayMat(0xe8b152, 0.65)
      );
      sun.position.set(0.62, 0.88, -0.45);
      peakGroup.add(sun);

      let pulse = 0;
      container.addEventListener("click", () => {
        pulse = 1.0;
      });

      return {
        update(t) {
          pulse *= 0.9;
          const bounce = Math.abs(Math.sin(pulse * Math.PI * 2)) * 0.22 * pulse;
          peakGroup.position.y = bounce + Math.sin(t * 2.0) * 0.05;
          peakGroup.rotation.y = Math.sin(t * 0.9) * 0.22 + pointer.x * 0.3;
          sun.position.y = 0.88 + Math.sin(t * 2.4) * 0.08;
        }
      };
    }
  );

  // 6. BOTTOM TERRACOTTA BANNER: 3D CLAY ARCHITECTURAL ARCH, GEOMETRIC POLYHEDRON & HORIZON SCULPTURE
  registerClayViewport(
    "architecture-canvas",
    (scene, camera, renderer, container) => {
      camera.position.set(0, 0.75, 5.4);
      camera.lookAt(0, 0.35, 0);
      addClayStudioLights(scene, 1.08);

      const sculpture = new THREE.Group();
      sculpture.position.set(0.1, -0.45, 0);
      scene.add(sculpture);

      // Architectural Sandstone Pedestal
      const baseSlab = createRoundedBox(
        3.4,
        0.26,
        1.45,
        0.11,
        clayMat(0xfaf7f0, 0.8)
      );
      baseSlab.position.set(0, 0.05, 0);
      sculpture.add(baseSlab);

      // Layered Architectural Clay Arches (Slate Navy, Terracotta, Forest Olive)
      const archSpecs = [
        { radius: 1.32, tube: 0.14, color: 0x2b3a4a, z: -0.25 },
        { radius: 0.98, tube: 0.13, color: 0xc85a32, z: 0.0 },
        { radius: 0.64, tube: 0.12, color: 0x4e7a5b, z: 0.24 }
      ];
      archSpecs.forEach((a) => {
        const arch = new THREE.Mesh(
          new THREE.TorusGeometry(a.radius, a.tube, 16, 44, Math.PI),
          clayMat(a.color, 0.76)
        );
        arch.position.set(0.25, 0.16, a.z);
        arch.castShadow = true;
        sculpture.add(arch);
      });

      // Floating Golden Ochre Dodecahedron / Trophy Polyhedron inside Arch
      const polyhedron = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.36, 0),
        clayMat(0xe8b152, 0.62)
      );
      polyhedron.position.set(0.25, 0.56, 0.34);
      polyhedron.castShadow = true;
      sculpture.add(polyhedron);

      // Stepped Minimalist Sandstone Columns on Left
      const col1 = createRoundedBox(
        0.42,
        0.85,
        0.42,
        0.09,
        clayMat(0x384b60, 0.78)
      );
      col1.position.set(-1.18, 0.55, 0.16);
      const col2 = createRoundedBox(
        0.36,
        0.54,
        0.36,
        0.08,
        clayMat(0xfaf7f0, 0.78)
      );
      col2.position.set(-1.46, 0.4, 0.32);
      sculpture.add(col1, col2);

      let spin = 0;
      container.addEventListener("click", () => {
        spin = 1.0;
      });

      return {
        update(t) {
          spin *= 0.92;
          polyhedron.rotation.y = t * 1.1 + spin * Math.PI * 2;
          polyhedron.rotation.x = t * 0.7;
          polyhedron.position.y = 0.56 + Math.sin(t * 2.4) * 0.07 + spin * 0.18;
          sculpture.rotation.y = pointer.x * 0.14;
        }
      };
    }
  );
}

// Master Animation Loop
const clock = new THREE.Clock();
function animateAll() {
  requestAnimationFrame(animateAll);
  const t = clock.getElapsedTime();
  for (let i = 0; i < clayScenes.length; i++) {
    const item = clayScenes[i];
    if (item.state && item.state.update) {
      item.state.update(t);
    }
    item.renderer.render(item.scene, item.camera);
  }
}

// Responsive Resize Handler for all WebGL Canvases
window.addEventListener("resize", () => {
  for (let i = 0; i < clayScenes.length; i++) {
    const { container, camera, renderer } = clayScenes[i];
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (w > 0 && h > 0) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
  }
});

// =========================================================
// UI MODAL & INTERACTIVE PORTFOLIO LOGIC
// =========================================================
const skillDetails = {
  uiux: {
    badge: "UI/UX Systems",
    badgeClass: "bg-[#DCE4EC] text-[#263443]",
    title: "Minimal, Human-Centered Interfaces",
    desc: "Designing Swiss-grid layouts, Apple-inspired clarity, design systems, and interactive Figma prototypes tailored for both LTR and RTL (Arabic/English) audiences.",
    tags: [
      "Figma",
      "Design Systems",
      "Swiss Grid",
      "Bilingual EN/AR UX",
      "Prototyping"
    ]
  },
  creative: {
    badge: "Creative Coding",
    badgeClass: "bg-[#F5DDD4] text-[#943D1E]",
    title: "Three.js Worlds & Tactile Motion",
    desc: "Bringing interfaces to life with interactive WebGL/Three.js scenes, custom shaders, physics-driven micro-interactions, and smooth GSAP choreography.",
    tags: ["Three.js", "WebGL", "GLSL Shaders", "GSAP", "Interactive Motion"]
  },
  enterprise: {
    badge: "Enterprise Platforms",
    badgeClass: "bg-[#DCECE0] text-[#2F593B]",
    title: "Scalable Portals & Business Apps",
    desc: "Architecting custom SharePoint interfaces, PowerApps workflows, executive analytics dashboards, and organizational web portals across Kuwait.",
    tags: [
      "SharePoint",
      "PowerApps",
      "Data Dashboards",
      "Enterprise UI",
      "Accessibility"
    ]
  },
  frontend: {
    badge: "Frontend Craft",
    badgeClass: "bg-[#F5E4C3] text-[#7A5212]",
    title: "Modern, Fast Web Engineering",
    desc: "Building responsive, high-performance web applications with clean semantic architecture, component modularity, and zero-bloat delivery.",
    tags: [
      "React",
      "Astro.js",
      "Vite",
      "JavaScript (ES6+)",
      "Tailwind CSS",
      "HTML5 / CSS3"
    ]
  }
};

function openSkillDetail(key) {
  const data = skillDetails[key];
  if (!data) return;
  const badgeEl = document.getElementById("skill-modal-badge");
  badgeEl.textContent = data.badge;
  badgeEl.className = `inline-block font-clay text-xs font-bold px-3 py-1 rounded-full mb-2 ${data.badgeClass}`;
  document.getElementById("skill-modal-title").textContent = data.title;
  document.getElementById("skill-modal-desc").textContent = data.desc;

  const tagsWrap = document.getElementById("skill-modal-tags");
  tagsWrap.innerHTML = data.tags
    .map(
      (tag) =>
        `<span class="text-xs font-extrabold px-3 py-1 rounded-full bg-[#E6DFD3] text-[#26221E]">${tag}</span>`
    )
    .join("");

  openModal("skill-modal");
}

function openProjectsModal(highlightId) {
  openModal("projects-modal");
  [
    "proj-drugprices",
    "proj-timemachine",
    "proj-visitkuwait",
    "proj-creative3d"
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.remove("ring-4", "ring-[#C85A32]");
  });
  if (highlightId) {
    const target = document.getElementById("proj-" + highlightId);
    if (target) {
      target.classList.add("ring-4", "ring-[#C85A32]");
      target.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }
}

function openContactModal() {
  openModal("contact-modal");
}

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

// Close modals when clicking backdrop or pressing Escape
["projects-modal", "skill-modal", "contact-modal"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener("click", (e) => {
      if (e.target === el) closeModal(id);
    });
  }
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    ["projects-modal", "skill-modal", "contact-modal"].forEach(closeModal);
  }
});

function copyPortfolioUrl() {
  const tempInput = document.createElement("input");
  tempInput.value = "https://sohrabzia.github.io/";
  document.body.appendChild(tempInput);
  tempInput.select();
  try {
    document.execCommand("copy");
    const statusEl = document.getElementById("copy-status-text");
    if (statusEl) {
      statusEl.textContent =
        "Copied https://sohrabzia.github.io/ to clipboard! ✓";
      setTimeout(() => {
        statusEl.textContent = "Click to copy https://sohrabzia.github.io/";
      }, 2600);
    }
  } catch (err) {
    // Fallback silently
  }
  document.body.removeChild(tempInput);
}

// Initialize Three.js Scenes after Window Load
window.onload = function () {
  initAllClayScenes();
  animateAll();
};
