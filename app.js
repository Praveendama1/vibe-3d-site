/* ==========================================================================
   SMOOTH SCROLLING (LENIS)
   ========================================================================== */
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  direction: 'vertical',
  gestureDirection: 'vertical',
  smooth: true,
  mouseMultiplier: 1,
  smoothTouch: false,
  touchMultiplier: 2,
  infinite: false,
});

// Update ScrollTrigger on scroll
lenis.on('scroll', ScrollTrigger.update);

// Link Lenis to GSAPTicker
gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});

// Disable lag smoothing for GSAP scrolltrigger
gsap.ticker.lagSmoothing(0);


/* ==========================================================================
   CUSTOM CURSOR MICRO-INTERACTIONS
   ========================================================================== */
const cursorOuter = document.getElementById('custom-cursor');
const cursorDot = document.getElementById('custom-cursor-dot');
let mouseX = 0, mouseY = 0;
let cursorX = 0, cursorY = 0;

window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  
  // Instant position for dot
  cursorDot.style.left = `${mouseX}px`;
  cursorDot.style.top = `${mouseY}px`;
});

// Smooth outer cursor follow
function updateCursor() {
  const dx = mouseX - cursorX;
  const dy = mouseY - cursorY;
  
  cursorX += dx * 0.15;
  cursorY += dy * 0.15;
  
  cursorOuter.style.left = `${cursorX}px`;
  cursorOuter.style.top = `${cursorY}px`;
  
  requestAnimationFrame(updateCursor);
}
updateCursor();

// Hover interactions on links/buttons
const hoverables = document.querySelectorAll('a, button, .stack-card, .platform-chip, select, input, textarea');
hoverables.forEach(item => {
  item.addEventListener('mouseenter', () => {
    cursorOuter.style.width = '48px';
    cursorOuter.style.height = '48px';
    cursorOuter.style.borderColor = 'var(--color-cyan)';
    cursorOuter.style.backgroundColor = 'rgba(6, 182, 212, 0.05)';
  });
  item.addEventListener('mouseleave', () => {
    cursorOuter.style.width = '32px';
    cursorOuter.style.height = '32px';
    cursorOuter.style.borderColor = 'rgba(139, 92, 246, 0.3)';
    cursorOuter.style.backgroundColor = 'transparent';
  });
});


/* ==========================================================================
   THREE.JS ENGINE (3D INTERACTIVE GEOMETRY)
   ========================================================================== */
const container = document.getElementById('canvas-container');
let scene, camera, renderer;
let mainMesh, wireframeMesh, particleSystem;
let targetCameraX = 0, targetCameraY = 0;
let currentCameraX = 0, currentCameraY = 0;
let targetMeshRotationSpeed = 0.005;
let currentMeshRotationSpeed = 0.005;

