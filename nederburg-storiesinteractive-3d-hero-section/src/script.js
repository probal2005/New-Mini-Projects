/**
 * ============================================================================
 * 1. EDITORIAL STORIES DATA (7 Stories, Defaulting to Index 2 -> "03 / 07")
 * ============================================================================
 */
const STORIES = [
  {
    id: 1,
    number: "01",
    name: "THABO MOKOENA",
    role: "Trail Builder",
    quote:
      "“Every singletrack carved into the valley connects another village to opportunity.”",
    image:
      "https://images.unsplash.com/photo-1541625602330-2277a4c46182?auto=format&fit=crop&w=640&q=80",
    fallbackColor: "#7E8A78"
  },
  {
    id: 2,
    number: "02",
    name: "ZAMA DLAMINI",
    role: "Qhubeka Stories",
    quote:
      "“A bicycle turns a two-hour walk to school into twenty minutes of pure freedom.”",
    image:
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=640&q=80",
    fallbackColor: "#9A8978"
  },
  {
    id: 3,
    number: "03",
    name: "CHRISTINE MULLER",
    role: "Maker",
    quote: "“Lorem Ipsum unc tem, turpis a auctor.”",
    image:
      "https://images.unsplash.com/photo-1532298229144-0ec0c57515c7?auto=format&fit=crop&w=640&q=80",
    fallbackColor: "#636B6E"
  },
  {
    id: 4,
    number: "04",
    name: "BRIAN CARTER",
    role: "Team Stories",
    quote:
      "“Strength on the climb comes from the riders beside you and the community behind you.”",
    image:
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=640&q=80",
    fallbackColor: "#778899"
  },
  {
    id: 5,
    number: "05",
    name: "AMARA NDLOVU",
    role: "Youth Coach",
    quote:
      "“Teaching balance on two wheels builds resilience that lasts a lifetime.”",
    image:
      "https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?auto=format&fit=crop&w=640&q=80",
    fallbackColor: "#8B7D6B"
  },
  {
    id: 6,
    number: "06",
    name: "PIETER VAN WYK",
    role: "Frame Artisan",
    quote:
      "“Precision welds and honest steel crafted for the rugged Cape Winelands.”",
    image:
      "https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=640&q=80",
    fallbackColor: "#5E6468"
  },
  {
    id: 7,
    number: "07",
    name: "LERATO KHUMALO",
    role: "Community Lead",
    quote:
      "“When local workshops thrive, every rider in the township stays rolling forward.”",
    image:
      "https://images.unsplash.com/photo-1534787238916-9ba6764efd4f?auto=format&fit=crop&w=640&q=80",
    fallbackColor: "#7A7267"
  }
];

// Distinct cycling photo overrides so each card has a unique, crisp visual
STORIES[3].image =
  "https://images.unsplash.com/photo-1544191696-102dbdaeeaa0?auto=format&fit=crop&w=640&q=80";

/**
 * ============================================================================
 * 2. SYNCHRONIZED ORBIT & SCROLL STATE
 * ============================================================================
 */
const totalStories = STORIES.length;
const INITIAL_INDEX = 2; // Story 03 / 07 (Christine Muller) active on load

// Continuous virtual index (e.g., 2.0 = Story 03 centered at 12 o'clock)
let currentProgress = INITIAL_INDEX;
let targetProgress = INITIAL_INDEX;
let isDragging = false;
let dragStartX = 0;
let dragStartProgress = INITIAL_INDEX;
let dragMovedDistance = 0;
let lastDisplayedIndex = -1;

// Geometry layout metrics (updated dynamically on resize)
let layout = {
  width: window.innerWidth,
  height: window.innerHeight,
  wheelCenterX: window.innerWidth * 0.5,
  wheelCenterY: window.innerHeight * 1.16,
  wheelOuterRadiusPx: 340,
  cardOrbitRadiusPx: 495,
  angleStepRad: 0.37 // ~21.2 degrees spacing between cards along the arc
};

/**
 * ============================================================================
 * 3. REALISTIC 3D BICYCLE WHEEL WITH THREE.JS
 * ============================================================================
 */
let scene, camera, renderer, wheelGroup;
let wheelWorldRadius = 4.2; // 3D world radius of outer tire tread

