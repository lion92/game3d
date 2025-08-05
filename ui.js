// UI management functions
let uiVisibility = {
    hud: true,
    aiPanel: true,
    cameraControls: true,
    battleInfo: true
};

// UI Toggle Functions
function toggleUI(elementId) {
    const element = document.getElementById(elementId);
    const button = event.target;

    if (element.classList.contains('ui-hidden')) {
        element.classList.remove('ui-hidden');
        button.classList.remove('hidden');
        uiVisibility[elementId] = true;
    } else {
        element.classList.add('ui-hidden');
        button.classList.add('hidden');
        uiVisibility[elementId] = false;
    }
}

function toggleAllUI() {
    const allHidden = Object.values(uiVisibility).every(v => !v);
    const buttons = document.querySelectorAll('.toggle-btn');

    if (allHidden) {
        // Show all
        Object.keys(uiVisibility).forEach(key => {
            uiVisibility[key] = true;
            const element = document.getElementById(key);
            if (element) {
                element.classList.remove('ui-hidden');
            }
        });
        buttons.forEach(btn => btn.classList.remove('hidden'));
    } else {
        // Hide all
        Object.keys(uiVisibility).forEach(key => {
            uiVisibility[key] = false;
            const element = document.getElementById(key);
            if (element) {
                element.classList.add('ui-hidden');
            }
        });
        buttons.forEach((btn, index) => {
            if (index < buttons.length - 1) {
                btn.classList.add('hidden');
            }
        });
    }
}

// Update HUD
function updateHUD() {
    const alive = ships.filter(s => s.alive);
    document.getElementById('aliveCount').textContent = alive.length;
    document.getElementById('totalShots').textContent = stats.totalShots;

    // Update timer
    const minutes = Math.floor(timer / 60);
    const seconds = timer % 60;
    document.getElementById('timer').textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

// Update AI display
function updateAIDisplay() {
    const aiStats = document.getElementById('aiStats');
    const topShips = [...ships].sort((a, b) => b.score - a.score).slice(0, 5);

    aiStats.innerHTML = topShips.map(ship => `
    <div class="ai-stat">
      <div style="color: #${ship.config.color.toString(16).padStart(6, '0')}; font-weight: bold;">
        ${ship.name} (Gen ${ship.generation})
      </div>
      <div>Score: ${Math.round(ship.score)} | Health: ${Math.round(ship.health)} | Shield: ${Math.round(ship.shield)}</div>
      <div>K/D: ${ship.kills}/${ship.alive ? 0 : 1} | Combo: ${ship.combo}x</div>
      <div class="ai-progress">
        <div class="ai-progress-bar" style="width: ${ship.health}%"></div>
      </div>
    </div>
  `).join('');
}

// Show winner screen
function showWinner(winner) {
    document.getElementById('winnerName').textContent = winner.name;
    document.getElementById('winnerName').style.color = `#${winner.config.color.toString(16).padStart(6, '0')}`;
    document.getElementById('winnerStats').innerHTML = `
    Generation: ${winner.generation}<br>
    Score: ${Math.round(winner.score)}<br>
    Eliminations: ${winner.kills}<br>
    Successful Hits: ${winner.hits}<br>
    Dodges: ${winner.dodges}<br>
    Accuracy: ${winner.shots > 0 ? Math.round(winner.hits / winner.shots * 100) : 0}%<br>
    Personality: ${winner.config.personality}<br>
    Weapon: ${winner.config.weapon}
  `;
    document.getElementById('winnerOverlay').style.display = 'flex';
}

// Hide winner screen
function hideWinner() {
    document.getElementById('winnerOverlay').style.display = 'none';
}

// Update battle number
function updateBattleNumber() {
    document.getElementById('battleNum').textContent = battleNumber;
}

// Show/hide loading screen
function showLoading() {
    document.getElementById('loading').style.display = 'block';
}

function hideLoading() {
    document.getElementById('loading').style.display = 'none';
}

// Show all UI elements
function showAllUIElements() {
    document.getElementById('hud').style.display = 'block';
    document.getElementById('aiPanel').style.display = 'block';
    document.getElementById('battleInfo').style.display = 'block';
    document.getElementById('cameraControls').style.display = 'block';
}

// Create kill notification
function createKillNotification(killer, victim) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, 512, 64);

    // Kill text
    ctx.fillStyle = '#' + killer.config.color.toString(16).padStart(6, '0');
    ctx.font = 'bold 24px Orbitron';
    ctx.fillText(killer.name, 10, 40);

    ctx.fillStyle = '#ffffff';
    ctx.fillText(' ELIMINATED ', 150, 40);

    ctx.fillStyle = '#' + victim.config.color.toString(16).padStart(6, '0');
    ctx.fillText(victim.name, 350, 40);

    const texture = new THREE.CanvasTexture(canvas);
    const notifGeometry = new THREE.PlaneGeometry(40, 5);
    const notifMaterial = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 1
    });
    const notifMesh = new THREE.Mesh(notifGeometry, notifMaterial);
    notifMesh.position.copy(killer.mesh.position);
    notifMesh.position.y += 20;
    notifMesh.lookAt(camera.position);
    scene.add(notifMesh);

    const animateNotif = () => {
        notifMesh.position.y += 0.2;
        notifMaterial.opacity *= 0.98;
        if (notifMaterial.opacity > 0.01) {
            requestAnimationFrame(animateNotif);
        } else {
            scene.remove(notifMesh);
        }
    };
    animateNotif();

    // Combo notification
    if (killer.combo > 1) {
        setTimeout(() => {
            createPowerupEffect(killer.mesh.position, killer.config.color,
                `${killer.combo}x COMBO!`);
        }, 500);
    }
}

// Keyboard shortcuts for UI toggle
document.addEventListener('keydown', (e) => {
    switch(e.key.toLowerCase()) {
        case 'h':
            toggleUI('hud');
            break;
        case 'i':
            toggleUI('aiPanel');
            break;
        case 'c':
            toggleUI('cameraControls');
            break;
        case 'b':
            toggleUI('battleInfo');
            break;
        case 'u':
            toggleAllUI();
            break;
    }
});