function initThree() {
  // Scene setup
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07070a, 0.04);

  // Camera setup
  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 8;

  // Renderer setup
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  container.appendChild(renderer.domElement);

  // Lights
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.15);
  scene.add(ambientLight);

  const cyanLight = new THREE.PointLight(0x06b6d4, 2.5, 20);
  cyanLight.position.set(5, 3, 5);
  scene.add(cyanLight);

  const purpleLight = new THREE.PointLight(0x8b5cf6, 2.5, 20);
  purpleLight.position.set(-5, -3, 5);
  scene.add(purpleLight);

  // Central Glass Mesh (Torus Knot)
  const geom = new THREE.TorusKnotGeometry(1.4, 0.45, 120, 16);
  
  // Physical shader material with transmission & refraction
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x8b5cf6,
    roughness: 0.15,
    metalness: 0.1,
    transmission: 0.7, // glass transparency
    ior: 1.5,          // refraction index
    thickness: 1.2,    // refraction depth
    specularIntensity: 1.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    side: THREE.DoubleSide
  });

  mainMesh = new THREE.Mesh(geom, glassMat);
  scene.add(mainMesh);

  // Thin cyan wireframe overlay
  const wireframeGeom = new THREE.TorusKnotGeometry(1.41, 0.46, 120, 16);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x06b6d4,
    wireframe: true,
    transparent: true,
    opacity: 0.15
  });
  wireframeMesh = new THREE.Mesh(wireframeGeom, wireMat);
  scene.add(wireframeMesh);

  // Orbiting Particle Galaxy
  const pCount = 1500;
  const pGeom = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  const pColors = new Float32Array(pCount * 3);

  const colorCyan = new THREE.Color(0x06b6d4);
  const colorPurple = new THREE.Color(0x8b5cf6);

  for (let i = 0; i < pCount; i++) {
    // Spherical distribution
    const u = Math.random();
    const v = Math.random();
    const theta = u * 2.0 * Math.PI;
    const phi = Math.acos(2.0 * v - 1.0);
    const r = 4.0 + Math.random() * 8.0; // orbit radius range

    pPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    pPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    pPos[i * 3 + 2] = r * Math.cos(phi);

    // Dynamic gradient colors
    const mixedColor = new THREE.Color().lerpColors(colorCyan, colorPurple, Math.random());
    pColors[i * 3] = mixedColor.r;
    pColors[i * 3 + 1] = mixedColor.g;
    pColors[i * 3 + 2] = mixedColor.b;
  }

  pGeom.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeom.setAttribute('color', new THREE.BufferAttribute(pColors, 3));

  // Small square particles
  const pMat = new THREE.PointsMaterial({
    size: 0.04,
    vertexColors: true,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending
  });

  particleSystem = new THREE.Points(pGeom, pMat);
  scene.add(particleSystem);

  // Track cursor parallax coordinates
  window.addEventListener('mousemove', (e) => {
    // Map client coordinates to [-1, 1] range
    targetCameraX = ((e.clientX / window.innerWidth) - 0.5) * 1.5;
    targetCameraY = -((e.clientY / window.innerHeight) - 0.5) * 1.5;
  });

  // Handle resizing
  window.addEventListener('resize', onWindowResize);

  // Start loop
  animate();
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
  requestAnimationFrame(animate);

  // Rotate main 3D models
  mainMesh.rotation.x += currentMeshRotationSpeed;
  mainMesh.rotation.y += currentMeshRotationSpeed * 1.5;

  wireframeMesh.rotation.x += currentMeshRotationSpeed * 0.8;
  wireframeMesh.rotation.y += currentMeshRotationSpeed * 1.2;

  // Orbit particle galaxy
  particleSystem.rotation.y += 0.001;
  particleSystem.rotation.z += 0.0005;

  // Interpolate camera parallax (Lerp)
  currentCameraX += (targetCameraX - currentCameraX) * 0.05;
  currentCameraY += (targetCameraY - currentCameraY) * 0.05;
  
  camera.position.x = currentCameraX;
  camera.position.y = currentCameraY;
  camera.lookAt(scene.position);

  // Ease custom mesh rotation acceleration back to baseline
  currentMeshRotationSpeed += (targetMeshRotationSpeed - currentMeshRotationSpeed) * 0.05;

  renderer.render(scene, camera);
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
  initThree();
  initNodeGraph();
});


/* ==========================================================================
   GSAP ENTRANCE & SCROLL REVEALS
   ========================================================================== */
gsap.registerPlugin(ScrollTrigger);

// 1. Header Dropdown
gsap.from("header", {
  y: -100,
  opacity: 0,
  duration: 1.2,
  ease: "power4.out"
});

// 2. Hero Elements
gsap.from(".subtitle-badge", {
  opacity: 0,
  y: 30,
  duration: 1,
  delay: 0.3,
  ease: "power3.out"
});

gsap.from(".hero-title", {
  opacity: 0,
  y: 50,
  duration: 1.2,
  delay: 0.5,
  ease: "power3.out"
});

gsap.from(".hero-description", {
  opacity: 0,
  y: 30,
  duration: 1,
  delay: 0.8,
  ease: "power3.out"
});