// Procedural Canvas Texture for Rubber Sidewall Micro-Grain & Subtle Mold Markings
function createRubberTextures() {
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bCtx = bumpCanvas.getContext("2d");

  // Base neutral gray
  bCtx.fillStyle = "#808080";
  bCtx.fillRect(0, 0, 512, 512);

  // Fine rubber micro-grain noise
  const imgData = bCtx.getImageData(0, 0, 512, 512);
  for (let i = 0; i < imgData.data.length; i += 4) {
    const grain = 128 + (Math.random() - 0.5) * 34;
    imgData.data[i] = grain;
    imgData.data[i + 1] = grain;
    imgData.data[i + 2] = grain;
    imgData.data[i + 3] = 255;
  }
  bCtx.putImageData(imgData, 0, 0);

  // Circumferential sidewall ribbing lines
  bCtx.strokeStyle = "rgba(215, 215, 215, 0.55)";
  bCtx.lineWidth = 3;
  [64, 92, 420, 448].forEach((y) => {
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(512, y);
    bCtx.stroke();
  });

  // Diagonal casing weave ticks along sidewall
  bCtx.strokeStyle = "rgba(170, 170, 170, 0.25)";
  bCtx.lineWidth = 1.5;
  for (let x = -512; x < 1024; x += 8) {
    bCtx.beginPath();
    bCtx.moveTo(x, 100);
    bCtx.lineTo(x + 45, 165);
    bCtx.stroke();

    bCtx.beginPath();
    bCtx.moveTo(x, 412);
    bCtx.lineTo(x + 45, 347);
    bCtx.stroke();
  }

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(16, 1);

  return bumpTex;
}

// Procedural Metallic Brushed Texture for Aluminum Rim
function createBrushedMetalTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#D8DADF";
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y++) {
    const shade = 205 + Math.floor(Math.random() * 42);
    ctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 5})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 2);
  return tex;
}

