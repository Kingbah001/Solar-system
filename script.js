// Interactive Solar System Simulation
// Uses HTML5 Canvas for smooth 2D animations

const canvas = document.getElementById("solarCanvas");
const ctx = canvas.getContext("2d");
const modal = document.getElementById("planetModal");
const planetName = document.getElementById("planetName");
const planetInfo = document.getElementById("planetInfo");
const planetDistance = document.getElementById("planetDistance");
const playPauseBtn = document.getElementById("playPause");
const speedSlider = document.getElementById("speedSlider");
const speedValue = document.getElementById("speedValue");
const resetZoomBtn = document.getElementById("resetZoom");

// Planet data (relative scales, speeds ~1/distance^1.5 for realism)
const planets = [
  {
    name: "Mercury",
    radius: 3,
    orbitR: 80,
    speed: 0.04,
    color: "#8c7853",
    distance: 0.39,
    desc: "Smallest planet, closest to Sun, extreme temperatures.",
  },
  {
    name: "Venus",
    radius: 5,
    orbitR: 110,
    speed: 0.025,
    color: "#ffc649",
    distance: 0.72,
    desc: "Hottest planet with thick CO2 atmosphere, runs backwards.",
  },
  {
    name: "Earth",
    radius: 6,
    orbitR: 150,
    speed: 0.016,
    color: "#6b93d6",
    distance: 1.0,
    desc: "Our home, only planet known with liquid water and life.",
  },
  {
    name: "Mars",
    radius: 4,
    orbitR: 190,
    speed: 0.012,
    color: "#cd5c5c",
    distance: 1.52,
    desc: "Red planet, thin atmosphere, largest volcano (Olympus Mons).",
  },
  {
    name: "Jupiter",
    radius: 18,
    orbitR: 260,
    speed: 0.006,
    color: "#d8ca9d",
    distance: 5.2,
    desc: "Largest planet, gas giant with Great Red Spot storm.",
  },
  {
    name: "Saturn",
    radius: 16,
    orbitR: 340,
    speed: 0.004,
    color: "#f9d39e",
    distance: 9.58,
    desc: "Gas giant with iconic rings made of ice/rock particles.",
  },
  {
    name: "Uranus",
    radius: 10,
    orbitR: 420,
    speed: 0.0025,
    color: "#4fd0e7",
    distance: 19.18,
    desc: "Ice giant, tilted 98°, rotates on its side.",
  },
  {
    name: "Neptune",
    radius: 10,
    orbitR: 500,
    speed: 0.002,
    color: "#4b70dd",
    distance: 30.07,
    desc: "Ice giant, windiest planet (up to 1500 mph winds).",
  },
];

// Earth\\'s Moon
const moon = {
  radius: 1.5,
  orbitR: 12,
  speed: 0.1,
  color: "#c0c0c0",
  parent: "Earth",
};

// Simulation state
let animationId;
let isPlaying = true;
let speedMultiplier = 1;
let zoom = 1;
let panX = 0,
  panY = 0;
let hoveredPlanet = null;
let selectedPlanet = null;
let planetAngles = planets.map(() => Math.random() * Math.PI * 2);
let trailCanvas; // For trails

// Sun properties
const sunRadius = 20;
const centerX = canvas.width / 2;
const centerY = canvas.height / 2;

// Init
function init() {
  resizeCanvas();
  createTrailCanvas();
  createStars();
  setupEvents();
  animate();
}

// Resize canvas
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

// Trail canvas for persistent trails
function createTrailCanvas() {
  trailCanvas = document.createElement("canvas");
  trailCanvas.width = canvas.width;
  trailCanvas.height = canvas.height;
  trailCtx = trailCanvas.getContext("2d");
}

// Stars background
function createStars() {
  const starsContainer = document.createElement("div");
  starsContainer.className = "stars";
  document.body.appendChild(starsContainer);

  for (let i = 0; i < 200; i++) {
    const star = document.createElement("div");
    star.className = "star";
    star.style.left = Math.random() * 100 + "%";
    star.style.top = Math.random() * 100 + "%";
    star.style.width = star.style.height = Math.random() * 2 + 0.5 + "px";
    star.style.animationDelay = Math.random() * 2 + "s";
    starsContainer.appendChild(star);
  }
}

// Event listeners
function setupEvents() {
  window.addEventListener("resize", resizeCanvas);

  canvas.addEventListener("click", handleClick);
  canvas.addEventListener("mousemove", handleMouseMove);
  canvas.addEventListener("wheel", handleZoom);

  playPauseBtn.addEventListener("click", togglePlayPause);
  speedSlider.addEventListener("input", updateSpeed);
  resetZoomBtn.addEventListener("click", resetView);

  document.addEventListener("keydown", (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      togglePlayPause();
    }
  });

  // Modal close
  document.querySelector(".close").addEventListener("click", closeModal);
  window.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
}

// Toggle play/pause
function togglePlayPause() {
  isPlaying = !isPlaying;
  playPauseBtn.textContent = isPlaying ? "Pause" : "Play";
  if (isPlaying) animate();
}

// Update speed
function updateSpeed() {
  speedMultiplier = parseFloat(speedSlider.value);
  speedValue.textContent = speedMultiplier + "x";
}