gsap.from(".hero-actions", {
  opacity: 0,
  y: 30,
  duration: 1,
  delay: 1.0,
  ease: "power3.out"
});

// 3. Stagger Stack Cards Reveal on Scroll
gsap.from(".stack-card", {
  scrollTrigger: {
    trigger: ".stack-section",
    start: "top 70%",
    toggleActions: "play none none none"
  },
  y: 60,
  opacity: 0,
  duration: 0.8,
  stagger: 0.15,
  ease: "power2.out"
});

// 4. Terminal reveal
gsap.from(".terminal-container", {
  scrollTrigger: {
    trigger: ".console-section",
    start: "top 75%",
    toggleActions: "play none none none"
  },
  y: 80,
  opacity: 0,
  duration: 1,
  ease: "power3.out"
});

// 5. Scheduler split reveals
gsap.from(".composer-panel", {
  scrollTrigger: {
    trigger: ".scheduler-section",
    start: "top 75%",
    toggleActions: "play none none none"
  },
  x: -60,
  opacity: 0,
  duration: 1,
  ease: "power3.out"
});

gsap.from(".flow-panel", {
  scrollTrigger: {
    trigger: ".scheduler-section",
    start: "top 75%",
    toggleActions: "play none none none"
  },
  x: 60,
  opacity: 0,
  duration: 1,
  ease: "power3.out"
});

// Nav Link Activation on Scroll
const sections = document.querySelectorAll('section');
const navItems = document.querySelectorAll('.nav-item');

window.addEventListener('scroll', () => {
  let currentSectionId = 'hero';
  
  sections.forEach(sec => {
    const secTop = sec.offsetTop;
    const secHeight = sec.clientHeight;
    if (pageYOffset >= (secTop - secHeight / 3)) {
      currentSectionId = sec.getAttribute('id');
    }
  });

  navItems.forEach(item => {
    item.classList.remove('active');
    if (item.getAttribute('href') === `#${currentSectionId}`) {
      item.classList.add('active');
    }
  });
});


/* ==========================================================================
   STACK INTERACTIVE NODE GRAPH (Canvas overlay)
   ========================================================================== */
let graphCanvas, ctx;
let cardNodes = [];
let connections = [];
let animParticles = [];

function initNodeGraph() {
  graphCanvas = document.getElementById('node-graph');
  ctx = graphCanvas.getContext('2d');
  
  // Resize diagram canvas
  resizeGraphCanvas();
  window.addEventListener('resize', resizeGraphCanvas);

  // Set up nodes mapping based on DOM layout coordinates
  setTimeout(updateCardNodePositions, 500);
  window.addEventListener('scroll', updateCardNodePositions);
  
  // Define pipelines (connections)
  connections = [
    { from: 'figma', to: 'github', color: 'rgba(242, 78, 30, 0.3)' },
    { from: 'github', to: 'playwright', color: 'rgba(255, 255, 255, 0.2)' },
    { from: 'playwright', to: 'supabase', color: 'rgba(46, 184, 114, 0.3)' },
    { from: 'supabase', to: 'posthog', color: 'rgba(63, 207, 142, 0.3)' },
    { from: 'github', to: 'openclaw', color: 'rgba(168, 85, 247, 0.3)' },
    { from: 'openclaw', to: 'tldraw', color: 'rgba(236, 72, 153, 0.3)' },
    { from: 'canva', to: 'posthog', color: 'rgba(0, 194, 203, 0.3)' }
  ];

  // Populate flowing particles
  for (let i = 0; i < 20; i++) {
    animParticles.push({
      connIndex: Math.floor(Math.random() * connections.length),
      progress: Math.random(),
      speed: 0.003 + Math.random() * 0.006,
      size: 2 + Math.random() * 3
    });
  }

  // Draw loop
  drawGraph();
}

function resizeGraphCanvas() {
  const rect = graphCanvas.parentElement.getBoundingClientRect();
  graphCanvas.width = rect.width;
  graphCanvas.height = rect.height;
}