function initThreeWheel() {
  const container = document.getElementById("wheel-canvas-container");
  scene = new THREE.Scene();

  // Perspective camera tuned for studio telephoto look (minimizes distortion so arc matches 2D cards)
  const fov = 32;
  camera = new THREE.PerspectiveCamera(
    fov,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0, 18);
  camera.lookAt(0, 0, 0);

  renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance"
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  // --- Studio Lighting Setup ---
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.72);
  scene.add(ambientLight);

  // Top-left key light casting crisp highlights across tire knobs & rim bevel
  const keyLight = new THREE.DirectionalLight(0xfffdf8, 1.35);
  keyLight.position.set(-5.5, 9.5, 8.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 1024;
  keyLight.shadow.mapSize.height = 1024;
  scene.add(keyLight);

  // Right rim fill light to illuminate brushed aluminum inner wall
  const fillLight = new THREE.DirectionalLight(0xeef4ff, 0.85);
  fillLight.position.set(7.5, 4.0, 6.5);
  scene.add(fillLight);

  // Top-back rim kicker light to separate dark rubber lugs from the warm paper background
  const rimBackLight = new THREE.DirectionalLight(0xffffff, 1.15);
  rimBackLight.position.set(0, 10, -5);
  scene.add(rimBackLight);

  // --- Build Detailed 3D Bicycle Wheel ---
  wheelGroup = new THREE.Group();
  scene.add(wheelGroup);

  const rubberBump = createRubberTextures();
  const brushedMetalTex = createBrushedMetalTexture();

  // Materials
  const tireRubberMat = new THREE.MeshStandardMaterial({
    color: 0x1d1e20,
    roughness: 0.78,
    metalness: 0.06,
    bumpMap: rubberBump,
    bumpScale: 0.022
  });

  const treadLugMat = new THREE.MeshStandardMaterial({
    color: 0x191a1c,
    roughness: 0.72,
    metalness: 0.08,
    bumpMap: rubberBump,
    bumpScale: 0.015
  });

  const rimAluminumMat = new THREE.MeshStandardMaterial({
    color: 0xdce0e5,
    roughness: 0.24,
    metalness: 0.88,
    map: brushedMetalTex,
    bumpMap: brushedMetalTex,
    bumpScale: 0.005
  });

  const rimDarkWallMat = new THREE.MeshStandardMaterial({
    color: 0x26282c,
    roughness: 0.42,
    metalness: 0.75
  });

  const spokeSteelMat = new THREE.MeshStandardMaterial({
    color: 0xc8cdd3,
    roughness: 0.22,
    metalness: 0.92
  });

  const brassNippleMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    roughness: 0.3,
    metalness: 0.88
  });

  // Radii breakdown (in 3D units)
  const tireMajorRadius = 3.92;
  const tireTubeRadius = 0.3; // Outer radius reaches ~4.22
  wheelWorldRadius = tireMajorRadius + tireTubeRadius + 0.08;

  // 1. Main Rubber Tire Carcass (Torus)
  const tireGeo = new THREE.TorusGeometry(
    tireMajorRadius,
    tireTubeRadius,
    36,
    128
  );
  const tireMesh = new THREE.Mesh(tireGeo, tireRubberMat);
  tireMesh.castShadow = true;
  tireMesh.receiveShadow = true;
  wheelGroup.add(tireMesh);

  // Subtle Sidewall Bead Ring
  const beadGeo = new THREE.TorusGeometry(3.64, 0.032, 14, 128);
  const beadFront = new THREE.Mesh(beadGeo, tireRubberMat);
  beadFront.position.z = 0.24;
  const beadBack = beadFront.clone();
  beadBack.position.z = -0.24;
  wheelGroup.add(beadFront, beadBack);

  // 2. Knobby Mountain/Gravel Tread Lugs Arrayed Around Circumference
  // Using InstancedMesh for 60fps performance with ~280 individual beveled lugs
  const lugPairsCount = 72;
  const centerLugGeo = new THREE.BoxGeometry(0.16, 0.13, 0.15);
  const sideLugGeo = new THREE.BoxGeometry(0.14, 0.12, 0.13);

  const centerLugsInstanced = new THREE.InstancedMesh(
    centerLugGeo,
    treadLugMat,
    lugPairsCount
  );
  const sideLugsInstanced = new THREE.InstancedMesh(
    sideLugGeo,
    treadLugMat,
    lugPairsCount * 2
  );

  const dummy = new THREE.Object3D();
  let sideIdx = 0;

  for (let i = 0; i < lugPairsCount; i++) {
    const theta = (i / lugPairsCount) * Math.PI * 2;
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    // Alternating staggered center paddle lugs
    const centerR = tireMajorRadius + tireTubeRadius + 0.035;
    const zOffset = i % 2 === 0 ? 0.045 : -0.045;
    dummy.position.set(cosT * centerR, sinT * centerR, zOffset);
    dummy.rotation.set(0, 0, theta + Math.PI / 2);
    // Slight chevron skew
    dummy.rotateY(i % 2 === 0 ? 0.18 : -0.18);
    dummy.updateMatrix();
    centerLugsInstanced.setMatrixAt(i, dummy.matrix);

    // Shoulder side lugs (left & right shoulders of the tire crown)
    const shoulderR = tireMajorRadius + tireTubeRadius * 0.86;
    const shoulderZ = tireTubeRadius * 0.68;

    // Front-facing shoulder lug
    dummy.position.set(cosT * shoulderR, sinT * shoulderR, shoulderZ);
    dummy.rotation.set(0, 0, theta + Math.PI / 2);
    dummy.rotateX(0.48);
    dummy.rotateZ(0.15);
    dummy.updateMatrix();
    sideLugsInstanced.setMatrixAt(sideIdx++, dummy.matrix);

    // Rear-facing shoulder lug
    dummy.position.set(cosT * shoulderR, sinT * shoulderR, -shoulderZ);
    dummy.rotation.set(0, 0, theta + Math.PI / 2);
    dummy.rotateX(-0.48);
    dummy.rotateZ(-0.15);
    dummy.updateMatrix();
    sideLugsInstanced.setMatrixAt(sideIdx++, dummy.matrix);
  }

  centerLugsInstanced.instanceMatrix.needsUpdate = true;
  sideLugsInstanced.instanceMatrix.needsUpdate = true;
  wheelGroup.add(centerLugsInstanced, sideLugsInstanced);

  // 3. Double-Wall Brushed Aluminum Rim Profile (LatheGeometry rotated around Z)
  const rimPoints = [
    new THREE.Vector2(3.38, -0.22), // Inner spoke bed left
    new THREE.Vector2(3.52, -0.24), // Sidewall outer
    new THREE.Vector2(3.65, -0.24), // Braking track outer edge
    new THREE.Vector2(3.65, -0.18), // Hook bead
    new THREE.Vector2(3.54, -0.14), // Tire channel
    new THREE.Vector2(3.54, 0.14),
    new THREE.Vector2(3.65, 0.18),
    new THREE.Vector2(3.65, 0.24),
    new THREE.Vector2(3.52, 0.24),
    new THREE.Vector2(3.38, 0.22),
    new THREE.Vector2(3.38, -0.22)
  ];
  const rimGeo = new THREE.LatheGeometry(rimPoints, 128);
  rimGeo.rotateX(Math.PI / 2); // Align lathe axis with Z axis
  const rimMesh = new THREE.Mesh(rimGeo, rimAluminumMat);
  rimMesh.receiveShadow = true;
  wheelGroup.add(rimMesh);

  // Dark inner rim well accent band for contrast
  const innerRimBandGeo = new THREE.CylinderGeometry(
    3.375,
    3.375,
    0.34,
    96,
    1,
    true
  );
  innerRimBandGeo.rotateX(Math.PI / 2);
  const innerRimBand = new THREE.Mesh(innerRimBandGeo, rimDarkWallMat);
  wheelGroup.add(innerRimBand);

  // 4. Central Hub & Flanges
  const hubBarrelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.92, 32);
  hubBarrelGeo.rotateX(Math.PI / 2);
  const hubBarrel = new THREE.Mesh(hubBarrelGeo, rimDarkWallMat);
  wheelGroup.add(hubBarrel);

  const flangeGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.045, 36);
  flangeGeo.rotateX(Math.PI / 2);
  const flangeFront = new THREE.Mesh(flangeGeo, rimAluminumMat);
  flangeFront.position.z = 0.34;
  const flangeBack = flangeFront.clone();
  flangeBack.position.z = -0.34;
  wheelGroup.add(flangeFront, flangeBack);

  // 5. Realistic 32 Stainless Steel Spokes (3-Cross Tangent Lacing) & Brass Nipples
  const spokeCount = 32;
  const rimSpokeRadius = 3.38;
  const hubFlangeRadius = 0.4;
  const nippleGeo = new THREE.CylinderGeometry(0.022, 0.018, 0.14, 8);

  for (let i = 0; i < spokeCount; i++) {
    const isFrontFlange = i % 2 === 0;
    const isLeading = Math.floor(i / 2) % 2 === 0;

    // Rim attachment angle
    const rimAngle = (i / spokeCount) * Math.PI * 2;
    // Tangent offset angle at hub flange (~58 degrees for realistic 3-cross pattern)
    const crossAngleOffset = isLeading ? 1.02 : -1.02;
    const hubAngle = rimAngle + crossAngleOffset;

    const zRim = isFrontFlange ? 0.045 : -0.045;
    const zHub = isFrontFlange ? 0.34 : -0.34;

    const startVec = new THREE.Vector3(
      Math.cos(hubAngle) * hubFlangeRadius,
      Math.sin(hubAngle) * hubFlangeRadius,
      zHub
    );
    const endVec = new THREE.Vector3(
      Math.cos(rimAngle) * rimSpokeRadius,
      Math.sin(rimAngle) * rimSpokeRadius,
      zRim
    );

    const spokeVec = new THREE.Vector3().subVectors(endVec, startVec);
    const spokeLen = spokeVec.length();

    const spokeGeo = new THREE.CylinderGeometry(0.011, 0.011, spokeLen, 6);
    const spokeMesh = new THREE.Mesh(spokeGeo, spokeSteelMat);

    // Position at midpoint and orient along spoke vector
    spokeMesh.position.copy(startVec).add(endVec).multiplyScalar(0.5);
    spokeMesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      spokeVec.clone().normalize()
    );
    wheelGroup.add(spokeMesh);

    // Brass/Silver Spoke Nipple at Rim Bed
    const nippleMesh = new THREE.Mesh(nippleGeo, brassNippleMat);
    const radialDir = new THREE.Vector3(
      Math.cos(rimAngle),
      Math.sin(rimAngle),
      0
    );
    nippleMesh.position
      .copy(endVec)
      .sub(radialDir.clone().multiplyScalar(0.05));
    nippleMesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      radialDir
    );
    wheelGroup.add(nippleMesh);
  }

  // 6. Presta Valve Stem at bottom/side of rim for authentic mechanical detail
  const valveAngle = -Math.PI * 0.5;
  const valveGroup = new THREE.Group();
  const valveStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.024, 0.024, 0.32, 12),
    brassNippleMat
  );
  valveStem.position.y = -0.16;
  const valveCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.11, 12),
    rimDarkWallMat
  );
  valveCap.position.y = -0.34;
  valveGroup.add(valveStem, valveCap);
  valveGroup.position.set(
    Math.cos(valveAngle) * 3.38,
    Math.sin(valveAngle) * 3.38,
    0
  );
  valveGroup.rotation.z = valveAngle + Math.PI / 2;
  wheelGroup.add(valveGroup);

  // Subtle initial 3D tilt so both rim depth and side tread lugs catch studio light
  wheelGroup.rotation.x = -0.055;
}

