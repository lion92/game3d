// Powerup class
class Powerup {
    constructor(position, type) {
        this.type = type;
        this.collected = false;

        const geometry = new THREE.OctahedronGeometry(5);
        const material = new THREE.MeshPhongMaterial({
            color: this.getColorForType(),
            emissive: this.getColorForType(),
            emissiveIntensity: 0.5,
            transparent: true,
            opacity: 0.8
        });

        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.copy(position);
        scene.add(this.mesh);

        // Glow effect
        const glowGeometry = new THREE.SphereGeometry(8);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: this.getColorForType(),
            transparent: true,
            opacity: 0.3
        });
        this.glow = new THREE.Mesh(glowGeometry, glowMaterial);
        this.glow.position.copy(position);
        scene.add(this.glow);

        // If powerup spawns in water, float it
        if (this.mesh.position.y < CONFIG.MIN_FLIGHT_HEIGHT) {
            this.mesh.position.y = CONFIG.MIN_FLIGHT_HEIGHT;
        }
    }

    getColorForType() {
        switch(this.type) {
            case 'health': return 0x00ff00;
            case 'shield': return 0x00ffff;
            case 'damage': return 0xff0000;
            case 'speed': return 0xffff00;
            case 'ammo': return 0xff00ff;
            default: return 0xffffff;
        }
    }

    update() {
        // Rotate and bob
        this.mesh.rotation.x += 0.01;
        this.mesh.rotation.y += 0.02;
        this.mesh.position.y += Math.sin(Date.now() * 0.002) * 0.1;
        this.glow.position.copy(this.mesh.position);

        // Check collection
        for (let ship of ships) {
            if (ship.alive) {
                const distance = this.mesh.position.distanceTo(ship.mesh.position);
                if (distance < 15) {
                    this.applyEffect(ship);
                    this.collected = true;
                    return false;
                }
            }
        }

        return true;
    }

    applyEffect(ship) {
        switch(this.type) {
            case 'health':
                ship.health = Math.min(ship.health + 30, ship.maxHealth);
                createPowerupEffect(ship.mesh.position, 0x00ff00, 'HEALTH+');
                break;
            case 'shield':
                ship.shield = Math.min(ship.shield + 20, ship.maxShield);
                createPowerupEffect(ship.mesh.position, 0x00ffff, 'SHIELD+');
                break;
            case 'damage':
                ship.damageBoost = 1.5;
                setTimeout(() => ship.damageBoost = 1, 10000);
                createPowerupEffect(ship.mesh.position, 0xff0000, 'DAMAGE+');
                break;
            case 'speed':
                ship.speedBoost = 1.3;
                setTimeout(() => ship.speedBoost = 1, 8000);
                createPowerupEffect(ship.mesh.position, 0xffff00, 'SPEED+');
                break;
            case 'ammo':
                ship.ammo = ship.maxAmmo;
                createPowerupEffect(ship.mesh.position, 0xff00ff, 'AMMO+');
                break;
        }
    }

    destroy() {
        scene.remove(this.mesh);
        scene.remove(this.glow);
    }
}

// Function to spawn powerups
function spawnPowerup(position) {
    const types = ['health', 'shield', 'damage', 'speed', 'ammo'];
    const type = types[Math.floor(Math.random() * types.length)];

    // Adjust position to be above water
    const spawnPos = position.clone();
    if (spawnPos.y < CONFIG.MIN_FLIGHT_HEIGHT + 10) {
        spawnPos.y = CONFIG.MIN_FLIGHT_HEIGHT + 10;
    }

    const powerup = new Powerup(spawnPos, type);
    powerups.push(powerup);
}