function updateCardNodePositions() {
  const cards = document.querySelectorAll('.stack-card');
  const rectCanvas = graphCanvas.getBoundingClientRect();
  
  cardNodes = [];
  cards.forEach(card => {
    const name = card.getAttribute('data-node');
    const rect = card.getBoundingClientRect();
    
    // Node point is center of card relative to graph canvas
    cardNodes.push({
      id: name,
      x: rect.left - rectCanvas.left + rect.width / 2,
      y: rect.top - rectCanvas.top + rect.height / 2
    });
  });
}

function drawGraph() {
  ctx.clearRect(0, 0, graphCanvas.width, graphCanvas.height);
  
  if (cardNodes.length === 0) {
    updateCardNodePositions();
    requestAnimationFrame(drawGraph);
    return;
  }

  // 1. Draw connecting pipelines
  connections.forEach(conn => {
    const nodeFrom = cardNodes.find(n => n.id === conn.from);
    const nodeTo = cardNodes.find(n => n.id === conn.to);

    if (nodeFrom && nodeTo) {
      ctx.beginPath();
      ctx.moveTo(nodeFrom.x, nodeFrom.y);
      
      // Curved bezier path
      const c1x = (nodeFrom.x + nodeTo.x) / 2;
      const c1y = nodeFrom.y;
      const c2x = (nodeFrom.x + nodeTo.x) / 2;
      const c2y = nodeTo.y;
      
      ctx.bezierCurveTo(c1x, c1y, c2x, c2y, nodeTo.x, nodeTo.y);
      ctx.strokeStyle = conn.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  });

  // 2. Draw flowing particles along connections
  animParticles.forEach(p => {
    const conn = connections[p.connIndex];
    if (!conn) return;

    const nodeFrom = cardNodes.find(n => n.id === conn.from);
    const nodeTo = cardNodes.find(n => n.id === conn.to);

    if (nodeFrom && nodeTo) {
      // Calculate cubic bezier coords
      const t = p.progress;
      const c1x = (nodeFrom.x + nodeTo.x) / 2;
      const c1y = nodeFrom.y;
      const c2x = (nodeFrom.x + nodeTo.x) / 2;
      const c2y = nodeTo.y;

      // Bezier interpolation formula
      const x = Math.pow(1 - t, 3) * nodeFrom.x + 
                3 * Math.pow(1 - t, 2) * t * c1x + 
                3 * (1 - t) * Math.pow(t, 2) * c2x + 
                Math.pow(t, 3) * nodeTo.x;
                
      const y = Math.pow(1 - t, 3) * nodeFrom.y + 
                3 * Math.pow(1 - t, 2) * t * c1y + 
                3 * (1 - t) * Math.pow(t, 2) * c2y + 
                Math.pow(t, 3) * nodeTo.y;

      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = conn.from === 'figma' ? '#F24E1E' : (conn.from === 'openclaw' ? '#A855F7' : '#06b6d4');
      ctx.shadowBlur = 10;
      ctx.shadowColor = ctx.fillStyle;
      ctx.fill();
      ctx.shadowBlur = 0; // reset

      // Advance particle
      p.progress += p.speed;
      if (p.progress >= 1) {
        p.progress = 0;
        p.connIndex = Math.floor(Math.random() * connections.length);
      }
    }
  });

  requestAnimationFrame(drawGraph);
}


/* ==========================================================================
   INTERACTIVE RETRO AI TERMINAL HANDLER
   ========================================================================== */
const terminalInput = document.getElementById('terminal-input');
const terminalOutput = document.getElementById('terminal-output-container');
const quickCmdBtns = document.querySelectorAll('.cmd-btn');

// Command Handler
function executeCommand(cmdStr) {
  const cleanedCmd = cmdStr.trim().toLowerCase();
  
  // Create output line containing prompt + entered command
  const echoLine = document.createElement('div');
  echoLine.className = 'terminal-line';
  echoLine.innerHTML = `<span class="terminal-prompt">dama.praveen@vibecode:~$</span> ${cmdStr}`;
  terminalOutput.appendChild(echoLine);

  let outputHTML = '';

  switch (cleanedCmd) {
    case '':
      break;
      
    case 'help':
      outputHTML = `
        <div class="terminal-line">Available routines inside VibeCode OS:</div>
        <div class="terminal-line">  <span class="command-highlight">help</span>    - Show this system routine list</div>
        <div class="terminal-line">  <span class="command-highlight">stack</span>   - Inspect the registered Level 6 MCP Connectors</div>
        <div class="terminal-line">  <span class="command-highlight">level</span>   - View CSE Student developer profile & credentials</div>
        <div class="terminal-line">  <span class="command-highlight">social</span>  - Query Postiz scheduling & n8n automation flow status</div>
        <div class="terminal-line">  <span class="command-highlight">vibe</span>    - Ignite quantum workspace visuals</div>
        <div class="terminal-line">  <span class="command-highlight">clear</span>   - Clean terminal viewport cache</div>
      `;
      break;

    case 'stack':
      outputHTML = `
        <div class="terminal-line">[SYSTEM] Active Connectors Query:</div>
        <div class="terminal-line">  - <span class="text-cyan">GitHub MCP</span>: Connected. Scope: read/write PRs, create branches.</div>
        <div class="terminal-line">  - <span class="text-cyan">Playwright Browser</span>: Connected. E2E browser scripting.</div>
        <div class="terminal-line">  - <span class="text-cyan">Supabase Integration</span>: Connected. Database queries & schema updates.</div>
        <div class="terminal-line">  - <span class="text-cyan">Figma Workspace</span>: Connected. Figma-to-code design loops.</div>
        <div class="terminal-line">  - <span class="text-cyan">Canva Engine</span>: Connected. Programmatic layout renders.</div>
        <div class="terminal-line">  - <span class="text-cyan">OpenClaw SOULs</span>: Connected. 205 autonomous agent files available.</div>
        <div class="terminal-line">  - <span class="text-cyan">PostHog Analytics</span>: Connected. Growth funnels monitoring.</div>
        <div class="terminal-line">  - <span class="text-cyan">tldraw Canvas</span>: Connected. Diagram mapping node links.</div>
      `;
      break;

    case 'level':
      outputHTML = `
        <div class="terminal-line">[USER PROFILE] LEVEL 6 DEV STATUS:</div>
        <div class="terminal-line">  Host Name : dama.praveen</div>
        <div class="terminal-line">  Affiliation: 3rd Year CSE (Computer Science & Engineering)</div>
        <div class="terminal-line">  Tier Rating: <span class="text-violet">Level 6 / 10 (AI Stack Orchestration)</span></div>
        <div class="terminal-line">  Core Scope : Developer agents, browser testing, RPA script automation</div>
        <div class="terminal-line">  Status     : Highly proficient in tool composing & API pipeline creation.</div>
      `;
      break;

    case 'social':
      outputHTML = `
        <div class="terminal-line">[PIPELINE CHECK] Automation Node status:</div>
        <div class="terminal-line">  - <span class="text-cyan">n8n Workflow Hook</span>: Listening (URL: https://n8n.vibecode/v1/webhook)</div>
        <div class="terminal-line">  - <span class="text-cyan">Postiz API Client</span>: Registered (Platforms: Twitter, LinkedIn)</div>
        <div class="terminal-line">  - <span class="text-cyan">Extension Agent</span>: Connected. Chrome extension ready.</div>
      `;
      break;

    case 'vibe':
      outputHTML = `
        <div class="terminal-line text-gradient" style="font-family: var(--font-mono); font-size: 0.7rem; line-height: 1.1;">
██╗   ██╗██╗██████╗ ███████╗ ██████╗ ██████╗ ██████╗ ███████╗<br>
██║   ██║██║██╔══██╗██╔════╝██╔════╝██╔═══██╗██╔══██╗██╔════╝<br>
██║   ██║██║██████╔╝█████╗  ██║     ██║   ██║██║  ██║█████╗  <br>
╚██╗ ██╔╝██║██╔══██╗██╔══╝  ██║     ██║   ██║██║  ██║██╔══╝  <br>
 ╚████╔╝ ██║██████╔╝███████╗╚██████╗╚██████╔╝██████╔╝███████╗<br>
  ╚═══╝  ╚═╝╚═════╝ ╚══════╝ ╚═════╝ ╚═════╝ ╚═════╝ ╚══════╝
        </div>
        <div class="terminal-line"><span class="text-violet">IGNITING SYSTEM VIBE ACCELERATOR! CORE ROTATION SPEED MULTIPLIED BY 10x FOR 5 SECONDS.</span></div>
      `;
      // Trigger acceleration animation
      targetMeshRotationSpeed = 0.05;
      setTimeout(() => {
        targetMeshRotationSpeed = 0.005;
      }, 5000);
      break;

    case 'clear':
      terminalOutput.innerHTML = '';
      break;

    default:
      outputHTML = `<div class="terminal-line text-muted">zsh: command not found: ${cleanedCmd}. Type <span class="command-highlight">help</span> to view available system routines.</div>`;
      break;
  }

  if (outputHTML) {
    const resNode = document.createElement('div');
    resNode.innerHTML = outputHTML;
    terminalOutput.appendChild(resNode);
  }

  // Scroll to bottom
  const body = document.getElementById('terminal-body');
  body.scrollTop = body.scrollHeight;
}

// Input Submission
terminalInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const val = terminalInput.value;
    executeCommand(val);
    terminalInput.value = '';
  }
});