/**
 * ============================================================================
 * 4. BUILD DOM CARDS & DRAWER INDEX
 * ============================================================================
 */
const cardElements = [];

function buildStoryCards() {
  const stage = document.getElementById("cards-orbit-stage");
  const drawerList = document.getElementById("drawer-story-list");
  stage.innerHTML = "";
  drawerList.innerHTML = "";

  STORIES.forEach((story, idx) => {
    // 1. Orbiting Story Card Element
    const card = document.createElement("article");
    card.className = "story-card";
    card.setAttribute("data-index", idx);
    card.innerHTML = `
          <div class="relative w-full aspect-[1/0.92] bg-[#E5E5E3] overflow-hidden">
            <img
              src="${story.image}"
              alt="${story.name} — ${story.role}"
              class="w-full h-full object-cover object-center transition-transform duration-700 pointer-events-none"
              onerror="this.style.display='none'; this.parentElement.style.backgroundColor='${story.fallbackColor}';"
            />
            <div class="card-corner-fold"></div>
          </div>
          <div class="px-4 pt-3.5 pb-4 bg-white">
            <div class="w-3.5 h-[1.5px] bg-[#222222] mb-2"></div>
            <h3 class="font-display font-bold text-[10.5px] sm:text-[11.5px] tracking-[0.11em] uppercase text-[#222222] leading-tight">
              ${story.name}
            </h3>
            <p class="font-editorial italic text-[13px] sm:text-[14px] text-[#555555] mt-0.5 leading-snug">
              ${story.role}
            </p>
          </div>
        `;

    // Clicking an inactive card smoothly rotates wheel & arc to center that story
    card.addEventListener("click", () => {
      if (dragMovedDistance > 6) return;
      rotateToShortestStory(idx);
    });

    stage.appendChild(card);
    cardElements.push(card);

    // 2. Drawer Index Item
    const li = document.createElement("li");
    li.innerHTML = `
          <button class="w-full text-left flex items-center gap-4 p-2.5 rounded hover:bg-black/5 transition-colors group" data-drawer-idx="${idx}">
            <span class="font-editorial font-semibold text-sm text-[#888] group-hover:text-[#222] w-7">${story.number}</span>
            <img src="${story.image}" alt="${story.name}" class="w-11 h-11 rounded object-cover bg-neutral-300" onerror="this.style.backgroundColor='${story.fallbackColor}'"/>
            <div class="flex-1 min-w-0">
              <p class="font-display font-bold text-xs tracking-wider uppercase text-[#222] truncate">${story.name}</p>
              <p class="font-editorial italic text-sm text-[#555] truncate">${story.role}</p>
            </div>
          </button>
        `;
    li.querySelector("button").addEventListener("click", () => {
      rotateToShortestStory(idx);
      closeMenuDrawer();
    });
    drawerList.appendChild(li);
  });
}

