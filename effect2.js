// Continuation of visual effects

// EMP Pulse effect
function createEMPPulse(position, color) {
    const pulseGeometry = new THREE.SphereGeometry(1, 32, 32);
    const pulseMaterial = new THREE.MeshBasicMaterial({
        color: 0x00ffff,
        transparent: true,
        opacity: 0.8,
        side: THREE.BackSide
    });
    const pulse = new THREE.Mesh(pulseGeometry, pulseMaterial);
    pulse.position.copy(position);
    scene.add(pulse);

    // Electric field
    const fieldGeometry = new THREE.SphereGeometry(1, 16, 16);
    const fieldMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        wireframe: true,
        transparent: true,
        opacity: 1
    });
    const field = new THREE.Mesh(fieldGeometry, fieldMaterial);
    field.position.copy(position);
    scene.add(field);

    const expandPulse = () => {
        pulse.scale.multiplyScalar(1.15);
        field.scale.multiplyScalar(1.18);
        pulseMaterial.opacity *= 0.95;
        fieldMaterial.opacity *= 0.93;

        if (pulseMaterial.opacity > 0.01) {
            requestAnimationFrame(expandPulse);
        } else {
            scene.remove(pulse);
            scene.remove(field);
        }
    };
    expandPulse();
}

// Impact effects
function createImpact(position, color) {
    // Shockwave ring
    const ringGeometry = new THREE.RingGeometry(1, 5, 32);
    const ringMaterial = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 1,
        side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.position.copy(position);
    ring.lookAt(camera.position);
    scene.add(ring);

    // Energy sphere
    const sphereGeometry = new THREE.SphereGeometry(1, 16, 16);
    const sphereMaterial = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 1
    });
    const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
    sphere.position.copy(position);
    scene.add(sphere);

    // Animate impact
    const animate = () => {
        ring.scale.multiplyScalar(1.15);
        ring.material.opacity *= 0.92;
        sphere.scale.multiplyScalar(1.1);
        sphere.material.opacity *= 0.95;

        if (ring.material.opacity > 0.01) {
            requestAnimationFrame(animate);
        } else {
            scene.remove(ring);
            scene.remove(sphere);
        }
    };
    animate();
}

// Shield impact effect
function createShieldImpact(position, color) {
    // Hexagonal shield pattern
    const hexGeometry = new THREE.CylinderGeometry(3, 3, 0.1, 6);
    const hexMaterial = new THREE.MeshBasicMaterial({
        color: 0x00ffff,
        transparent: true,
        opacity: 0.8
    });

    for (let i = 0; i < 7; i++) {
        const hex = new THREE.Mesh(hexGeometry, hexMaterial);
        const angle = (i / 6) * Math.PI * 2;
        hex.position.copy(position);
        if (i > 0) {
            hex.position.x += Math.cos(angle) * 5;
            hex.position.z += Math.sin(angle) * 5;
        }
        hex.lookAt(camera.position);
        scene.add(hex);

        const animateHex = () => {
            hex.scale.multiplyScalar(0.95);
            hex.material.opacity *= 0.9;
            if (hex.material.opacity > 0.01) {
                requestAnimationFrame(animateHex);
            } else {
                scene.remove(hex);
            }
        };
        animateHex();
    }
}

// Plasma explosion
function createPlasmaExplosion(position, color, size) {
    // Core explosion
    const coreGeometry = new THREE.SphereGeometry(size * 2, 16, 16);
    const coreMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 1
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    core.position.copy(position);
    scene.add(core);

    // Plasma waves
    for (let i = 0; i < 3; i++) {
        setTimeout(() => {
            const waveGeometry = new THREE.SphereGeometry(1, 16, 16);
            const waveMaterial = new THREE.MeshBasicMaterial({
                color: color,
                transparent: true,
                opacity: 0.8
            });
            const wave = new THREE.Mesh(waveGeometry, waveMaterial);
            wave.position.copy(position);
            scene.add(wave);

            const expandWave = () => {
                wave.scale.multiplyScalar(1.3);
                waveMaterial.opacity *= 0.9;
                if (waveMaterial.opacity > 0.01) {
                    requestAnimationFrame(expandWave);
                } else {
                    scene.remove(wave);
                }
            };
            expandWave();
        }, i * 100);
    }

    const animateCore = () => {
        core.scale.multiplyScalar(1.2);
        coreMaterial.opacity *= 0.9;
        if (coreMaterial.opacity > 0.01) {
            requestAnimationFrame(animateCore);
        } else {
            scene.remove(core);
        }
    };
    animateCore();
}