// Quick-Command Button Click handlers
quickCmdBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const cmd = btn.getAttribute('data-cmd');
    executeCommand(cmd);
  });
});


/* ==========================================================================
   SOCIAL AUTOMATION WEBHOOK PIPELINE (n8n & Postiz Sim)
   ========================================================================== */
const postTextarea = document.getElementById('post-content');
const platformChips = document.querySelectorAll('.platform-chip');
const triggerBtn = document.getElementById('trigger-pipeline-btn');
const flowStatusBadge = document.getElementById('flow-general-status');
const flowConsole = document.getElementById('flow-console-output');

// Step Nodes
const stepWebhook = document.getElementById('step-webhook');
const stepAgent = document.getElementById('step-agent');
const stepPostiz = document.getElementById('step-postiz');
const stepComplete = document.getElementById('step-complete');

// Platform Selection Toggles
platformChips.forEach(chip => {
  chip.addEventListener('click', () => {
    chip.classList.toggle('active');
  });
});

// Write to the execution logger
function logFlow(msg, type = 'system') {
  const prefix = type === 'system' ? '[SYSTEM]' : (type === 'n8n' ? '[n8n_FLOW]' : (type === 'agent' ? '[OPENCLAW]' : '[POSTIZ]'));
  const timestamp = new Date().toLocaleTimeString();
  
  const line = document.createElement('div');
  line.style.margin = '4px 0';
  
  if (type === 'success') {
    line.innerHTML = `<span style="color:var(--text-muted)">[${timestamp}]</span> <span style="color:var(--color-success)">${msg}</span>`;
  } else {
    const color = type === 'n8n' ? 'var(--color-cyan)' : (type === 'agent' ? 'var(--color-violet)' : 'var(--color-magenta)');
    line.innerHTML = `<span style="color:var(--text-muted)">[${timestamp}]</span> <span style="color:${color}">${prefix}</span> ${msg}`;
  }
  
  flowConsole.appendChild(line);
  flowConsole.scrollTop = flowConsole.scrollHeight;
}

