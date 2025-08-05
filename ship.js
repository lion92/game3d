// Ship class with advanced AI - now as fighter jets
class Ship {
    constructor(config, index) {
        this.config = config;
        this.name = config.name;
        this.health = CONFIG.SHIP_HP;
        this.maxHealth = CONFIG.SHIP_HP;
        this.shield = CONFIG.SHIELD_HP;
        this.maxShield = CONFIG.SHIELD_HP;
        this.alive = true;
        this.shots = 0;
        this.hits = 0;
        this.dodges = 0;
        this.kills = 0;
        this.lastShot = 0;
        this.lastDodge = 0;
        this.lastSpecial = 0;
        this.lastAttacker = null;
        this.brain = new NeuralNetwork(CONFIG.NEURAL_LAYERS);
        this.memory = [];
        this.score = 0;
        this.generation = 1;
        this.combo = 0;
        this.isBoosting = false;
        this.isEvading = false;
        this.isEMPed = false;
        this.hitByWave = false;
        this.hasTargetLock = false;
        this.powerupEffects = [];
        this.damageBoost = 1;
        this.speedBoost = 1;
        this.ammo = 100;
        this.maxAmmo = 100;
        this.burstCount = 0;
        this.weaponCharge = 0;
        this.isBerserk = false;

        this.createModel();

        const angle = (Math.PI * 2 * index) / CONFIG.SHIPS;
        this.mesh.position.x = Math.cos(angle) * CONFIG.ARENA_SIZE * 0.7;
        this.mesh.position.z = Math.sin(angle) * CONFIG.ARENA_SIZE * 0.7;
        this.mesh.position.y = 100 + Math.random() * 100;

        this.velocity = new THREE.Vector3();
        this.target = null;
        this.dodgeDirection = new THREE.Vector3();

        this.setupPersonality();
        this.setupWeaponSystem();
    }