// Railgun impact
function createRailgunImpact(position, color) {
    // Penetration effect
    const flash = new THREE.PointLight(color, 10, 100);
    flash.position.copy(position);
    scene.add(flash);

    // Shatter effect
    for (let i = 0; i < 20; i++) {
        const shardGeometry = new THREE.TetrahedronGeometry(1);
        const shardMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 1
        });
        const shard = new THREE.Mesh(shardGeometry, shardMaterial);
        shard.position.copy(position);
        const velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 20
        );
        scene.add(shard);

        const animateShard = () => {
            shard.position.add(velocity);
            shard.rotation.x += 0.2;
            shard.rotation.y += 0.3;
            velocity.multiplyScalar(0.98);
            shardMaterial.opacity *= 0.96;
            if (shardMaterial.opacity > 0.01) {
                requestAnimationFrame(animateShard);
            } else {
                scene.remove(shard);
            }
        };
        animateShard();
    }

    setTimeout(() => scene.remove(flash), 200);
}

// Quantum impact
function createQuantumImpact(position, color, damage) {
    // Quantum distortion
    const distortionGeometry = new THREE.IcosahedronGeometry(damage / 10, 1);
    const distortionMaterial = new THREE.MeshBasicMaterial({
        color: 0x00ffff,
        wireframe: true,
        transparent: true,
        opacity: 1
    });
    const distortion = new THREE.Mesh(distortionGeometry, distortionMaterial);
    distortion.position.copy(position);
    scene.add(distortion);

    const animateDistortion = () => {
        distortion.rotation.x += 0.1;
        distortion.rotation.y += 0.15;
        distortion.scale.multiplyScalar(1.1);
        distortionMaterial.opacity *= 0.95;
        if (distortionMaterial.opacity > 0.01) {
            requestAnimationFrame(animateDistortion);
        } else {
            scene.remove(distortion);
        }
    };
    animateDistortion();
}

// Missile explosion
function createMissileExplosion(position, color) {
    // Big explosion
    const explosionGroup = new THREE.Group();

    // Main fireball
    const fireballGeometry = new THREE.SphereGeometry(15, 16, 16);
    const fireballMaterial = new THREE.MeshBasicMaterial({
        color: 0xff6600,
        transparent: true,
        opacity: 1
    });
    const fireball = new THREE.Mesh(fireballGeometry, fireballMaterial);
    explosionGroup.add(fireball);

    // Shockwave
    const shockwaveGeometry = new THREE.RingGeometry(1, 20, 32);
    const shockwaveMaterial = new THREE.MeshBasicMaterial({
        color: 0xffaa00,
        transparent: true,
        opacity: 0.8,
        side: THREE.DoubleSide
    });
    const shockwave = new THREE.Mesh(shockwaveGeometry, shockwaveMaterial);
    shockwave.rotation.x = Math.random() * Math.PI;
    explosionGroup.add(shockwave);

    explosionGroup.position.copy(position);
    scene.add(explosionGroup);

    // Debris
    for (let i = 0; i < 30; i++) {
        const debrisGeometry = new THREE.BoxGeometry(1, 1, 1);
        const debrisMaterial = new THREE.MeshBasicMaterial({
            color: Math.random() > 0.5 ? 0xff6600 : 0xffaa00
        });
        const debris = new THREE.Mesh(debrisGeometry, debrisMaterial);
        debris.position.copy(position);
        const velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 30,
            (Math.random() - 0.5) * 30,
            (Math.random() - 0.5) * 30
        );
        scene.add(debris);

        const animateDebris = () => {
            debris.position.add(velocity);
            debris.rotation.x += 0.2;
            debris.rotation.y += 0.3;
            velocity.y -= 0.3;
            velocity.multiplyScalar(0.98);
            debris.scale.multiplyScalar(0.98);
            if (debris.scale.x > 0.01) {
                requestAnimationFrame(animateDebris);
            } else {
                scene.remove(debris);
            }
        };
        animateDebris();
    }

    const animateExplosion = () => {
        fireball.scale.multiplyScalar(1.15);
        shockwave.scale.multiplyScalar(1.25);
        fireballMaterial.opacity *= 0.93;
        shockwaveMaterial.opacity *= 0.92;

        if (fireballMaterial.opacity > 0.01) {
            requestAnimationFrame(animateExplosion);
        } else {
            scene.remove(explosionGroup);
        }
    };
    animateExplosion();
}