// Start simulation sequence
function startPipelineSimulation() {
  const textContent = postTextarea.value.trim();
  const selectedPlatforms = Array.from(platformChips)
    .filter(c => c.classList.contains('active'))
    .map(c => c.getAttribute('data-platform'));

  if (!textContent) {
    alert("Please write some content first inside the composer!");
    return;
  }

  if (selectedPlatforms.length === 0) {
    alert("Please select at least one target channel!");
    return;
  }

  // 1. Reset visual indicators
  const steps = [stepWebhook, stepAgent, stepPostiz, stepComplete];
  steps.forEach(st => {
    st.classList.remove('active', 'complete');
    st.querySelector('.step-status').textContent = 'Pending';
  });
  
  flowConsole.innerHTML = '';
  
  // Disable Composer
  triggerBtn.disabled = true;
  triggerBtn.style.opacity = '0.5';
  triggerBtn.querySelector('span').textContent = 'EXECUTING PIPELINE...';
  
  flowStatusBadge.textContent = 'Active';
  flowStatusBadge.className = 'flow-status-badge active-status';
  
  logFlow('Initializing connection to n8n webhook listener...', 'n8n');

  // Trigger sequence timelines
  // Step 1: Webhook Payload Received
  setTimeout(() => {
    stepWebhook.classList.add('active');
    stepWebhook.querySelector('.step-status').textContent = 'Processing';
    logFlow(`Payload dispatched. Text size: ${textContent.length} chars. Targets: ${selectedPlatforms.join(', ')}`, 'n8n');
    logFlow(`Webhook triggered successfully. HTTP STATUS 200 (OK)`, 'n8n');
    
    setTimeout(() => {
      stepWebhook.classList.remove('active');
      stepWebhook.classList.add('complete');
      stepWebhook.querySelector('.step-status').textContent = 'Active';
      
      // Step 2: OpenClaw Agent parsing
      stepAgent.classList.add('active');
      stepAgent.querySelector('.step-status').textContent = 'Processing';
      logFlow(`Loading OpenClaw Agent templates... 205 SOUL files found.`, 'agent');
      logFlow(`Parsing post sentiment and compiling hashtags...`, 'agent');
      
      setTimeout(() => {
        // Agent adds hashtags if missing
        let processedText = textContent;
        if (!processedText.includes('#')) {
          processedText += " #VibeCode #AI_Orchestration";
          logFlow(`Appended missing tags: #VibeCode #AI_Orchestration`, 'agent');
        }
        logFlow(`Pre-flight content approval rating: 98.4% Optimal.`, 'agent');
        
        stepAgent.classList.remove('active');
        stepAgent.classList.add('complete');
        stepAgent.querySelector('.step-status').textContent = 'Success';
        
        // Step 3: Postiz Dispatch
        stepPostiz.classList.add('active');
        stepPostiz.querySelector('.step-status').textContent = 'Processing';
        logFlow(`Transmitting bundle to Postiz API client...`, 'postiz');
        
        selectedPlatforms.forEach(plat => {
          logFlow(`Queuing dispatch task for [${plat.toUpperCase()}] channel.`, 'postiz');
        });
        
        setTimeout(() => {
          logFlow(`Postiz scheduler database updated.`, 'postiz');
          
          stepPostiz.classList.remove('active');
          stepPostiz.classList.add('complete');
          stepPostiz.querySelector('.step-status').textContent = 'Success';
          
          // Step 4: Dispatch Complete
          stepComplete.classList.add('active');
          stepComplete.querySelector('.step-status').textContent = 'Running';
          logFlow(`Triggering target publication channels API callback...`, 'system');
          
          setTimeout(() => {
            stepComplete.classList.remove('active');
            stepComplete.classList.add('complete');
            stepComplete.querySelector('.step-status').textContent = 'Published';
            
            // Finish pipeline
            flowStatusBadge.textContent = 'Success';
            flowStatusBadge.className = 'flow-status-badge success-status';
            logFlow(`AUTOMATION WORKFLOW RUN COMPLETE. ALL SYSTEMS NOMINAL.`, 'success');
            
            // Reset Button
            triggerBtn.disabled = false;
            triggerBtn.style.opacity = '1';
            triggerBtn.querySelector('span').textContent = 'TRIGGER n8n WEBHOOK_';
          }, 1000);
          
        }, 1200);
        
      }, 1500);
      
    }, 1000);
    
  }, 800);
}

triggerBtn.addEventListener('click', startPipelineSimulation);