// Shortest-path cyclic rotation when clicking a card or menu item
function rotateToShortestStory(targetIdx) {
  const currentMod =
    ((currentProgress % totalStories) + totalStories) % totalStories;
  let diff = targetIdx - currentMod;
  if (diff > totalStories / 2) diff -= totalStories;
  if (diff < -totalStories / 2) diff += totalStories;
  targetProgress = currentProgress + diff;
}

/**
 * ============================================================================
 * 5. RESPONSIVE GEOMETRY ALIGNMENT (3D Wheel <-> 2D Card Arc)
 * ============================================================================
 */
function updateResponsiveLayout() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  layout.width = w;
  layout.height = h;

  // Update Three.js renderer & camera
  if (renderer && camera) {
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  // Compute visible height in 3D world units at z = 0
  const vFovRad = (camera.fov * Math.PI) / 180;
  const visibleWorldHeight = 2 * Math.tan(vFovRad / 2) * camera.position.z;
  const pixelsPerWorldUnit = h / visibleWorldHeight;

  // Wheel dimensions proportional to viewport so top ~42% arch rises cleanly from bottom
  const isMobile = w < 640;
  const isTablet = w >= 640 && w < 1024;

  const desiredWheelDiameterPx = isMobile
    ? Math.min(w * 1.45, h * 0.92)
    : isTablet
    ? Math.min(w * 1.05, h * 1.15)
    : Math.min(w * 0.82, h * 1.32);

  const desiredWheelRadiusPx = desiredWheelDiameterPx * 0.5;
  const scaleFactor =
    desiredWheelRadiusPx / pixelsPerWorldUnit / wheelWorldRadius;

  if (wheelGroup) {
    wheelGroup.scale.set(scaleFactor, scaleFactor, scaleFactor);
  }

  // Position wheel center below the bottom edge so the top arch peaks at ~58% down the screen
  const topArchY = isMobile ? h * 0.62 : h * 0.585;
  layout.wheelCenterX = w * 0.5;
  layout.wheelCenterY = topArchY + desiredWheelRadiusPx;
  layout.wheelOuterRadiusPx = desiredWheelRadiusPx;

  // Orbit radius for cards: sits cleanly above the knobby tire crown
  const cardHeightApprox = isMobile ? 205 : 248;
  const gapAboveTire = isMobile ? 16 : 24;
  layout.cardOrbitRadiusPx =
    desiredWheelRadiusPx + gapAboveTire + cardHeightApprox * 0.5;

  // Angular spacing along the arc
  layout.angleStepRad = isMobile ? 0.44 : isTablet ? 0.39 : 0.355;

  if (wheelGroup) {
    const worldOffsetY = (h * 0.5 - layout.wheelCenterY) / pixelsPerWorldUnit;
    wheelGroup.position.set(0, worldOffsetY, 0);
  }

  // Position Active Meta (Quote & Vertical Counter) & Editorial Title relative to top-center card
  const activeCardCenterY = layout.wheelCenterY - layout.cardOrbitRadiusPx;
  const cardWidth = isMobile ? 158 : 196;

  const quoteBox = document.getElementById("active-quote-box");
  const counterBox = document.getElementById("active-counter-box");
  const titleBlock = document.getElementById("editorial-title-block");

  if (isMobile) {
    // Mobile layout: stack editorial title neatly near top, quote above center card
    titleBlock.style.left = "24px";
    titleBlock.style.top = "88px";
    titleBlock.style.right = "auto";

    quoteBox.style.left = `${layout.wheelCenterX - cardWidth / 2}px`;
    quoteBox.style.top = `${Math.max(
      195,
      activeCardCenterY - cardHeightApprox / 2 - 68
    )}px`;
    quoteBox.style.width = `${cardWidth + 20}px`;

    counterBox.style.left = `${layout.wheelCenterX - cardWidth / 2 - 22}px`;
    counterBox.style.top = `${activeCardCenterY - cardHeightApprox / 2 + 12}px`;
  } else {
    // Desktop & Tablet editorial layout matching the reference screenshot
    const activeCardLeft = layout.wheelCenterX - cardWidth / 2;
    const activeCardTop = activeCardCenterY - cardHeightApprox / 2;

    quoteBox.style.left = `${activeCardLeft}px`;
    quoteBox.style.top = `${Math.max(76, activeCardTop - 74)}px`;
    quoteBox.style.width = "230px";

    counterBox.style.left = `${activeCardLeft - 30}px`;
    counterBox.style.top = `${activeCardTop + 14}px`;

    // Right-side title block ("NEDERBURG STORIES") positioned to the right of active card
    titleBlock.style.left = `${
      activeCardLeft + cardWidth + (isTablet ? 32 : 52)
    }px`;
    titleBlock.style.top = `${activeCardTop - 12}px`;
    titleBlock.style.right = "auto";
  }
}