// Movement effects
function createDodgeTrail(position, color) {
    const trailGeometry = new THREE.BoxGeometry(10, 0.5, 0.5);
    const trailMaterial = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.6
    });

    for (let i = 0; i < 5; i++) {
        const trail = new THREE.Mesh(trailGeometry, trailMaterial);
        trail.position.copy(position);
        trail.position.x += (Math.random() - 0.5) * 10;
        trail.position.y += (Math.random() - 0.5) * 10;
        trail.position.z += (Math.random() - 0.5) * 10;
        scene.add(trail);

        const animateTrail = () => {
            trail.scale.x *= 0.95;
            trailMaterial.opacity *= 0.9;
            if (trailMaterial.opacity > 0.01) {
                requestAnimationFrame(animateTrail);
            } else {
                scene.remove(trail);
            }
        };
        animateTrail();
    }
}

function createBoostTrail(position, color) {
    const trailGeometry = new THREE.ConeGeometry(1, 5, 8);
    const trailMaterial = new THREE.MeshBasicMaterial({
        color: 0xffaa00,
        transparent: true,
        opacity: 0.7
    });
    const trail = new THREE.Mesh(trailGeometry, trailMaterial);
    trail.position.copy(position);
    trail.rotation.x = -Math.PI / 2;
    scene.add(trail);

    const animateTrail = () => {
        trail.scale.multiplyScalar(1.1);
        trailMaterial.opacity *= 0.92;
        if (trailMaterial.opacity > 0.01) {
            requestAnimationFrame(animateTrail);
        } else {
            scene.remove(trail);
        }
    };
    animateTrail();
}

// Damage effects
function createSparks(position, color) {
    const sparkCount = 15;
    for (let i = 0; i < sparkCount; i++) {
        const sparkGeometry = new THREE.BoxGeometry(0.2, 2, 0.2);
        const sparkMaterial = new THREE.MeshBasicMaterial({
            color: Math.random() > 0.5 ? color : 0xffff00,
            transparent: true,
            opacity: 1
        });
        const spark = new THREE.Mesh(sparkGeometry, sparkMaterial);
        spark.position.copy(position);
        const velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 15,
            (Math.random() - 0.5) * 15,
            (Math.random() - 0.5) * 15
        );
        spark.lookAt(spark.position.clone().add(velocity));
        scene.add(spark);

        const animateSpark = () => {
            spark.position.add(velocity);
            velocity.y -= 0.2;
            sparkMaterial.opacity *= 0.95;
            spark.scale.y *= 0.95;
            if (sparkMaterial.opacity > 0.01) {
                requestAnimationFrame(animateSpark);
            } else {
                scene.remove(spark);
            }
        };
        animateSpark();
    }
}

function createDamageSmoke(position, color) {
    const smokeGeometry = new THREE.SphereGeometry(3, 8, 8);
    const smokeMaterial = new THREE.MeshBasicMaterial({
        color: 0x333333,
        transparent: true,
        opacity: 0.4
    });
    const smoke = new THREE.Mesh(smokeGeometry, smokeMaterial);
    smoke.position.copy(position);
    smoke.position.y += Math.random() * 5;
    scene.add(smoke);

    const velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        2 + Math.random() * 2,
        (Math.random() - 0.5) * 2
    );

    const animateSmoke = () => {
        smoke.position.add(velocity);
        smoke.scale.multiplyScalar(1.03);
        smokeMaterial.opacity *= 0.97;
        if (smokeMaterial.opacity > 0.01) {
            requestAnimationFrame(animateSmoke);
        } else {
            scene.remove(smoke);
        }
    };
    animateSmoke();
}

function createElectricSparks(position) {
    const sparkCount = 10;
    for (let i = 0; i < sparkCount; i++) {
        const sparkGeometry = new THREE.CylinderGeometry(0.1, 0.1, 10);
        const sparkMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 1
        });
        const spark = new THREE.Mesh(sparkGeometry, sparkMaterial);
        spark.position.copy(position);
        spark.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
        );
        scene.add(spark);

        const animateSpark = () => {
            spark.scale.y *= 0.9;
            sparkMaterial.opacity *= 0.85;
            if (sparkMaterial.opacity > 0.01) {
                requestAnimationFrame(animateSpark);
            } else {
                scene.remove(spark);
            }
        };
        animateSpark();
    }
}

