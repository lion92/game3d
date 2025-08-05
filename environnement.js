// Environment creation and management
let environmentElements = {};

function createSkySeaEnvironment() {
    const env = ENVIRONMENT_CONFIG;

    // Create sky gradient
    createSky();

    // Create ocean
    createOcean();

    // Create clouds
    createClouds();

    // Create islands
    createIslands();

    // Create sun and lighting
    createLighting();

    // Create atmospheric effects
    createAtmosphere();

    // Start animation loops
    animateEnvironment();
}

function createSky() {
    // Sky sphere with gradient
    const skyGeometry = new THREE.SphereGeometry(2000, 32, 32);
    const skyMaterial = new THREE.ShaderMaterial({
        uniforms: {
            topColor: { value: new THREE.Color(ENVIRONMENT_CONFIG.SKY_COLOR_TOP) },
            bottomColor: { value: new THREE.Color(ENVIRONMENT_CONFIG.SKY_COLOR_HORIZON) },
            offset: { value: 33 },
            exponent: { value: 0.6 }
        },
        vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
        fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      uniform float offset;
      uniform float exponent;
      varying vec3 vWorldPosition;
      
      void main() {
        float h = normalize(vWorldPosition + offset).y;
        gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
      }
    `,
        side: THREE.BackSide
    });

    const sky = new THREE.Mesh(skyGeometry, skyMaterial);
    scene.add(sky);
    environmentElements.sky = sky;
}

function createOcean() {
    // Ocean with animated waves
    const oceanGeometry = new THREE.PlaneGeometry(
        ENVIRONMENT_CONFIG.OCEAN_SIZE,
        ENVIRONMENT_CONFIG.OCEAN_SIZE,
        128,
        128
    );

    const oceanMaterial = new THREE.MeshPhongMaterial({
        color: ENVIRONMENT_CONFIG.OCEAN_COLOR,
        transparent: true,
        opacity: 0.8,
        shininess: 100,
        specular: 0xffffff,
        side: THREE.DoubleSide
    });

    const ocean = new THREE.Mesh(oceanGeometry, oceanMaterial);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = CONFIG.SEA_LEVEL;
    ocean.receiveShadow = true;

    scene.add(ocean);
    environmentElements.ocean = ocean;

    // Store original vertices for wave animation
    environmentElements.oceanVertices = oceanGeometry.attributes.position.array.slice();

    // Add foam texture
    createFoamEffect();
}

function createFoamEffect() {
    const foamGeometry = new THREE.PlaneGeometry(
        ENVIRONMENT_CONFIG.OCEAN_SIZE * 0.8,
        ENVIRONMENT_CONFIG.OCEAN_SIZE * 0.8,
        64,
        64
    );

    const foamMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.3,
        blending: THREE.AdditiveBlending
    });

    const foam = new THREE.Mesh(foamGeometry, foamMaterial);
    foam.rotation.x = -Math.PI / 2;
    foam.position.y = CONFIG.SEA_LEVEL + 0.1;

    scene.add(foam);
    environmentElements.foam = foam;
}

function createClouds() {
    environmentElements.clouds = [];

    for (let i = 0; i < ENVIRONMENT_CONFIG.CLOUD_COUNT; i++) {
        const cloudGroup = new THREE.Group();

        // Create cloud using multiple spheres
        const cloudParts = 5 + Math.floor(Math.random() * 5);

        for (let j = 0; j < cloudParts; j++) {
            const radius = 20 + Math.random() * 30;
            const cloudGeometry = new THREE.SphereGeometry(radius, 8, 6);
            const cloudMaterial = new THREE.MeshPhongMaterial({
                color: 0xffffff,
                transparent: true,
                opacity: 0.7 + Math.random() * 0.3,
                flatShading: true
            });

            const cloudPart = new THREE.Mesh(cloudGeometry, cloudMaterial);
            cloudPart.position.set(
                (Math.random() - 0.5) * radius,
                (Math.random() - 0.5) * radius * 0.5,
                (Math.random() - 0.5) * radius
            );

            cloudGroup.add(cloudPart);
        }

        // Position cloud
        cloudGroup.position.set(
            (Math.random() - 0.5) * ENVIRONMENT_CONFIG.OCEAN_SIZE,
            ENVIRONMENT_CONFIG.CLOUD_MIN_HEIGHT +
            Math.random() * (ENVIRONMENT_CONFIG.CLOUD_MAX_HEIGHT - ENVIRONMENT_CONFIG.CLOUD_MIN_HEIGHT),
            (Math.random() - 0.5) * ENVIRONMENT_CONFIG.OCEAN_SIZE
        );

        cloudGroup.userData = {
            speed: ENVIRONMENT_CONFIG.CLOUD_SPEED * (0.5 + Math.random() * 0.5),
            direction: new THREE.Vector3(
                (Math.random() - 0.5) * 2,
                0,
                (Math.random() - 0.5) * 2
            ).normalize()
        };

        scene.add(cloudGroup);
        environmentElements.clouds.push(cloudGroup);
    }
}

function createIslands() {
    environmentElements.islands = [];

    for (let i = 0; i < ENVIRONMENT_CONFIG.ISLAND_COUNT; i++) {
        const islandGroup = new THREE.Group();

        // Main island body
        const size = ENVIRONMENT_CONFIG.ISLAND_MIN_SIZE +
            Math.random() * (ENVIRONMENT_CONFIG.ISLAND_MAX_SIZE - ENVIRONMENT_CONFIG.ISLAND_MIN_SIZE);

        const islandGeometry = new THREE.ConeGeometry(size, size * 0.6, 8);
        const islandMaterial = new THREE.MeshPhongMaterial({
            color: 0x228B22,
            flatShading: true
        });

        const island = new THREE.Mesh(islandGeometry, islandMaterial);
        island.position.y = -size * 0.2;
        island.castShadow = true;
        island.receiveShadow = true;
        islandGroup.add(island);

        // Beach
        const beachGeometry = new THREE.CylinderGeometry(size * 1.2, size * 1.3, 5, 8);
        const beachMaterial = new THREE.MeshPhongMaterial({
            color: 0xC2B280,
            flatShading: true
        });

        const beach = new THREE.Mesh(beachGeometry, beachMaterial);
        beach.position.y = -2;
        islandGroup.add(beach);

        // Palm trees
        const treeCount = 3 + Math.floor(Math.random() * 5);
        for (let j = 0; j < treeCount; j++) {
            const tree = createPalmTree();
            const angle = (j / treeCount) * Math.PI * 2;
            const distance = size * 0.3 + Math.random() * size * 0.3;
            tree.position.set(
                Math.cos(angle) * distance,
                size * 0.2,
                Math.sin(angle) * distance
            );
            tree.scale.setScalar(0.5 + Math.random() * 0.5);
            islandGroup.add(tree);
        }

        // Position island
        let positionFound = false;
        let attempts = 0;

        while (!positionFound && attempts < 50) {
            const x = (Math.random() - 0.5) * ENVIRONMENT_CONFIG.OCEAN_SIZE * 0.8;
            const z = (Math.random() - 0.5) * ENVIRONMENT_CONFIG.OCEAN_SIZE * 0.8;

            // Check distance from center and other islands
            const distFromCenter = Math.sqrt(x * x + z * z);
            if (distFromCenter > CONFIG.ARENA_SIZE * 0.5) {
                let tooClose = false;

                for (let other of environmentElements.islands) {
                    const dist = new THREE.Vector3(x, 0, z).distanceTo(other.position);
                    if (dist < 200) {
                        tooClose = true;
                        break;
                    }
                }

                if (!tooClose) {
                    islandGroup.position.set(x, CONFIG.SEA_LEVEL, z);
                    positionFound = true;
                }
            }
            attempts++;
        }

        if (positionFound) {
            scene.add(islandGroup);
            environmentElements.islands.push(islandGroup);
        }
    }
}

function createPalmTree() {
    const treeGroup = new THREE.Group();

    // Trunk
    const trunkGeometry = new THREE.CylinderGeometry(2, 3, 20, 6);
    const trunkMaterial = new THREE.MeshPhongMaterial({
        color: 0x8B4513,
        flatShading: true
    });

    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = 10;
    trunk.castShadow = true;
    treeGroup.add(trunk);

    // Palm leaves
    const leafCount = 6;
    for (let i = 0; i < leafCount; i++) {
        const leafGeometry = new THREE.ConeGeometry(8, 20, 4);
        const leafMaterial = new THREE.MeshPhongMaterial({
            color: 0x228B22,
            flatShading: true
        });

        const leaf = new THREE.Mesh(leafGeometry, leafMaterial);
        const angle = (i / leafCount) * Math.PI * 2;
        leaf.position.set(
            Math.cos(angle) * 10,
            20,
            Math.sin(angle) * 10
        );
        leaf.rotation.z = angle + Math.PI / 4;
        leaf.rotation.x = Math.PI / 6;
        leaf.castShadow = true;
        treeGroup.add(leaf);
    }

    return treeGroup;
}

function createLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(
        ENVIRONMENT_CONFIG.AMBIENT_COLOR,
        ENVIRONMENT_CONFIG.AMBIENT_INTENSITY
    );
    scene.add(ambientLight);

    // Sun light
    const sunLight = new THREE.DirectionalLight(
        ENVIRONMENT_CONFIG.SUN_COLOR,
        ENVIRONMENT_CONFIG.SUN_INTENSITY
    );
    sunLight.position.set(500, 800, 300);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 4096;
    sunLight.shadow.mapSize.height = 4096;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 2000;
    sunLight.shadow.camera.left = -1000;
    sunLight.shadow.camera.right = 1000;
    sunLight.shadow.camera.top = 1000;
    sunLight.shadow.camera.bottom = -1000;
    scene.add(sunLight);

    environmentElements.sunLight = sunLight;

    // Create visible sun
    const sunGeometry = new THREE.SphereGeometry(50, 16, 16);
    const sunMaterial = new THREE.MeshBasicMaterial({
        color: 0xffff00,
        emissive: 0xffff00,
        emissiveIntensity: 1
    });

    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    sun.position.copy(sunLight.position);
    scene.add(sun);

    environmentElements.sun = sun;

    // Add sun rays
    const rayCount = 12;
    for (let i = 0; i < rayCount; i++) {
        const rayGeometry = new THREE.PlaneGeometry(200, 5);
        const rayMaterial = new THREE.MeshBasicMaterial({
            color: 0xffff88,
            transparent: true,
            opacity: 0.3,
            side: THREE.DoubleSide
        });

        const ray = new THREE.Mesh(rayGeometry, rayMaterial);
        ray.position.copy(sun.position);
        ray.rotation.z = (i / rayCount) * Math.PI * 2;
        scene.add(ray);

        if (!environmentElements.sunRays) environmentElements.sunRays = [];
        environmentElements.sunRays.push(ray);
    }
}

function createAtmosphere() {
    // Add fog for depth
    scene.fog = new THREE.Fog(
        ENVIRONMENT_CONFIG.FOG_COLOR,
        ENVIRONMENT_CONFIG.FOG_NEAR,
        ENVIRONMENT_CONFIG.FOG_FAR
    );

    // Create birds
    environmentElements.birds = [];
    const birdCount = 10;

    for (let i = 0; i < birdCount; i++) {
        const birdGroup = new THREE.Group();

        // Simple bird shape
        const bodyGeometry = new THREE.ConeGeometry(1, 3, 4);
        const bodyMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.rotation.z = Math.PI / 2;
        birdGroup.add(body);

        // Wings
        const wingGeometry = new THREE.PlaneGeometry(6, 1);
        const wingMaterial = new THREE.MeshBasicMaterial({
            color: 0x000000,
            side: THREE.DoubleSide
        });

        const leftWing = new THREE.Mesh(wingGeometry, wingMaterial);
        leftWing.position.z = 1;
        birdGroup.add(leftWing);

        const rightWing = new THREE.Mesh(wingGeometry, wingMaterial);
        rightWing.position.z = -1;
        birdGroup.add(rightWing);

        birdGroup.userData = {
            leftWing: leftWing,
            rightWing: rightWing,
            speed: 1 + Math.random() * 2,
            radius: 200 + Math.random() * 300,
            angle: Math.random() * Math.PI * 2,
            height: 50 + Math.random() * 100
        };

        scene.add(birdGroup);
        environmentElements.birds.push(birdGroup);
    }
}

function animateEnvironment() {
    function animate() {
        const time = Date.now() * 0.001;

        // Animate ocean waves
        if (environmentElements.ocean) {
            const positions = environmentElements.ocean.geometry.attributes.position;
            const vertices = positions.array;
            const originalVertices = environmentElements.oceanVertices;

            for (let i = 0; i < vertices.length; i += 3) {
                const x = originalVertices[i];
                const z = originalVertices[i + 2];

                vertices[i + 1] = Math.sin(x * 0.01 + time) *
                    Math.cos(z * 0.01 + time) *
                    ENVIRONMENT_CONFIG.WAVE_AMPLITUDE;
            }

            positions.needsUpdate = true;
            environmentElements.ocean.geometry.computeVertexNormals();
        }

        // Animate foam
        if (environmentElements.foam) {
            environmentElements.foam.material.opacity = 0.2 + Math.sin(time * 2) * 0.1;
            environmentElements.foam.position.y = CONFIG.SEA_LEVEL + 0.1 + Math.sin(time) * 0.2;
        }

        // Animate clouds
        environmentElements.clouds.forEach(cloud => {
            cloud.position.add(cloud.userData.direction.clone().multiplyScalar(cloud.userData.speed));

            // Wrap around
            if (Math.abs(cloud.position.x) > ENVIRONMENT_CONFIG.OCEAN_SIZE / 2) {
                cloud.position.x *= -1;
            }
            if (Math.abs(cloud.position.z) > ENVIRONMENT_CONFIG.OCEAN_SIZE / 2) {
                cloud.position.z *= -1;
            }

            // Gentle bobbing
            cloud.position.y += Math.sin(time + cloud.position.x * 0.01) * 0.1;
        });

        // Animate birds
        environmentElements.birds.forEach((bird, index) => {
            const data = bird.userData;
            data.angle += 0.01 * data.speed;

            bird.position.x = Math.cos(data.angle) * data.radius;
            bird.position.z = Math.sin(data.angle) * data.radius;
            bird.position.y = data.height + Math.sin(time * 2 + index) * 10;

            bird.lookAt(
                bird.position.x + Math.cos(data.angle + 0.1),
                bird.position.y,
                bird.position.z + Math.sin(data.angle + 0.1)
            );

            // Flapping wings
            const wingAngle = Math.sin(time * 10 + index) * 0.5;
            data.leftWing.rotation.x = wingAngle;
            data.rightWing.rotation.x = -wingAngle;
        });

        // Animate sun rays
        if (environmentElements.sunRays) {
            environmentElements.sunRays.forEach((ray, index) => {
                ray.rotation.z += 0.001;
                ray.material.opacity = 0.2 + Math.sin(time + index) * 0.1;
            });
        }

        // Animate palm trees (gentle swaying)
        environmentElements.islands.forEach(island => {
            island.children.forEach(child => {
                if (child.children.length > 1) { // It's a palm tree
                    child.rotation.z = Math.sin(time + child.position.x) * 0.05;
                }
            });
        });

        requestAnimationFrame(animate);
    }

    animate();
}

// Water interaction effects
function createWaterSplash(position) {
    const splashCount = 20;

    for (let i = 0; i < splashCount; i++) {
        const dropletGeometry = new THREE.SphereGeometry(0.5 + Math.random() * 1);
        const dropletMaterial = new THREE.MeshBasicMaterial({
            color: 0x4488ff,
            transparent: true,
            opacity: 0.8
        });

        const droplet = new THREE.Mesh(dropletGeometry, dropletMaterial);
        droplet.position.copy(position);

        const velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 10,
            5 + Math.random() * 10,
            (Math.random() - 0.5) * 10
        );

        scene.add(droplet);

        const animateDroplet = () => {
            droplet.position.add(velocity);
            velocity.y -= 0.5; // Gravity
            dropletMaterial.opacity *= 0.95;

            if (droplet.position.y < CONFIG.SEA_LEVEL || dropletMaterial.opacity < 0.01) {
                scene.remove(droplet);
            } else {
                requestAnimationFrame(animateDroplet);
            }
        };

        animateDroplet();
    }

    // Create ripples
    createWaterRipple(position);
}

function createWaterRipple(position) {
    const rippleGeometry = new THREE.RingGeometry(1, 5, 32);
    const rippleMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide
    });

    const ripple = new THREE.Mesh(rippleGeometry, rippleMaterial);
    ripple.position.copy(position);
    ripple.position.y = CONFIG.SEA_LEVEL + 0.1;
    ripple.rotation.x = -Math.PI / 2;
    scene.add(ripple);

    const animateRipple = () => {
        ripple.scale.multiplyScalar(1.1);
        rippleMaterial.opacity *= 0.95;

        if (rippleMaterial.opacity > 0.01) {
            requestAnimationFrame(animateRipple);
        } else {
            scene.remove(ripple);
        }
    };

    animateRipple();
}

function createWaterImpact(position) {
    createWaterSplash(position);

    // Create splash column
    const columnGeometry = new THREE.CylinderGeometry(2, 4, 10, 8);
    const columnMaterial = new THREE.MeshBasicMaterial({
        color: 0x88ccff,
        transparent: true,
        opacity: 0.7
    });

    const column = new THREE.Mesh(columnGeometry, columnMaterial);
    column.position.copy(position);
    column.position.y = CONFIG.SEA_LEVEL + 5;
    scene.add(column);

    const animateColumn = () => {
        column.scale.y *= 0.9;
        column.position.y -= 0.5;
        columnMaterial.opacity *= 0.9;

        if (columnMaterial.opacity > 0.01) {
            requestAnimationFrame(animateColumn);
        } else {
            scene.remove(column);
        }
    };

    animateColumn();
}

function createWaterExplosion(position, color) {
    // Large water explosion when ship crashes
    const explosionParts = 50;

    for (let i = 0; i < explosionParts; i++) {
        const size = 1 + Math.random() * 3;
        const geometry = new THREE.SphereGeometry(size);
        const material = new THREE.MeshBasicMaterial({
            color: Math.random() > 0.5 ? 0x4488ff : color,
            transparent: true,
            opacity: 0.8
        });

        const part = new THREE.Mesh(geometry, material);
        part.position.copy(position);

        const velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 30,
            10 + Math.random() * 20,
            (Math.random() - 0.5) * 30
        );

        scene.add(part);

        const animatePart = () => {
            part.position.add(velocity);
            velocity.y -= 0.8;
            material.opacity *= 0.96;

            if (part.position.y < CONFIG.SEA_LEVEL) {
                createWaterRipple(part.position);
                scene.remove(part);
            } else if (material.opacity > 0.01) {
                requestAnimationFrame(animatePart);
            } else {
                scene.remove(part);
            }
        };

        animatePart();
    }

    // Create large expanding ripple
    for (let i = 0; i < 3; i++) {
        setTimeout(() => {
            const ripple = new THREE.RingGeometry(10 * i, 15 * i, 32);
            const rippleMat = new THREE.MeshBasicMaterial({
                color: 0xffffff,
                transparent: true,
                opacity: 0.6,
                side: THREE.DoubleSide
            });

            const ring = new THREE.Mesh(ripple, rippleMat);
            ring.position.copy(position);
            ring.position.y = CONFIG.SEA_LEVEL + 0.1;
            ring.rotation.x = -Math.PI / 2;
            scene.add(ring);

            const expandRing = () => {
                ring.scale.multiplyScalar(1.15);
                rippleMat.opacity *= 0.92;

                if (rippleMat.opacity > 0.01) {
                    requestAnimationFrame(expandRing);
                } else {
                    scene.remove(ring);
                }
            };

            expandRing();
        }, i * 200);
    }
}