/**
 * ============================================================================
 * 6. INPUT HANDLERS: SCROLL WHEEL, DRAG-TO-ROTATE, TOUCH, & KEYBOARD
 * ============================================================================
 */
function initInteractions() {
  const wheelContainer = document.getElementById("wheel-canvas-container");

  // 1. Vertical/Horizontal Mouse Wheel & Trackpad Scroll
  window.addEventListener(
    "wheel",
    (e) => {
      // Ignore if drawer is open
      if (
        !document.getElementById("menu-overlay").classList.contains("invisible")
      )
        return;

      e.preventDefault();
      const delta =
        Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      targetProgress += delta * 0.00145;
    },
    { passive: false }
  );

  // 2. Pointer Dragging on Wheel or Cards
  const onPointerDown = (clientX) => {
    isDragging = true;
    dragStartX = clientX;
    dragStartProgress = targetProgress;
    dragMovedDistance = 0;
  };

  const onPointerMove = (clientX) => {
    if (!isDragging) return;
    const dx = clientX - dragStartX;
    dragMovedDistance = Math.abs(dx);
    // Dragging left advances forward clockwise along the wheel
    const sensitivity = layout.width < 640 ? 0.0055 : 0.0038;
    targetProgress = dragStartProgress - dx * sensitivity;
  };

  const onPointerUp = () => {
    if (!isDragging) return;
    isDragging = false;
    // Gentle magnetic snap to nearest integer story index on release
    targetProgress = Math.round(targetProgress);
  };

  window.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    if (
      !document.getElementById("menu-overlay").classList.contains("invisible")
    )
      return;
    if (e.target.closest("header") || e.target.closest("#menu-panel")) return;
    onPointerDown(e.clientX);
  });

  window.addEventListener("mousemove", (e) => {
    onPointerMove(e.clientX);
  });

  window.addEventListener("mouseup", () => {
    onPointerUp();
  });

  // Touch Events for Mobile/Tablet Swiping
  window.addEventListener(
    "touchstart",
    (e) => {
      if (
        !document.getElementById("menu-overlay").classList.contains("invisible")
      )
        return;
      if (e.target.closest("header") || e.target.closest("#menu-panel")) return;
      if (e.touches.length > 0) {
        onPointerDown(e.touches[0].clientX);
      }
    },
    { passive: true }
  );

  window.addEventListener(
    "touchmove",
    (e) => {
      if (!isDragging || e.touches.length === 0) return;
      onPointerMove(e.touches[0].clientX);
    },
    { passive: true }
  );

  window.addEventListener("touchend", () => {
    onPointerUp();
  });

  // 3. Keyboard Arrow Keys Navigation
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      targetProgress = Math.round(targetProgress) + 1;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      targetProgress = Math.round(targetProgress) - 1;
    } else if (e.key === "Escape") {
      closeMenuDrawer();
    }
  });

  // 4. Gentle auto-snap after wheel scrolling pauses
  let scrollSnapTimer = null;
  window.addEventListener(
    "wheel",
    () => {
      clearTimeout(scrollSnapTimer);
      scrollSnapTimer = setTimeout(() => {
        if (!isDragging) {
          targetProgress = Math.round(targetProgress);
        }
      }, 240);
    },
    { passive: true }
  );

  // 5. Brand Logo Reset to Story 03 / 07
  document.getElementById("brand-reset").addEventListener("click", (e) => {
    e.preventDefault();
    rotateToShortestStory(INITIAL_INDEX);
  });

  // 6. Hamburger Menu Drawer Toggle
  const menuOverlay = document.getElementById("menu-overlay");
  const menuPanel = document.getElementById("menu-panel");

  window.openMenuDrawer = () => {
    menuOverlay.classList.remove("invisible", "opacity-0");
    menuPanel.classList.remove("translate-x-full");
  };

  window.closeMenuDrawer = () => {
    menuOverlay.classList.add("opacity-0");
    menuPanel.classList.add("translate-x-full");
    setTimeout(() => {
      menuOverlay.classList.add("invisible");
    }, 380);
  };

  document
    .getElementById("menu-toggle-btn")
    .addEventListener("click", openMenuDrawer);
  document
    .getElementById("menu-close-btn")
    .addEventListener("click", closeMenuDrawer);
  menuOverlay.addEventListener("click", (e) => {
    if (e.target === menuOverlay) closeMenuDrawer();
  });
}