// Special ability effects
function createPowerupEffect(position, color, text) {
    // 3D text effect
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#' + color.toString(16).padStart(6, '0');
    ctx.font = 'bold 40px Orbitron';
    ctx.textAlign = 'center';
    ctx.fillText(text, 128, 45);

    const texture = new THREE.CanvasTexture(canvas);
    const textGeometry = new THREE.PlaneGeometry(20, 5);
    const textMaterial = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 1
    });
    const textMesh = new THREE.Mesh(textGeometry, textMaterial);
    textMesh.position.copy(position);
    textMesh.position.y += 15;
    textMesh.lookAt(camera.position);
    scene.add(textMesh);

    // Ring burst
    const ringGeometry = new THREE.RingGeometry(5, 10, 32);
    const ringMaterial = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 1,
        side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.position.copy(position);
    ring.lookAt(camera.position);
    scene.add(ring);

    const animateEffect = () => {
        textMesh.position.y += 0.3;
        textMaterial.opacity *= 0.96;
        ring.scale.multiplyScalar(1.1);
        ringMaterial.opacity *= 0.95;

        if (textMaterial.opacity > 0.01) {
            requestAnimationFrame(animateEffect);
        } else {
            scene.remove(textMesh);
            scene.remove(ring);
        }
    };
    animateEffect();
}

function createTeleportEffect(position, color) {
    // Portal effect
    const portalGeometry = new THREE.RingGeometry(5, 15, 32);
    const portalMaterial = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 1,
        side: THREE.DoubleSide
    });
    const portal = new THREE.Mesh(portalGeometry, portalMaterial);
    portal.position.copy(position);
    scene.add(portal);

    // Energy particles
    for (let i = 0; i < 20; i++) {
        const particleGeometry = new THREE.SphereGeometry(0.5);
        const particleMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 1
        });
        const particle = new THREE.Mesh(particleGeometry, particleMaterial);
        const angle = (i / 20) * Math.PI * 2;
        particle.position.copy(position);
        particle.position.x += Math.cos(angle) * 10;
        particle.position.z += Math.sin(angle) * 10;
        scene.add(particle);

        const animateParticle = () => {
            const toCenter = new THREE.Vector3();
            toCenter.subVectors(position, particle.position);
            toCenter.normalize();
            particle.position.add(toCenter.multiplyScalar(0.5));
            particleMaterial.opacity *= 0.95;
            if (particleMaterial.opacity > 0.01) {
                requestAnimationFrame(animateParticle);
            } else {
                scene.remove(particle);
            }
        };
        animateParticle();
    }

    const animatePortal = () => {
        portal.rotation.z += 0.1;
        portal.scale.multiplyScalar(0.95);
        portalMaterial.opacity *= 0.93;
        if (portalMaterial.opacity > 0.01) {
            requestAnimationFrame(animatePortal);
        } else {
            scene.remove(portal);
        }
    };
    animatePortal();
}

function createTargetLockVisual(target) {
    if (!target || !target.mesh) return;

    // Targeting reticle
    const reticleGeometry = new THREE.RingGeometry(12, 13, 4);
    const reticleMaterial = new THREE.MeshBasicMaterial({
        color: 0xff0000,
        transparent: true,
        opacity: 0.8
    });
    const reticle = new THREE.Mesh(reticleGeometry, reticleMaterial);

    target.mesh.add(reticle);

    // Corner brackets
    const bracketGeometry = new THREE.BoxGeometry(3, 0.5, 0.5);
    const bracketMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000 });

    for (let i = 0; i < 4; i++) {
        const bracket = new THREE.Mesh(bracketGeometry, bracketMaterial);
        const angle = (i / 4) * Math.PI * 2;
        bracket.position.x = Math.cos(angle) * 15;
        bracket.position.y = Math.sin(angle) * 15;
        bracket.rotation.z = angle;
        target.mesh.add(bracket);
    }

    setTimeout(() => {
        target.mesh.remove(reticle);
        target.mesh.children = target.mesh.children.filter(child =>
            child.geometry !== bracketGeometry
        );
    }, 4000);
}

