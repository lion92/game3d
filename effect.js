// Visual effects functions

// Muzzle flash when firing
function createMuzzleFlash(position, color) {
    const flash = new THREE.PointLight(color, 3, 50);
    flash.position.copy(position);
    scene.add(flash);

    // Add particle burst
    const particleCount = 10;
    for (let i = 0; i < particleCount; i++) {
        const particle = new THREE.Mesh(
            new THREE.SphereGeometry(0.5),
            new THREE.MeshBasicMaterial({ color: color })
        );
        particle.position.copy(position);
        const velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 2,
            (Math.random() - 0.5) * 2,
            (Math.random() - 0.5) * 2
        );
        scene.add(particle);

        const animateParticle = () => {
            particle.position.add(velocity);
            particle.scale.multiplyScalar(0.95);
            if (particle.scale.x > 0.01) {
                requestAnimationFrame(animateParticle);
            } else {
                scene.remove(particle);
            }
        };
        animateParticle();
    }

    setTimeout(() => scene.remove(flash), 100);
}

// Plasma weapon effects
function createPlasmaFlash(position, color, size) {
    const flash = new THREE.PointLight(color, 5 * size, 100);
    flash.position.copy(position);
    scene.add(flash);

    setTimeout(() => scene.remove(flash), 200);
}

// Spread weapon effects
function createSpreadFlash(position, color) {
    for (let i = 0; i < 5; i++) {
        const flash = new THREE.PointLight(color, 2, 30);
        flash.position.copy(position);
        flash.position.x += (i - 2) * 5;
        scene.add(flash);
        setTimeout(() => scene.remove(flash), 100);
    }
}

// Missile launch effects
function createMissileFlash(position, color) {
    const flash = new THREE.PointLight(0xff6600, 4, 60);
    flash.position.copy(position);
    scene.add(flash);

    // Launch smoke
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            createDamageSmoke(position, 0x666666);
        }, i * 50);
    }

    setTimeout(() => scene.remove(flash), 150);
}

// Quantum weapon effects
function createQuantumFlash(position, color) {
    const flash = new THREE.PointLight(0x00ffff, 3, 50);
    flash.position.copy(position);
    scene.add(flash);

    // Quantum particles
    for (let i = 0; i < 15; i++) {
        const particle = new THREE.Mesh(
            new THREE.TetrahedronGeometry(0.3),
            new THREE.MeshBasicMaterial({
                color: 0x00ffff,
                transparent: true,
                opacity: 1
            })
        );
        particle.position.copy(position);
        const velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 3,
            (Math.random() - 0.5) * 3,
            (Math.random() - 0.5) * 3
        );
        scene.add(particle);

        const animateParticle = () => {
            particle.position.add(velocity);
            particle.rotation.x += 0.1;
            particle.rotation.y += 0.1;
            particle.material.opacity *= 0.95;
            if (particle.material.opacity > 0.01) {
                requestAnimationFrame(animateParticle);
            } else {
                scene.remove(particle);
            }
        };
        animateParticle();
    }

    setTimeout(() => scene.remove(flash), 100);
}

// Railgun charge effect
function createChargeEffect(position, color) {
    const chargeRings = [];

    for (let i = 0; i < 3; i++) {
        setTimeout(() => {
            const ringGeometry = new THREE.RingGeometry(20 - i * 5, 22 - i * 5, 32);
            const ringMaterial = new THREE.MeshBasicMaterial({
                color: color,
                transparent: true,
                opacity: 0.8,
                side: THREE.DoubleSide
            });
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.position.copy(position);
            ring.lookAt(camera.position);
            scene.add(ring);
            chargeRings.push(ring);

            const animateCharge = () => {
                ring.scale.multiplyScalar(0.9);
                ring.material.opacity *= 0.95;
                if (ring.scale.x > 0.1) {
                    requestAnimation