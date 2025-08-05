// Weapon classes

// Base Laser class
class Laser {
    constructor(position, direction, color, owner, damage = CONFIG.DAMAGE) {
        this.owner = owner;
        this.damage = damage;
        this.velocity = direction.multiplyScalar(CONFIG.LASER_SPEED);

        const geometry = new THREE.CylinderGeometry(0.2, 0.2, 10);
        const material = new THREE.MeshBasicMaterial({
            color: color,
            emissive: color,
            transparent: true,
            opacity: 0.8
        });
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.copy(position);

        const quaternion = new THREE.Quaternion();
        quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
        this.mesh.quaternion.copy(quaternion);

        scene.add(this.mesh);

        const glowGeometry = new THREE.SphereGeometry(1);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.6
        });
        this.glow = new THREE.Mesh(glowGeometry, glowMaterial);
        this.glow.position.copy(position);
        scene.add(this.glow);
    }

    update() {
        this.mesh.position.add(this.velocity);
        this.glow.position.copy(this.mesh.position);

        // Check if hit water
        if (this.mesh.position.y <= CONFIG.SEA_LEVEL) {
            createWaterImpact(this.mesh.position);
            this.destroy();
            return false;
        }

        if (this.mesh.position.length() > CONFIG.ARENA_SIZE * 1.5) {
            this.destroy();
            return false;
        }

        for (let ship of ships) {
            if (ship !== this.owner && ship.alive) {
                const distance = this.mesh.position.distanceTo(ship.mesh.position);
                if (distance < 10) {
                    ship.takeDamage(this.damage);
                    ship.lastAttacker = this.owner;
                    this.owner.hits++;
                    stats.totalHits++;
                    createImpact(this.mesh.position, this.owner.config.color);
                    this.destroy();
                    return false;
                }
            }
        }

        return true;
    }

    destroy() {
        scene.remove(this.mesh);
        scene.remove(this.glow);
    }
}

// Plasma Shot
class PlasmaShot extends Laser {
    constructor(position, direction, color, owner, damage, size) {
        super(position, direction, color, owner, damage);

        // Override with plasma visuals
        scene.remove(this.mesh);
        scene.remove(this.glow);

        const geometry = new THREE.SphereGeometry(size, 16, 16);
        const material = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.9
        });
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.copy(position);
        scene.add(this.mesh);

        // Plasma core
        const coreGeometry = new THREE.SphereGeometry(size * 0.5, 8, 8);
        const coreMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 1
        });
        this.core = new THREE.Mesh(coreGeometry, coreMaterial);
        this.core.position.copy(position);
        scene.add(this.core);

        this.size = size;
    }

    update() {
        this.mesh.position.add(this.velocity);
        this.core.position.copy(this.mesh.position);

        // Plasma pulsing
        const pulse = 1 + Math.sin(Date.now() * 0.02) * 0.2;
        this.mesh.scale.setScalar(pulse);
        this.core.scale.setScalar(pulse * 0.5);

        // Check water impact
        if (this.mesh.position.y <= CONFIG.SEA_LEVEL) {
            createWaterImpact(this.mesh.position);
            createPlasmaExplosion(this.mesh.position, this.owner.config.color, this.size);
            this.destroy();
            return false;
        }

        if (this.mesh.position.length() > CONFIG.ARENA_SIZE * 1.5) {
            this.destroy();
            return false;
        }

        for (let ship of ships) {
            if (ship !== this.owner && ship.alive) {
                const distance = this.mesh.position.distanceTo(ship.mesh.position);
                if (distance < 10 + this.size) {
                    ship.takeDamage(this.damage);
                    ship.lastAttacker = this.owner;
                    this.owner.hits++;
                    stats.totalHits++;
                    createPlasmaExplosion(this.mesh.position, this.owner.config.color, this.size);
                    this.destroy();
                    return false;
                }
            }
        }

        return true;
    }

    destroy() {
        super.destroy();
        scene.remove(this.core);
    }
}

// Railgun Shot
class RailgunShot extends Laser {
    constructor(position, direction, color, owner, damage) {
        super(position, direction, color, owner, damage);

        // Override with railgun trail
        this.trail = [];
        this.velocity = direction.multiplyScalar(CONFIG.LASER_SPEED * 3);

        // Create piercing effect
        this.pierced = [];
    }

    update() {
        const prevPos = this.mesh.position.clone();
        this.mesh.position.add(this.velocity);
        this.glow.position.copy(this.mesh.position);

        // Create trail
        const trailGeometry = new THREE.CylinderGeometry(0.5, 0.5, prevPos.distanceTo(this.mesh.position));
        const trailMaterial = new THREE.MeshBasicMaterial({
            color: this.owner.config.color,
            transparent: true,
            opacity: 0.8
        });
        const trail = new THREE.Mesh(trailGeometry, trailMaterial);
        trail.position.copy(prevPos.add(this.mesh.position).multiplyScalar(0.5));
        trail.lookAt(this.mesh.position);
        trail.rotateX(Math.PI / 2);
        scene.add(trail);
        this.trail.push(trail);

        // Fade trail
        this.trail.forEach((segment, index) => {
            segment.material.opacity *= 0.9;
            if (segment.material.opacity < 0.01) {
                scene.remove(segment);
                this.trail.splice(index, 1);
            }
        });

        // Check water impact
        if (this.mesh.position.y <= CONFIG.SEA_LEVEL) {
            createWaterImpact(this.mesh.position);
            this.destroy();
            return false;
        }

        if (this.mesh.position.length() > CONFIG.ARENA_SIZE * 2) {
            this.destroy();
            return false;
        }

        // Railgun pierces through enemies
        for (let ship of ships) {
            if (ship !== this.owner && ship.alive && !this.pierced.includes(ship)) {
                const distance = this.mesh.position.distanceTo(ship.mesh.position);
                if (distance < 12) {
                    ship.takeDamage(this.damage);
                    ship.lastAttacker = this.owner;
                    this.owner.hits++;
                    stats.totalHits++;
                    this.pierced.push(ship);
                    createRailgunImpact(ship.mesh.position, this.owner.config.color);
                }
            }
        }

        return true;
    }