// Massive explosion for destroyed ships
function createMassiveExplosion(position, color) {
    // Multi-stage explosion
    const stages = [
        { delay: 0, size: 10, color: 0xffffff },
        { delay: 100, size: 20, color: color },
        { delay: 200, size: 30, color: 0xff6600 },
        { delay: 300, size: 15, color: 0xffaa00 }
    ];

    stages.forEach(stage => {
        setTimeout(() => {
            const geometry = new THREE.SphereGeometry(stage.size, 16, 16);
            const material = new THREE.MeshBasicMaterial({
                color: stage.color,
                transparent: true,
                opacity: 1
            });
            const explosion = new THREE.Mesh(geometry, material);
            explosion.position.copy(position);
            scene.add(explosion);

            const flash = new THREE.PointLight(stage.color, 10, 200);
            flash.position.copy(position);
            scene.add(flash);

            const animateExplosion = () => {
                explosion.scale.multiplyScalar(1.2);
                material.opacity *= 0.9;
                flash.intensity *= 0.9;

                if (material.opacity > 0.01) {
                    requestAnimationFrame(animateExplosion);
                } else {
                    scene.remove(explosion);
                    scene.remove(flash);
                }
            };
            animateExplosion();
        }, stage.delay);
    });

    // Debris field
    for (let i = 0; i < 50; i++) {
        const debrisType = Math.random();
        let debrisGeometry;

        if (debrisType < 0.3) {
            debrisGeometry = new THREE.BoxGeometry(2, 2, 2);
        } else if (debrisType < 0.6) {
            debrisGeometry = new THREE.TetrahedronGeometry(2);
        } else {
            debrisGeometry = new THREE.OctahedronGeometry(1.5);
        }

        const debrisMaterial = new THREE.MeshPhongMaterial({
            color: Math.random() > 0.5 ? color : 0x666666,
            emissive: color,
            emissiveIntensity: 0.5
        });

        const debris = new THREE.Mesh(debrisGeometry, debrisMaterial);
        debris.position.copy(position);

        const velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 40,
            (Math.random() - 0.5) * 40,
            (Math.random() - 0.5) * 40
        );

        const rotationSpeed = new THREE.Vector3(
            (Math.random() - 0.5) * 0.5,
            (Math.random() - 0.5) * 0.5,
            (Math.random() - 0.5) * 0.5
        );

        scene.add(debris);

        const animateDebris = () => {
            debris.position.add(velocity);
            debris.rotation.x += rotationSpeed.x;
            debris.rotation.y += rotationSpeed.y;
            debris.rotation.z += rotationSpeed.z;

            velocity.multiplyScalar(0.98);
            debris.scale.multiplyScalar(0.99);
            debrisMaterial.emissiveIntensity *= 0.95;

            if (debris.scale.x > 0.01) {
                requestAnimationFrame(animateDebris);
            } else {
                scene.remove(debris);
            }
        };
        animateDebris();
    }

    // Shockwave rings
    for (let i = 0; i < 3; i++) {
        setTimeout(() => {
            const ringGeometry = new THREE.RingGeometry(5, 10, 32);
            const ringMaterial = new THREE.MeshBasicMaterial({
                color: color,
                transparent: true,
                opacity: 0.8,
                side: THREE.DoubleSide
            });
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.position.copy(position);
            ring.rotation.set(
                Math.random() * Math.PI,
                Math.random() * Math.PI,
                Math.random() * Math.PI
            );
            scene.add(ring);

            const animateRing = () => {
                ring.scale.multiplyScalar(1.3);
                ringMaterial.opacity *= 0.92;
                if (ringMaterial.opacity > 0.01) {
                    requestAnimationFrame(animateRing);
                } else {
                    scene.remove(ring);
                }
            };
            animateRing();
        }, i * 150);
    }
}

// Missile trail effect
function createMissileTrail(position, color) {
    const smokeGeometry = new THREE.SphereGeometry(2, 8, 8);
    const smokeMaterial = new THREE.MeshBasicMaterial({
        color: 0x666666,
        transparent: true,
        opacity: 0.6
    });
    const smoke = new THREE.Mesh(smokeGeometry, smokeMaterial);
    smoke.position.copy(position);
    scene.add(smoke);

    const animateSmoke = () => {
        smoke.scale.multiplyScalar(1.05);
        smokeMaterial.opacity *= 0.96;
        if (smokeMaterial.opacity > 0.01) {
            requestAnimationFrame(animateSmoke);
        } else {
            scene.remove(smoke);
        }
    };
    animateSmoke();
}