// Reset zoom/pan
function resetView() {
  zoom = 1;
  panX = 0;
  panY = 0;
}

// Mouse position relative to canvas
function getMousePos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) / zoom - panX,
    y: (e.clientY - rect.top) / zoom - panY,
  };
}

// Handle planet click
function handleClick(e) {
  const pos = getMousePos(e);
  const clickedPlanet = getPlanetAtPos(pos);
  if (clickedPlanet) {
    showPlanetInfo(clickedPlanet);
  }
}

// Handle hover
function handleMouseMove(e) {
  const pos = getMousePos(e);
  hoveredPlanet = getPlanetAtPos(pos);
}

// Zoom
function handleZoom(e) {
  e.preventDefault();
  const pos = getMousePos(e);
  const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
  zoom *= zoomFactor;
  zoom = Math.max(0.1, Math.min(zoom, 3));

  // Zoom towards mouse
  panX = pos.x - canvas.width / 2 / zoom;
  panY = pos.y - canvas.height / 2 / zoom;
}

// Get planet at position
function getPlanetAtPos(pos) {
  for (let i = 0; i < planets.length; i++) {
    const planet = planets[i];
    const angle = planetAngles[i];
    const px = centerX + Math.cos(angle) * planet.orbitR * zoom + panX;
    const py = centerY + Math.sin(angle) * planet.orbitR * zoom + panY;
    const dx = pos.x - px;
    const dy = pos.y - py;
    if (Math.sqrt(dx * dx + dy * dy) < planet.radius * zoom) {
      return planet;
    }
  }
  return null;
}

// Show planet modal
function showPlanetInfo(planet) {
  selectedPlanet = planet;
  planetName.textContent = planet.name;
  planetInfo.textContent = planet.desc;
  planetDistance.textContent = `Distance from Sun: ${planet.distance} AU`;
  modal.style.display = "block";
}

function closeModal() {
  modal.style.display = "none";
}

// Draw function
function draw() {
  // Fade trails
  ctx.fillStyle = "rgba(3, 15, 32, 0.1)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(
    canvas.width / 2 + panX * zoom,
    canvas.height / 2 + panY * zoom,
  );
  ctx.scale(zoom, zoom);

  // Sun
  const sunGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, sunRadius);
  sunGradient.addColorStop(0, "#fff4a3");
  sunGradient.addColorStop(0.5, "#ff8c00");
  sunGradient.addColorStop(1, "#ff4500");
  ctx.beginPath();
  ctx.arc(0, 0, sunRadius, 0, Math.PI * 2);
  ctx.fillStyle = sunGradient;
  ctx.fill();
  ctx.shadowColor = "#ffed4a";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  // Orbit lines
  ctx.strokeStyle = "rgba(255,255,255,0.1)";
  ctx.lineWidth = 1;
  planets.forEach((p) => {
    ctx.beginPath();
    ctx.arc(0, 0, p.orbitR, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Planets
  planets.forEach((planet, i) => {
    const angle = planetAngles[i];
    const x = Math.cos(angle) * planet.orbitR;
    const y = Math.sin(angle) * planet.orbitR;

    ctx.save();
    ctx.translate(x, y);

    // Planet glow
    const glowGradient = ctx.createRadialGradient(
      0,
      0,
      0,
      0,
      0,
      planet.radius * 1.5,
    );
    glowGradient.addColorStop(0, planet.color);
    glowGradient.addColorStop(1, "transparent");
    ctx.beginPath();
    ctx.arc(0, 0, planet.radius * 1.5, 0, Math.PI * 2);
    ctx.fillStyle = glowGradient;
    ctx.fill();

    // Planet body
    ctx.beginPath();
    ctx.arc(0, 0, planet.radius, 0, Math.PI * 2);
    ctx.fillStyle = planet.color;
    ctx.fill();
    ctx.shadowColor = planet.color;
    ctx.shadowBlur = 10;

    ctx.restore();
  });

  // Moon (follows Earth)
  const earthIndex = 2; // Earth
  const earthAngle = planetAngles[earthIndex];
  const earthX = Math.cos(earthAngle) * planets[earthIndex].orbitR;
  const earthY = Math.sin(earthAngle) * planets[earthIndex].orbitR;
  const moonAngle = Date.now() * 0.0001; // Fast moon orbit
  const moonX = earthX + Math.cos(moonAngle) * moon.orbitR;
  const moonY = earthY + Math.sin(moonAngle) * moon.orbitR;

  ctx.save();
  ctx.translate(moonX, moonY);
  ctx.beginPath();
  ctx.arc(0, 0, moon.radius, 0, Math.PI * 2);
  ctx.fillStyle = moon.color;
  ctx.fill();
  ctx.shadowColor = moon.color;
  ctx.shadowBlur = 5;
  ctx.restore();

  ctx.restore();
}

// Animation loop
function animate() {
  draw();

  if (isPlaying) {
    // Update angles
    planetAngles = planetAngles.map(
      (angle, i) => angle + planets[i].speed * speedMultiplier,
    );

    animationId = requestAnimationFrame(animate);
  }
}

// Start
init();