/**
 * ============================================================================
 * 7. MAIN 60FPS ANIMATION LOOP: SYNCING 3D WHEEL ROTATION + CARD ARC + TEXT
 * ============================================================================
 */
const quoteBoxEl = document.getElementById("active-quote-box");
const quoteTextEl = document.getElementById("active-quote-text");
const counterTextEl = document.getElementById("active-counter-text");

function updateSceneAndCards() {
  // Smooth spring-damped interpolation
  const ease = isDragging ? 0.22 : 0.095;
  currentProgress += (targetProgress - currentProgress) * ease;

  // 1. Rotate 3D Bicycle Wheel in exact angular sync with card orbit
  // Note: Moving forward (+currentProgress) rotates wheel counter-clockwise / clockwise matching card motion
  if (wheelGroup) {
    wheelGroup.rotation.z = currentProgress * layout.angleStepRad;
  }

  // 2. Determine nearest active story index for dynamic quote & counter
  const normalizedIndex =
    ((Math.round(currentProgress) % totalStories) + totalStories) %
    totalStories;
  const fractionalDistFromCenter = Math.abs(
    currentProgress - Math.round(currentProgress)
  );

  if (normalizedIndex !== lastDisplayedIndex) {
    lastDisplayedIndex = normalizedIndex;
    const activeStory = STORIES[normalizedIndex];
    quoteTextEl.textContent = activeStory.quote;
    counterTextEl.textContent = `${activeStory.number} / 0${totalStories}`;
  }

  // Subtle fade on quote text while mid-transition between stories
  const quoteOpacity = Math.max(0.15, 1 - fractionalDistFromCenter * 2.1);
  quoteBoxEl.style.opacity = quoteOpacity.toFixed(3);

  // 3. Position each of the 7 Story Cards along the concentric circular arc
  for (let i = 0; i < totalStories; i++) {
    const card = cardElements[i];
    if (!card) continue;

    // Shortest cyclic angular offset from top-center (12 o'clock = 0 rad)
    let deltaSlots = (i - currentProgress) % totalStories;
    if (deltaSlots > totalStories / 2) deltaSlots -= totalStories;
    if (deltaSlots < -totalStories / 2) deltaSlots += totalStories;

    const theta = deltaSlots * layout.angleStepRad; // 0 = top dead center, negative = left, positive = right
    const absSlots = Math.abs(deltaSlots);

    // Polar to Cartesian coordinates centered at wheel hub
    const x = layout.wheelCenterX + Math.sin(theta) * layout.cardOrbitRadiusPx;
    const y = layout.wheelCenterY - Math.cos(theta) * layout.cardOrbitRadiusPx;

    // Tangential tilt matching wheel curvature (theta in radians)
    const rotateDeg = (theta * 180) / Math.PI;

    // Progressive opacity & scale falloff matching the editorial reference
    // Active card = 1.0 opacity, immediate neighbors (~1 slot away) = ~0.34, outer = ~0.14
    let opacity = 1;
    let scale = 1;
    if (absSlots < 0.02) {
      opacity = 1;
      scale = 1;
    } else if (absSlots <= 1.2) {
      opacity = Math.max(0.32, 1 - absSlots * 0.66);
      scale = 1 - absSlots * 0.045;
    } else {
      opacity = Math.max(0.0, 0.34 - (absSlots - 1.2) * 0.16);
      scale = 0.94 - (absSlots - 1.2) * 0.03;
    }

    // Apply GPU-accelerated transform
    card.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${rotateDeg.toFixed(
      2
    )}deg) scale(${scale.toFixed(3)})`;
    card.style.opacity = opacity.toFixed(3);
    card.style.zIndex = Math.round(30 - absSlots * 5);

    if (absSlots < 0.25) {
      card.classList.add("is-active");
    } else {
      card.classList.remove("is-active");
    }
  }
}

function animate() {
  requestAnimationFrame(animate);
  updateSceneAndCards();
  if (renderer && scene && camera) {
    renderer.render(scene, camera);
  }
}

/**
 * ============================================================================
 * 8. INITIALIZATION ON WINDOW LOAD
 * ============================================================================
 */
window.onload = function () {
  initThreeWheel();
  buildStoryCards();
  updateResponsiveLayout();
  initInteractions();

  window.addEventListener("resize", updateResponsiveLayout);

  // Start 60fps render & synchronization loop
  animate();
};