    createModel() {
        const group = new THREE.Group();

        // Fighter jet body (fuselage)
        const fuselageGeometry = new THREE.CylinderGeometry(1, 3, 20, 8);
        const fuselageMaterial = new THREE.MeshPhongMaterial({
            color: this.config.color,
            emissive: this.config.emissive,
            emissiveIntensity: 0.5,
            specular: 0xffffff,
            shininess: 100
        });
        const fuselage = new THREE.Mesh(fuselageGeometry, fuselageMaterial);
        fuselage.rotation.z = Math.PI / 2;
        group.add(fuselage);

        // Cockpit
        const cockpitGeometry = new THREE.SphereGeometry(2, 8, 6, 0, Math.PI);
        const cockpitMaterial = new THREE.MeshPhongMaterial({
            color: 0x333333,
            emissive: 0x111111,
            transparent: true,
            opacity: 0.8
        });
        const cockpit = new THREE.Mesh(cockpitGeometry, cockpitMaterial);
        cockpit.position.x = 7;
        cockpit.rotation.z = -Math.PI / 2;
        group.add(cockpit);

        // Main wings
        const wingGeometry = new THREE.BoxGeometry(30, 0.5, 8);
        const wingMaterial = new THREE.MeshPhongMaterial({
            color: this.config.color,
            emissive: this.config.emissive,
            emissiveIntensity: 0.3
        });
        this.wings = new THREE.Mesh(wingGeometry, wingMaterial);
        this.wings.position.x = -2;
        group.add(this.wings);

        // Tail fin
        const tailGeometry = new THREE.BoxGeometry(0.5, 8, 5);
        const tailMaterial = new THREE.MeshPhongMaterial({
            color: this.config.color,
            emissive: this.config.emissive,
            emissiveIntensity: 0.3
        });
        const tail = new THREE.Mesh(tailGeometry, tailMaterial);
        tail.position.x = -8;
        tail.position.y = 3;
        group.add(tail);

        // Engines
        for (let i = -1; i <= 1; i += 2) {
            const engineGeometry = new THREE.CylinderGeometry(1.5, 1, 8, 8);
            const engineMaterial = new THREE.MeshPhongMaterial({
                color: 0x444444,
                emissive: this.config.emissive,
                emissiveIntensity: 0.3
            });
            const engine = new THREE.Mesh(engineGeometry, engineMaterial);
            engine.position.x = -6;
            engine.position.y = i * 3;
            engine.rotation.z = Math.PI / 2;
            group.add(engine);

            // Afterburner
            const afterburnerGeometry = new THREE.ConeGeometry(1.2, 6, 8);
            const afterburnerMaterial = new THREE.MeshBasicMaterial({
                color: 0xffaa00,
                transparent: true,
                opacity: 0
            });
            const afterburner = new THREE.Mesh(afterburnerGeometry, afterburnerMaterial);
            afterburner.position.x = -10;
            afterburner.position.y = i * 3;
            afterburner.rotation.z = -Math.PI / 2;
            group.add(afterburner);

            if (i === -1) {
                this.afterburner1 = afterburner;
            } else {
                this.afterburner2 = afterburner;
            }
        }

        // Shield
        const shieldGeometry = new THREE.SphereGeometry(12, 32, 32);
        const shieldMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0,
            wireframe: true
        });
        this.shieldMesh = new THREE.Mesh(shieldGeometry, shieldMaterial);
        group.add(this.shieldMesh);

        // Inner shield layer
        const innerShieldGeometry = new THREE.SphereGeometry(10, 16, 16);
        const innerShieldMaterial = new THREE.MeshBasicMaterial({
            color: 0x0088ff,
            transparent: true,
            opacity: 0
        });
        this.innerShield = new THREE.Mesh(innerShieldGeometry, innerShieldMaterial);
        group.add(this.innerShield);

        // Weapon hardpoints
        this.weaponHardpoints = [];
        for (let i = 0; i < 2; i++) {
            const hardpoint = new THREE.Object3D();
            hardpoint.position.x = 2;
            hardpoint.position.y = i === 0 ? -8 : 8;
            group.add(hardpoint);
            this.weaponHardpoints.push(hardpoint);
        }

        this.mesh = group;
        scene.add(this.mesh);
    }

    setupPersonality() {
        switch(this.config.personality) {
            case 'aggressive':
                this.aggressiveness = 0.9;
                this.caution = 0.3;
                this.accuracy = 0.7;
                this.dodgeSkill = 0.5;
                break;
            case 'defensive':
                this.aggressiveness = 0.3;
                this.caution = 0.9;
                this.accuracy = 0.6;
                this.dodgeSkill = 0.8;
                break;
            case 'sniper':
                this.aggressiveness = 0.5;
                this.caution = 0.6;
                this.accuracy = 0.95;
                this.dodgeSkill = 0.4;
                break;
            case 'flanker':
                this.aggressiveness = 0.7;
                this.caution = 0.5;
                this.accuracy = 0.6;
                this.dodgeSkill = 0.9;
                break;
            case 'hunter':
                this.aggressiveness = 0.85;
                this.caution = 0.4;
                this.accuracy = 0.75;
                this.dodgeSkill = 0.6;
                break;
            default:
                this.aggressiveness = 0.6;
                this.caution = 0.6;
                this.accuracy = 0.7;
                this.dodgeSkill = 0.6;
        }
    }

    setupWeaponSystem() {
        this.weaponType = this.config.weapon;
        this.ammo = 100;
        this.maxAmmo = 100;
        this.burstCount = 0;
        this.weaponCharge = 0;
    }

    update() {
        if (!this.alive) return;

        // Regenerate shield slowly
        if (this.shield < this.maxShield) {
            this.shield += 0.05;
            this.shield = Math.min(this.shield, this.maxShield);
        }

        // Update shield visuals
        this.updateShieldVisuals();

        // Get sensor data for neural network
        const inputs = this.getSensorData();

        // Neural network decision
        const outputs = this.brain.predict(inputs);

        // Interpret outputs
        const moveX = (outputs[0] - 0.5) * 2;
        const moveY = (outputs[1] - 0.5) * 2;
        const moveZ = (outputs[2] - 0.5) * 2;
        const shouldShoot = outputs[3] > 0.6;
        const shouldDodge = outputs[4] > 0.7;
        const shouldBoost = outputs[5] > 0.8;
        const shouldSpecial = outputs[6] > 0.75;
        const targetIndex = Math.floor(outputs[7] * ships.length);

        // Combat maneuvers
        if (shouldDodge && Date.now() - this.lastDodge > CONFIG.DODGE_COOLDOWN) {
            this.performDodgeRoll();
        }

        if (shouldBoost) {
            this.activateBoost();
        } else {
            this.deactivateBoost();
        }

        // Enhanced movement
        const speedMultiplier = this.isBoosting ? 1.5 : 1;
        const dodgeMultiplier = this.isEvading ? 2 : 1;

        this.velocity.x += moveX * 1.5 * speedMultiplier * this.speedBoost;
        this.velocity.y += moveY * 1.0 * speedMultiplier * this.speedBoost;
        this.velocity.z += moveZ * 1.5 * speedMultiplier * this.speedBoost;

        // Add dodge movement
        if (this.isEvading) {
            this.velocity.add(this.dodgeDirection.clone().multiplyScalar(dodgeMultiplier));
        }

        // Apply velocity with different max speeds
        const maxSpeed = this.isBoosting ? CONFIG.BOOST_SPEED : CONFIG.SHIP_SPEED;
        if (this.velocity.length() > maxSpeed) {
            this.velocity.normalize().multiplyScalar(maxSpeed);
        }

        // Apply movement
        this.mesh.position.add(this.velocity);
        this.velocity.multiplyScalar(0.94);

        // Boundary check with elastic collision
        const boundary = CONFIG.ARENA_SIZE;
        ['x', 'z'].forEach(axis => {
            if (Math.abs(this.mesh.position[axis]) > boundary) {
                this.mesh.position[axis] = Math.sign(this.mesh.position[axis]) * boundary;
                this.velocity[axis] *= -0.8;
                this.takeDamage(5); // Boundary damage
                createSparks(this.mesh.position, this.config.color);
            }
        });

        // Keep jets above water and below ceiling
        const minHeight = CONFIG.MIN_FLIGHT_HEIGHT;
        const maxHeight = CONFIG.MAX_FLIGHT_HEIGHT;
        if (this.mesh.position.y < minHeight) {
            this.mesh.position.y = minHeight;
            this.velocity.y = Math.abs(this.velocity.y) * 0.8;
            // Water splash effect
            createWaterSplash(new THREE.Vector3(this.mesh.position.x, 0, this.mesh.position.z));
        }
        if (this.mesh.position.y > maxHeight) {
            this.mesh.position.y = maxHeight;
            this.velocity.y = -Math.abs(this.velocity.y) * 0.8;
        }

        // Advanced targeting
        const potentialTargets = ships.filter(s => s !== this && s.alive);
        if (potentialTargets.length > 0) {
            // Choose target based on multiple factors
            const targetScores = potentialTargets.map(target => {
                const distance = this.mesh.position.distanceTo(target.mesh.position);
                const healthFactor = (100 - target.health) / 100;
                const threatFactor = target.aggressiveness;
                const angleFactor = this.getAngleToTarget(target);

                return {
                    ship: target,
                    score: (1000 - distance) + healthFactor * 200 + threatFactor * 100 - angleFactor * 50
                };
            });

            targetScores.sort((a, b) => b.score - a.score);
            this.target = targetScores[0].ship;
        }

        // Advanced aiming and shooting
        if (this.target && !this.isEMPed) {
            this.aimAtTarget();

            if (shouldShoot) {
                this.fireWeapon();
            }

            if (shouldSpecial && Date.now() - this.lastSpecial > CONFIG.SPECIAL_COOLDOWN) {
                this.useSpecialAbility();
            }
        }

        // Update visual effects
        this.updateVisualEffects();

        // Banking animation based on movement
        const roll = this.velocity.x * 0.02;
        const pitch = this.velocity.z * 0.01;
        this.mesh.rotation.z = -roll;
        this.mesh.rotation.x = pitch;

        // Propeller/turbine effect for engines
        if (this.afterburner1 && this.afterburner2) {
            const enginePower = this.velocity.length() / CONFIG.SHIP_SPEED;
            this.afterburner1.scale.setScalar(1 + enginePower * 0.5);
            this.afterburner2.scale.setScalar(1 + enginePower * 0.5);
        }

        // Update AI stats
        this.updateAIDisplay();
    }

    performDodgeRoll() {
        this.lastDodge = Date.now();
        this.isEvading = true;
        this.dodges++;
        stats.totalDodges++;

        // Calculate dodge direction
        if (this.target) {
            const toTarget = new THREE.Vector3();
            toTarget.subVectors(this.target.mesh.position, this.mesh.position);

            // Dodge perpendicular to target
            this.dodgeDirection.set(-toTarget.z, 0, toTarget.x);
            this.dodgeDirection.normalize();
            this.dodgeDirection.multiplyScalar(10);
        } else {
            // Random dodge
            this.dodgeDirection.set(
                (Math.random() - 0.5) * 10,
                (Math.random() - 0.5) * 5,
                (Math.random() - 0.5) * 10
            );
        }

        // Visual effect
        createDodgeTrail(this.mesh.position, this.config.color);

        // Barrel roll animation
        const rollDuration = 500;
        const startRotation = this.mesh.rotation.y;
        const rollDirection = Math.sign(this.dodgeDirection.x) || 1;

        const animateRoll = (startTime) => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / rollDuration, 1);

            this.mesh.rotation.y = startRotation + rollDirection * Math.PI * 2 * progress;

            if (progress < 1) {
                requestAnimationFrame(() => animateRoll(startTime));
            } else {
                this.mesh.rotation.y = startRotation;
                this.isEvading = false;
            }
        };

        animateRoll(Date.now());
    }

    activateBoost() {
        if (!this.isBoosting) {
            this.isBoosting = true;
            if (this.afterburner1 && this.afterburner2) {
                this.afterburner1.material.opacity = 0.8;
                this.afterburner2.material.opacity = 0.8;
            }

            // Boost trail effect
            createBoostTrail(this.mesh.position, this.config.color);
        }
    }

    deactivateBoost() {
        if (this.isBoosting) {
            this.isBoosting = false;
            if (this.afterburner1 && this.afterburner2) {
                this.afterburner1.material.opacity = 0;
                this.afterburner2.material.opacity = 0;
            }
        }
    }

    aimAtTarget() {
        const direction = new THREE.Vector3();
        direction.subVectors(this.target.mesh.position, this.mesh.position);

        // Predictive aiming
        const distance = direction.length();
        const timeToTarget = distance / CONFIG.LASER_SPEED;
        const predictedPos = this.target.mesh.position.clone();
        predictedPos.add(this.target.velocity.clone().multiplyScalar(timeToTarget * 0.8));

        direction.subVectors(predictedPos, this.mesh.position);
        direction.normalize();

        const targetQuaternion = new THREE.Quaternion();
        const rotationMatrix = new THREE.Matrix4();
        rotationMatrix.lookAt(this.mesh.position, predictedPos, new THREE.Vector3(0, 1, 0));
        targetQuaternion.setFromRotationMatrix(rotationMatrix);

        // Smooth rotation
        this.mesh.quaternion.slerp(targetQuaternion, 0.15);
    }

    fireWeapon() {
        const now = Date.now();
        const fireRate = this.getFireRate();

        if (now - this.lastShot < fireRate) return;

        this.lastShot = now;
        this.shots++;
        stats.totalShots++;

        switch(this.weaponType) {
            case 'plasma':
                this.firePlasma();
                break;
            case 'railgun':
                this.fireRailgun();
                break;
            case 'spread':
                this.fireSpread();
                break;
            case 'missile':
                this.fireMissile();
                break;
            case 'quantum':
                this.fireQuantum();
                break;
            case 'emp':
                this.fireEMP();
                break;
            default:
                this.fireStandard();
        }

        // Weapon recoil
        this.velocity.add(this.mesh.getWorldDirection(new THREE.Vector3()).multiplyScalar(-0.5));
    }

    fireStandard() {
        const direction = new THREE.Vector3();
        direction.subVectors(this.target.mesh.position, this.mesh.position);
        direction.normalize();

        // Add accuracy variance
        const spread = (1 - this.accuracy) * 0.1;
        direction.x += (Math.random() - 0.5) * spread;
        direction.y += (Math.random() - 0.5) * spread;
        direction.z += (Math.random() - 0.5) * spread;
        direction.normalize();

        const laser = new Laser(this.mesh.position, direction, this.config.color, this, CONFIG.DAMAGE * this.damageBoost);
        lasers.push(laser);

        createMuzzleFlash(this.mesh.position, this.config.color);
    }

    firePlasma() {
        // Charged plasma shots
        this.weaponCharge = Math.min(this.weaponCharge + 0.2, 1);

        const direction = this.getAimDirection();
        const damage = CONFIG.DAMAGE * (1 + this.weaponCharge) * this.damageBoost;
        const size = 1 + this.weaponCharge * 2;

        const plasma = new PlasmaShot(this.mesh.position, direction, this.config.color, this, damage, size);
        lasers.push(plasma);

        createPlasmaFlash(this.mesh.position, this.config.color, size);

        if (this.weaponCharge >= 1) {
            this.weaponCharge = 0;
        }
    }

    fireRailgun() {
        if (this.burstCount > 0) return;

        this.burstCount = 1;
        const direction = this.getAimDirection();

        // Charge up effect
        createChargeEffect(this.mesh.position, this.config.color);

        setTimeout(() => {
            // High damage, high accuracy shot
            const railgun = new RailgunShot(this.mesh.position, direction, this.config.color, this, CONFIG.DAMAGE * 3 * this.damageBoost);
            lasers.push(railgun);

            // Screen shake effect (simulated with camera)
            if (followTarget === this) {
                const shake = () => {
                    camera.position.x += (Math.random() - 0.5) * 5;
                    camera.position.y += (Math.random() - 0.5) * 5;
                };
                for (let i = 0; i < 5; i++) {
                    setTimeout(shake, i * 50);
                }
            }

            this.burstCount = 0;
        }, 500);
    }

    fireSpread() {
        const baseDirection = this.getAimDirection();
        const spreadCount = 5;
        const spreadAngle = 0.2;

        for (let i = 0; i < spreadCount; i++) {
            const direction = baseDirection.clone();
            const angle = (i - (spreadCount - 1) / 2) * spreadAngle;

            // Rotate direction
            const axis = new THREE.Vector3(0, 1, 0);
            direction.applyAxisAngle(axis, angle);

            const laser = new Laser(this.mesh.position, direction, this.config.color, this, CONFIG.DAMAGE * 0.6 * this.damageBoost);
            lasers.push(laser);
        }

        createSpreadFlash(this.mesh.position, this.config.color);
    }

    fireMissile() {
        if (this.ammo <= 0) {
            this.fireStandard();
            return;
        }

        this.ammo--;
        const missile = new Missile(this.mesh.position, this.target, this.config.color, this);
        missiles.push(missile);

        createMissileFlash(this.mesh.position, this.config.color);
    }

    fireQuantum() {
        // Quantum entangled shots - damage increases with distance
        const direction = this.getAimDirection();
        const quantum = new QuantumShot(this.mesh.position, direction, this.config.color, this);
        lasers.push(quantum);

        createQuantumFlash(this.mesh.position, this.config.color);
    }

    fireEMP() {
        if (this.burstCount > 0) return;

        this.burstCount = 1;

        // EMP pulse that disables nearby enemies
        createEMPPulse(this.mesh.position, this.config.color);

        ships.forEach(ship => {
            if (ship !== this && ship.alive) {
                const distance = this.mesh.position.distanceTo(ship.mesh.position);
                if (distance < 150) {
                    ship.applyEMPEffect();
                    ship.takeDamage(10);
                }
            }
        });

        setTimeout(() => {
            this.burstCount = 0;
        }, 2000);
    }

    applyEMPEffect() {
        // Disable systems temporarily
        this.isEMPed = true;
        this.mesh.children.forEach(child => {
            if (child.material) {
                child.material.emissive = new THREE.Color(0x000000);
            }
        });

        // Electric sparks effect
        createElectricSparks(this.mesh.position);

        setTimeout(() => {
            this.isEMPed = false;
            this.mesh.children.forEach(child => {
                if (child.material && child.material.emissive) {
                    child.material.emissive = this.config.emissive;
                }
            });
        }, 1500);
    }

    useSpecialAbility() {
        this.lastSpecial = Date.now();

        switch(this.config.personality) {
            case 'aggressive':
                // Berserker mode
                this.activateBerserkerMode();
                break;
            case 'defensive':
                // Shield overcharge
                this.overchargeShields();
                break;
            case 'flanker':
                // Teleport
                this.teleportBehindTarget();
                break;
            case 'hunter':
                // Target lock
                this.activateTargetLock();
                break;
            default:
                // Energy burst
                this.energyBurst();
        }
    }

    activateBerserkerMode() {
        createPowerupEffect(this.mesh.position, 0xff0000, 'BERSERK!');
        this.isBerserk = true;
        this.aggressiveness = 1.0;
        this.damageBoost = 2.0;

        // Visual effect
        this.mesh.children.forEach(child => {
            if (child.material && child.material.emissive) {
                child.material.emissiveIntensity = 1.0;
            }
        });

        setTimeout(() => {
            this.isBerserk = false;
            this.setupPersonality();
            this.damageBoost = 1.0;
            this.mesh.children.forEach(child => {
                if (child.material && child.material.emissive) {
                    child.material.emissiveIntensity = 0.5;
                }
            });
        }, 5000);
    }

    overchargeShields() {
        createPowerupEffect(this.mesh.position, 0x00ffff, 'SHIELDS UP!');
        this.shield = this.maxShield * 2;
        this.shieldMesh.material.opacity = 0.5;
        this.innerShield.material.opacity = 0.3;

        // Pulsing shield effect
        const pulseShield = () => {
            if (this.shield > this.maxShield) {
                this.shieldMesh.scale.setScalar(1 + Math.sin(Date.now() * 0.01) * 0.1);
                requestAnimationFrame(pulseShield);
            } else {
                this.shieldMesh.scale.setScalar(1);
            }
        };
        pulseShield();
    }

    teleportBehindTarget() {
        if (!this.target) return;

        createPowerupEffect(this.mesh.position, 0x00ff00, 'TELEPORT!');

        // Teleport effect at origin
        createTeleportEffect(this.mesh.position, this.config.color);

        // Calculate position behind target
        const direction = this.target.mesh.getWorldDirection(new THREE.Vector3());
        const newPosition = this.target.mesh.position.clone();
        newPosition.add(direction.multiplyScalar(-50));

        // Teleport
        this.mesh.position.copy(newPosition);

        // Teleport effect at destination
        createTeleportEffect(this.mesh.position, this.config.color);

        // Orient towards target
        this.mesh.lookAt(this.target.mesh.position);
    }

    activateTargetLock() {
        createPowerupEffect(this.mesh.position, 0x9400d3, 'LOCKED ON!');
        this.hasTargetLock = true;
        this.accuracy = 1.0;

        // Visual lock indicator
        if (this.target) {
            createTargetLockVisual(this.target);
        }

        setTimeout(() => {
            this.hasTargetLock = false;
            this.setupPersonality();
        }, 4000);
    }

    energyBurst() {
        createPowerupEffect(this.mesh.position, this.config.color, 'BURST!');

        // Create expanding energy wave
        const waveGeometry = new THREE.SphereGeometry(1, 32, 32);
        const waveMaterial = new THREE.MeshBasicMaterial({
            color: this.config.color,
            transparent: true,
            opacity: 0.8,
            side: THREE.BackSide
        });
        const wave = new THREE.Mesh(waveGeometry, waveMaterial);
        wave.position.copy(this.mesh.position);
        scene.add(wave);

        const expandWave = () => {
            wave.scale.multiplyScalar(1.2);
            waveMaterial.opacity *= 0.95;

            // Check collisions
            ships.forEach(ship => {
                if (ship !== this && ship.alive) {
                    const distance = wave.position.distanceTo(ship.mesh.position);
                    if (distance < wave.scale.x * 1 && !ship.hitByWave) {
                        ship.takeDamage(20);
                        ship.velocity.add(
                            ship.mesh.position.clone().sub(wave.position).normalize().multiplyScalar(10)
                        );
                        ship.hitByWave = true;
                    }
                }
            });

            if (waveMaterial.opacity > 0.01) {
                requestAnimationFrame(expandWave);
            } else {
                scene.remove(wave);
                ships.forEach(ship => ship.hitByWave = false);
            }
        };
        expandWave();
    }

    getAimDirection() {
        if (!this.target) return new THREE.Vector3(0, 0, 1);

        const direction = new THREE.Vector3();
        direction.subVectors(this.target.mesh.position, this.mesh.position);

        // Predictive aiming
        const distance = direction.length();
        const timeToTarget = distance / CONFIG.LASER_SPEED;
        const predictedPos = this.target.mesh.position.clone();
        predictedPos.add(this.target.velocity.clone().multiplyScalar(timeToTarget));

        direction.subVectors(predictedPos, this.mesh.position);

        // Add accuracy variance
        if (!this.hasTargetLock) {
            const spread = (1 - this.accuracy) * 0.1;
            direction.x += (Math.random() - 0.5) * spread * distance * 0.01;
            direction.y += (Math.random() - 0.5) * spread * distance * 0.01;
            direction.z += (Math.random() - 0.5) * spread * distance * 0.01;
        }

        direction.normalize();
        return direction;
    }

    getAngleToTarget(target) {
        const toTarget = new THREE.Vector3();
        toTarget.subVectors(target.mesh.position, this.mesh.position);
        toTarget.normalize();

        const forward = this.mesh.getWorldDirection(new THREE.Vector3());
        return Math.acos(forward.dot(toTarget)) * 180 / Math.PI;
    }

    getFireRate() {
        const baseRate = 200;

        switch(this.weaponType) {
            case 'railgun': return 2000;
            case 'spread': return 400;
            case 'missile': return 800;
            case 'plasma': return 300;
            case 'quantum': return 500;
            case 'emp': return 3000;
            default: return baseRate;
        }
    }

    updateShieldVisuals() {
        const shieldPercentage = this.shield / this.maxShield;

        if (this.shield > 0) {
            this.shieldMesh.material.opacity = 0.1 * shieldPercentage;
            this.innerShield.material.opacity = 0.05 * shieldPercentage;

            // Shield color based on strength
            if (shieldPercentage < 0.3) {
                this.shieldMesh.material.color.setHex(0xff0000);
            } else if (shieldPercentage < 0.6) {
                this.shieldMesh.material.color.setHex(0xffff00);
            } else {
                this.shieldMesh.material.color.setHex(0x00ffff);
            }
        } else {
            this.shieldMesh.material.opacity = 0;
            this.innerShield.material.opacity = 0;
        }
    }

    updateVisualEffects() {
        // Combat damage visuals
        const healthPercentage = this.health / this.maxHealth;

        if (healthPercentage < 0.5) {
            // Damage smoke
            if (Math.random() < 0.1) {
                createDamageSmoke(this.mesh.position, this.config.color);
            }
        }

        if (healthPercentage < 0.3) {
            // Sparks and fire
            if (Math.random() < 0.2) {
                createSparks(this.mesh.position, this.config.color);
            }
        }

        // Combo visual
        if (this.combo > 3) {
            this.mesh.children[0].material.emissiveIntensity = 0.5 + this.combo * 0.1;
        }
    }

    getSensorData() {
        const inputs = [];

        // Position and health
        inputs.push(this.mesh.position.x / CONFIG.ARENA_SIZE);
        inputs.push(this.mesh.position.y / CONFIG.ARENA_SIZE);
        inputs.push(this.mesh.position.z / CONFIG.ARENA_SIZE);
        inputs.push(this.health / this.maxHealth);
        inputs.push(this.shield / this.maxShield);

        // Velocity
        inputs.push(this.velocity.x / CONFIG.BOOST_SPEED);
        inputs.push(this.velocity.y / CONFIG.BOOST_SPEED);
        inputs.push(this.velocity.z / CONFIG.BOOST_SPEED);

        // Nearest enemy data
        let nearestEnemy = null;
        let minDist = Infinity;

        ships.forEach(ship => {
            if (ship !== this && ship.alive) {
                const dist = this.mesh.position.distanceTo(ship.mesh.position);
                if (dist < minDist) {
                    minDist = dist;
                    nearestEnemy = ship;
                }
            }
        });

        if (nearestEnemy) {
            const relativePos = new THREE.Vector3();
            relativePos.subVectors(nearestEnemy.mesh.position, this.mesh.position);
            inputs.push(relativePos.x / CONFIG.ARENA_SIZE);
            inputs.push(relativePos.y / CONFIG.ARENA_SIZE);
            inputs.push(relativePos.z / CONFIG.ARENA_SIZE);
            inputs.push(minDist / CONFIG.ARENA_SIZE);
            inputs.push(nearestEnemy.health / nearestEnemy.maxHealth);
            inputs.push(nearestEnemy.shield / nearestEnemy.maxShield);
        } else {
            inputs.push(0, 0, 0, 1, 0, 0);
        }

        // Projectile threats
        let nearestThreat = null;
        let minThreatDist = Infinity;

        [...lasers, ...missiles].forEach(projectile => {
            if (projectile.owner !== this) {
                const dist = this.mesh.position.distanceTo(projectile.mesh.position);
                if (dist < minThreatDist && dist < 150) {
                    minThreatDist = dist;
                    nearestThreat = projectile;
                }
            }
        });

        if (nearestThreat) {
            inputs.push(minThreatDist / 150);
            const threatDir = new THREE.Vector3();
            threatDir.subVectors(nearestThreat.mesh.position, this.mesh.position);
            inputs.push(threatDir.x / 150);
            inputs.push(threatDir.y / 150);
        } else {
            inputs.push(1, 0, 0);
        }

        // Combat state
        inputs.push(this.combo / 10);
        inputs.push(this.ammo / this.maxAmmo);
        inputs.push(this.isBoosting ? 1 : 0);

        return inputs;
    }

    takeDamage(amount) {
        // Shield absorbs damage first
        if (this.shield > 0) {
            const shieldDamage = Math.min(amount, this.shield);
            this.shield -= shieldDamage;
            amount -= shieldDamage;

            // Shield hit effect
            this.shieldMesh.material.opacity = 0.8;
            this.innerShield.material.opacity = 0.5;
            setTimeout(() => {
                this.shieldMesh.material.opacity = 0.1;
                this.innerShield.material.opacity = 0.05;
            }, 100);

            createShieldImpact(this.mesh.position, this.config.color);
        }

        // Apply remaining damage to health
        if (amount > 0) {
            this.health -= amount;

            // Damage flash
            this.mesh.children.forEach(child => {
                if (child.material && child.material.emissive) {
                    const originalEmissive = child.material.emissive.clone();
                    child.material.emissive = new THREE.Color(0xffffff);
                    setTimeout(() => {
                        child.material.emissive = originalEmissive;
                    }, 100);
                }
            });

            // Reset combo
            this.combo = 0;
        }

        if (this.health <= 0) {
            this.alive = false;
            this.destroy();
        }
    }

    destroy() {
        // Epic explosion
        createMassiveExplosion(this.mesh.position, this.config.color);

        // Award kill to last attacker
        if (this.lastAttacker && this.lastAttacker.alive) {
            this.lastAttacker.kills++;
            this.lastAttacker.combo++;
            createKillNotification(this.lastAttacker, this);
        }

        // Spawn powerup chance
        if (Math.random() < 0.3) {
            spawnPowerup(this.mesh.position);
        }

        // If jet crashes into water
        if (this.mesh.position.y < 30) {
            createWaterExplosion(new THREE.Vector3(this.mesh.position.x, 0, this.mesh.position.z), this.config.color);
        }

        scene.remove(this.mesh);
    }

    updateAIDisplay() {
        this.score = this.kills * 250 + this.hits * 100 + this.shots * 10 +
            this.dodges * 50 - (CONFIG.SHIP_HP - this.health) + this.combo * 25;
    }
}