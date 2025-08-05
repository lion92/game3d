// Game logic and state management

// Global game state
let scene, camera, renderer;
let ships = [];
let lasers = [];
let missiles = [];
let powerups = [];
let particles = [];
let explosions = [];
let battleNumber = 0;
let timer = CONFIG.BATTLE_TIME;
let gameState = 'loading';
let stats = { totalShots: 0, totalHits: 0, totalDodges: 0 };
let cameraMode = 'orbital';
let followTarget = null;
let cameraAngle = 0;
let mouseX = 0, mouseY = 0;
let isMouseDown = false;
let combatEffects = [];

// Initialize Three.js
function init() {
    // Create scene
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(ENVIRONMENT_CONFIG.FOG_COLOR, ENVIRONMENT_CONFIG.FOG_NEAR, ENVIRONMENT_CONFIG.FOG_FAR);

    // Create camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 5000);
    camera.position.set(0, 200, 400);
    camera.lookAt(0, 0, 0);

    // Create renderer
    renderer = new THREE.WebGLRenderer({
        canvas: document.getElementById('canvas'),
        antialias: true,
        alpha: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    // Create environment
    createSkySeaEnvironment();

    // Hide loading screen
    hideLoading();
    showAllUIElements();

    // Setup controls
    setupMouseControls();

    // Start first battle
    startBattle();

    // Start animation loop
    animate();
}

// Camera mode functions
function setCameraMode(mode) {
    cameraMode = mode;

    document.querySelectorAll('.camera-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    if (mode === 'follow') {
        const aliveShips = ships.filter(s => s.alive);
        if (aliveShips.length > 0) {
            followTarget = aliveShips[0];
        }
    }
}

function setupMouseControls() {
    document.addEventListener('mousedown', (e) => {
        if (cameraMode === 'free') {
            isMouseDown = true;
        }
    });

    document.addEventListener('mouseup', () => {
        isMouseDown = false;
    });

    document.addEventListener('mousemove', (e) => {
        if (cameraMode === 'free' && isMouseDown) {
            mouseX = (e.clientX / window.innerWidth) * 2 - 1;
            mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
        }
    });

    document.addEventListener('wheel', (e) => {
        if (cameraMode === 'free') {
            const zoomSpeed = 20;
            const direction = new THREE.Vector3();
            camera.getWorldDirection(direction);
            camera.position.add(direction.multiplyScalar(e.deltaY > 0 ? -zoomSpeed : zoomSpeed));
        }
    });
}

function updateCamera() {
    const time = Date.now() * 0.0001;

    switch(cameraMode) {
        case 'orbital':
            camera.position.x = Math.cos(time) * 400;
            camera.position.z = Math.sin(time) * 400;
            camera.position.y = 200 + Math.sin(time * 2) * 50;
            camera.lookAt(0, 50, 0);
            break;

        case 'free':
            if (isMouseDown) {
                cameraAngle += mouseX * 0.05;
                camera.position.y += mouseY * 10;
                camera.position.y = Math.max(10, Math.min(500, camera.position.y));
            }
            break;

        case 'follow':
            if (followTarget && followTarget.alive) {
                const offset = new THREE.Vector3(50, 30, 50);
                camera.position.copy(followTarget.mesh.position).add(offset);
                camera.lookAt(followTarget.mesh.position);
            } else {
                const aliveShips = ships.filter(s => s.alive);
                if (aliveShips.length > 0) {
                    followTarget = aliveShips[Math.floor(Math.random() * aliveShips.length)];
                }
            }
            break;

        case 'cinematic':
            const intensity = Math.sin(time * 3) * 0.5 + 0.5;
            const radius = 300 + intensity * 200;
            camera.position.x = Math.cos(time * 0.7) * radius;
            camera.position.z = Math.sin(time * 0.7) * radius;
            camera.position.y = 150 + Math.sin(time * 1.5) * 100;

            const aliveShips = ships.filter(s => s.alive);
            if (aliveShips.length > 0) {
                const randomShip = aliveShips[Math.floor(time * 10) % aliveShips.length];
                camera.lookAt(randomShip.mesh.position);
            } else {
                camera.lookAt(0, 50, 0);
            }
            break;

        case 'topdown':
            camera.position.x = Math.sin(time * 0.2) * 100;
            camera.position.y = 600;
            camera.position.z = Math.cos(time * 0.2) * 100;
            camera.lookAt(0, 0, 0);
            break;
    }
}

// Game loop
function startBattle() {
    battleNumber++;
    timer = CONFIG.BATTLE_TIME;
    ships = [];
    lasers = [];
    missiles = [];
    powerups = [];
    gameState = 'battle';

    // Create ships
    for (let i = 0; i < CONFIG.SHIPS; i++) {
        const ship = new Ship(SHIP_CONFIGS[i % SHIP_CONFIGS.length], i);

        // Evolve AI from previous generation
        if (battleNumber > 1) {
            ship.brain.mutate(CONFIG.AI_LEARNING_RATE);
            ship.generation = battleNumber;
        }

        ships.push(ship);
    }

    updateBattleNumber();
    gameLoop();
}

function gameLoop() {
    if (gameState !== 'battle') return;

    timer--;
    updateHUD();

    // Spawn powerups occasionally
    if (Math.random() < CONFIG.POWERUP_SPAWN_RATE && powerups.length < 3) {
        const position = new THREE.Vector3(
            (Math.random() - 0.5) * CONFIG.ARENA_SIZE * 1.5,
            CONFIG.MIN_FLIGHT_HEIGHT + Math.random() * 100,
            (Math.random() - 0.5) * CONFIG.ARENA_SIZE * 1.5
        );
        spawnPowerup(position);
    }

    const alive = ships.filter(s => s.alive);
    if (alive.length <= 1 || timer <= 0) {
        endBattle();
        return;
    }

    setTimeout(gameLoop, 1000);
}

function endBattle() {
    gameState = 'ended';

    const alive = ships.filter(s => s.alive);
    const winner = alive.length > 0 ? alive[0] : ships.reduce((a, b) => a.score > b.score ? a : b);

    showWinner(winner);

    // Auto restart
    let countdown = 5;
    const countInterval = setInterval(() => {
        countdown--;
        document.getElementById('countdown').textContent = countdown;
        if (countdown <= 0) {
            clearInterval(countInterval);
            hideWinner();

            // Clean up scene
            cleanupBattle();

            // Reset stats
            stats.totalShots = 0;
            stats.totalHits = 0;
            stats.totalDodges = 0;

            startBattle();
        }
    }, 1000);
}

function cleanupBattle() {
    // Remove ships
    ships.forEach(ship => {
        if (ship.mesh.parent) scene.remove(ship.mesh);
    });

    // Remove projectiles
    lasers.forEach(laser => {
        scene.remove(laser.mesh);
        if (laser.glow) scene.remove(laser.glow);
        if (laser.core) scene.remove(laser.core);
        if (laser.trail) {
            laser.trail.forEach(segment => scene.remove(segment));
        }
    });

    missiles.forEach(missile => {
        scene.remove(missile.mesh);
    });

    // Remove powerups
    powerups.forEach(powerup => {
        scene.remove(powerup.mesh);
        scene.remove(powerup.glow);
    });

    // Clear arrays
    ships = [];
    lasers = [];
    missiles = [];
    powerups = [];
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);

    // Update camera
    updateCamera();

    // Update game objects
    if (gameState === 'battle') {
        // Update ships
        ships.forEach(ship => ship.update());

        // Update projectiles
        lasers = lasers.filter(laser => laser.update());
        missiles = missiles.filter(missile => missile.update());

        // Update powerups
        powerups = powerups.filter(powerup => {
            if (powerup.collected) {
                powerup.destroy();
                return false;
            }
            return powerup.update();
        });

        // Update UI
        updateAIDisplay();
    }

    // Render scene
    renderer.render(scene, camera);
}

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});