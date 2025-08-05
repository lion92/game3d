// Game Configuration
const CONFIG = {
    SHIPS: 8,
    ARENA_SIZE: 500,
    SHIP_SPEED: 6,
    BOOST_SPEED: 12,
    LASER_SPEED: 20,
    MISSILE_SPEED: 8,
    SHIP_HP: 100,
    SHIELD_HP: 50,
    DAMAGE: 15,
    MISSILE_DAMAGE: 30,
    AI_LEARNING_RATE: 0.1,
    NEURAL_LAYERS: [16, 32, 24, 12],
    BATTLE_TIME: 300,
    POWERUP_SPAWN_RATE: 0.02,
    DODGE_COOLDOWN: 1000,
    SPECIAL_COOLDOWN: 3000,
    SEA_LEVEL: 0,
    MIN_FLIGHT_HEIGHT: 20,
    MAX_FLIGHT_HEIGHT: 300
};

// Ship configurations with AI personalities - now as fighter jets
const SHIP_CONFIGS = [
    {
        name: 'PHOENIX',
        color: 0xff0000,
        emissive: 0xff0000,
        personality: 'aggressive',
        weapon: 'plasma'
    },
    {
        name: 'SEAGULL',
        color: 0x00ffff,
        emissive: 0x00ffff,
        personality: 'defensive',
        weapon: 'shield'
    },
    {
        name: 'ALBATROSS',
        color: 0xff00ff,
        emissive: 0xff00ff,
        personality: 'balanced',
        weapon: 'quantum'
    },
    {
        name: 'EAGLE',
        color: 0xffd700,
        emissive: 0xffd700,
        personality: 'sniper',
        weapon: 'railgun'
    },
    {
        name: 'FALCON',
        color: 0x00ff00,
        emissive: 0x00ff00,
        personality: 'flanker',
        weapon: 'spread'
    },
    {
        name: 'HAWK',
        color: 0x9400d3,
        emissive: 0x9400d3,
        personality: 'hunter',
        weapon: 'missile'
    },
    {
        name: 'OSPREY',
        color: 0xff69b4,
        emissive: 0xff69b4,
        personality: 'tactical',
        weapon: 'emp'
    },
    {
        name: 'CONDOR',
        color: 0x1e90ff,
        emissive: 0x1e90ff,
        personality: 'adaptive',
        weapon: 'adaptive'
    }
];

// Environment settings
const ENVIRONMENT_CONFIG = {
    // Sky settings
    SKY_COLOR_TOP: 0x87CEEB,
    SKY_COLOR_HORIZON: 0xFFB6C1,
    FOG_COLOR: 0xB0E0E6,
    FOG_NEAR: 100,
    FOG_FAR: 2000,

    // Ocean settings
    OCEAN_COLOR: 0x006994,
    OCEAN_SIZE: 3000,
    WAVE_AMPLITUDE: 2,
    WAVE_FREQUENCY: 0.1,

    // Clouds settings
    CLOUD_COUNT: 30,
    CLOUD_MIN_HEIGHT: 150,
    CLOUD_MAX_HEIGHT: 250,
    CLOUD_SPEED: 0.5,

    // Islands settings
    ISLAND_COUNT: 5,
    ISLAND_MIN_SIZE: 50,
    ISLAND_MAX_SIZE: 150,

    // Lighting
    SUN_COLOR: 0xfff5e6,
    SUN_INTENSITY: 1.5,
    AMBIENT_COLOR: 0x404080,
    AMBIENT_INTENSITY: 0.4
};