    destroy() {
        super.destroy();
        this.trail.forEach(segment => scene.remove(segment));
    }
}

// Quantum Shot
class QuantumShot extends Laser {
    constructor(position, direction, color, owner) {
        super(position, direction, color, owner, CONFIG.DAMAGE);
        this.startPosition = position.clone();

        // Quantum visual effect
        this.mesh.material.color = new THREE.Color(0x00ffff);
        this.quantumPhase = 0;
    }

    update() {
        this.mesh.position.add(this.velocity);
        this.glow.position.copy(this.mesh.position);

        // Quantum phasing effect
        this.quantumPhase += 0.1;
        this.mesh.material.opacity = 0.5 + Math.sin(this.quantumPhase) * 0.5;

        // Damage increases with distance
        const distance = this.startPosition.distanceTo(this.mesh.position);
        this.damage = CONFIG.DAMAGE * (1 + distance / 200);

        // Check water impact
        if (this.mesh.position.y <= CONFIG.SEA_LEVEL) {
            createWaterImpact(this.mesh.position);
            createQuantumImpact(this.mesh.position, this.owner.config.color, this.damage);
            this.destroy();
            return false;
        }

        if (this.mesh.position.length() > CONFIG.ARENA_SIZE * 1.5) {
            this.destroy();
            return false;
        }

        for (let ship of ships) {
            if (ship !== this.owner && ship.alive) {
                const shipDistance = this.mesh.position.distanceTo(ship.mesh.position);
                if (shipDistance < 10) {
                    ship.takeDamage(this.damage);
                    ship.lastAttacker = this.owner;
                    this.owner.hits++;
                    stats.totalHits++;
                    createQuantumImpact(this.mesh.position, this.owner.config.color, this.damage);
                    this.destroy();
                    return false;
                }
            }
        }

        return true;
    }
}

// Missile class
class Missile {
    constructor(position, target, color, owner) {
        this.owner = owner;
        this.target = target;
        this.damage = CONFIG.MISSILE_DAMAGE;
        this.speed = CONFIG.MISSILE_SPEED;
        this.turnSpeed = 0.05;
        this.fuel = 300; // frames

        // Create missile model
        const group = new THREE.Group();

        const bodyGeometry = new THREE.CylinderGeometry(0.5, 0.8, 5);
        const bodyMaterial = new THREE.MeshPhongMaterial({
            color: 0x666666,
            emissive: color,
            emissiveIntensity: 0.3
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.rotation.x = Math.PI / 2;
        group.add(body);

        // Missile fins
        const finGeometry = new THREE.BoxGeometry(3, 0.1, 1);
        const finMaterial = new THREE.MeshPhongMaterial({ color: 0x444444 });
        for (let i = 0; i < 4; i++) {
            const fin = new THREE.Mesh(finGeometry, finMaterial);
            fin.position.z = -2;
            fin.rotation.z = (i * Math.PI) / 2;
            group.add(fin);
        }

        // Exhaust
        const exhaustGeometry = new THREE.ConeGeometry(0.6, 2, 8);
        const exhaustMaterial = new THREE.MeshBasicMaterial({
            color: 0xff6600,
            transparent: true,
            opacity: 0.8
        });
        this.exhaust = new THREE.Mesh(exhaustGeometry, exhaustMaterial);
        this.exhaust.position.z = -3;
        this.exhaust.rotation.x = -Math.PI / 2;
        group.add(this.exhaust);

        this.mesh = group;
        this.mesh.position.copy(position);
        scene.add(this.mesh);

        this.velocity = new THREE.Vector3(0, 0, 1);
        this.trail = [];
    }

    update() {
        this.fuel--;

        if (this.fuel <= 0 || !this.target || !this.target.alive) {
            this.explode();
            return false;
        }

        // Homing behavior
        const toTarget = new THREE.Vector3();
        toTarget.subVectors(this.target.mesh.position, this.mesh.position);
        const distance = toTarget.length();
        toTarget.normalize();

        // Smooth turning
        const currentDir = this.mesh.getWorldDirection(new THREE.Vector3());
        currentDir.lerp(toTarget, this.turnSpeed);
        currentDir.normalize();

        // Update velocity
        this.velocity = currentDir.multiplyScalar(this.speed);
        this.mesh.position.add(this.velocity);

        // Look at direction
        this.mesh.lookAt(this.mesh.position.clone().add(this.velocity));

        // Exhaust effect
        this.exhaust.scale.setScalar(1 + Math.random() * 0.3);

        // Smoke trail
        if (Math.random() < 0.8) {
            createMissileTrail(this.mesh.position, this.owner.config.color);
        }

        // Check water impact
        if (this.mesh.position.y <= CONFIG.SEA_LEVEL) {
            createWaterExplosion(this.mesh.position, this.owner.config.color);
            this.explode();
            return false;
        }

        // Check collision
        if (distance < 15) {
            this.explode();
            this.target.takeDamage(this.damage);
            this.target.lastAttacker = this.owner;
            this.owner.hits++;
            stats.totalHits++;
            return false;
        }

        // Check boundaries
        if (this.mesh.position.length() > CONFIG.ARENA_SIZE * 1.5) {
            this.explode();
            return false;
        }

        return true;
    }

    explode() {
        createMissileExplosion(this.mesh.position, this.owner.config.color);
        this.destroy();
    }

    destroy() {
        scene.remove(this.mesh);
    }
}