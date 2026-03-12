export const EMPIRE_SHIP_STATS = {
    // UNSC Mako-class Corvette
    FRIGATE_LIGHT: {
        type: 'FRIGATE_LIGHT',
        name: 'Mako Corvette',
        width: 22, height: 50,
        color: 0xbdc3c7, 
        maxHealth: 450,
        thrust: 650, 
        maxVelocity: 420, 
        turnRadius: 120,    // Tight, agile arc
        spinSpeed: 60,     // Fast stationary rotation
        mass: 1,
        angularDrag: 3600, 
        drag: 0.08,
        maxCapacity: 2,
        macDamage: 200,
        macCooldown: 4000,
        shield: 0,
        armor: 80,
        hardpoints: [{ x: 0, y: -25 }]
    },

    // UNSC Paris-class Heavy Frigate
    FRIGATE: {
        type: 'FRIGATE',
        name: 'Paris-class Frigate',
        width: 26, height: 70,
        color: 0x95a5a6, 
        maxHealth: 750,
        thrust: 480, 
        maxVelocity: 340, 
        turnRadius: 200,
        spinSpeed: 45,
        mass: 2.5,
        angularDrag: 3000, 
        drag: 0.12,
        maxCapacity: 4,
        macDamage: 400,
        macCooldown: 5000,
        shield: 0,
        armor: 120,
        hardpoints: [{ x: 0, y: -35 }]
    },

    // UNSC Halberd-class Destroyer
    DESTROYER: {
        type: 'DESTROYER',
        name: 'Halberd Destroyer',
        width: 34, height: 90,
        color: 0x7f8c8d,
        maxHealth: 2000,
        thrust: 360,
        maxVelocity: 270,
        turnRadius: 380,
        spinSpeed: 30,
        mass: 8,
        angularDrag: 2400,
        drag: 0.18,
        maxCapacity: 6,
        macDamage: 700,
        macCooldown: 5500,
        shield: 0,
        armor: 250,
        hardpoints: [{ x: -12, y: -45 }, { x: 12, y: -45 }]
    },

    // UNSC Marathon-class Heavy Cruiser
    CRUISER: {
        type: 'CRUISER',
        name: 'Marathon Cruiser',
        width: 50, height: 160,
        color: 0x5d6d7e,
        maxHealth: 7500,
        thrust: 260,
        maxVelocity: 190,
        turnRadius: 650,
        spinSpeed: 15,
        mass: 40,
        angularDrag: 1700,
        drag: 0.28,
        maxCapacity: 12,
        macDamage: 1600,
        macCooldown: 7000,
        shield: 0,
        armor: 600,
        hardpoints: [{ x: 0, y: -60 }, { x: -18, y: -20 }, { x: 18, y: -20 }]
    },

    // UNSC Valiant-class Super-Heavy Cruiser
    BATTLESHIP: {
        type: 'BATTLESHIP',
        name: 'Valiant Super-Heavy',
        width: 70, height: 210,
        color: 0x34495e,
        maxHealth: 18000,
        thrust: 160,
        maxVelocity: 120,
        turnRadius: 950,
        spinSpeed: 8,
        mass: 150,
        angularDrag: 1300,
        drag: 0.38,
        maxCapacity: 20,
        macDamage: 3200,
        macCooldown: 9000,
        shield: 0,
        armor: 1200,
        hardpoints: [
            { x: 0, y: -80 }, { x: -30, y: -30 }, { x: 30, y: -30 },
            { x: -25, y: 50 }, { x: 25, y: 50 }
        ]
    },

    // UNSC Infinity-class Supercarrier
    DREADNAUGHT: {
        type: 'DREADNAUGHT',
        name: 'Infinity Supercarrier',
        width: 120, height: 380,
        color: 0x2c3e50,
        maxHealth: 100000, 
        thrust: 110,
        maxVelocity: 80,
        turnRadius: 1800,   // Massive arc
        spinSpeed: 4,      // Barely turns stationary
        mass: 1000,
        angularDrag: 800,
        drag: 0.55,
        maxCapacity: 48,
        macDamage: 12000,
        macCooldown: 12000,
        shield: 50000,
        armor: 4000,
        hardpoints: [
            { x: 0, y: -150 }, { x: -55, y: -70 }, { x: 55, y: -70 },
            { x: -60, y: 10 }, { x: 60, y: 10 }, { x: -40, y: 120 }, { x: 40, y: 120 }
        ]
    }
};