const level3 = {
    walls: [
        // A more open layout with some large obstacles
        { x: 200, y: 150, width: 400, height: 20 },
        { x: 200, y: 450, width: 400, height: 20 },
        { x: 150, y: 250, width: 20, height: 100 },
        { x: 650, y: 250, width: 20, height: 100 },
    ],
    playerStart: {
        x: 400,
        y: 300,
        angle: -Math.PI / 2
    },
    enemies: [
        // Scout 1: Top-Right
        {
            x: 700, y: 100, angle: 0,
            width: 28, height: 18, color: '#87CEEB', speed: 3.5, rotationSpeed: 0.07, turretAngle: 0, health: 1, maxHealth: 1, tankType: 'scout',
            ai: { moveTimer: 0, state: 'skirmish', safeDistance: 200 },
            shootTimer: 20, fireRate: 40
        },
        // Scout 2: Bottom-Left
        {
            x: 100, y: 500, angle: Math.PI,
            width: 28, height: 18, color: '#87CEEB', speed: 3.5, rotationSpeed: 0.07, turretAngle: 0, health: 1, maxHealth: 1, tankType: 'scout',
            ai: { moveTimer: 0, state: 'skirmish', safeDistance: 200 },
            shootTimer: 40, fireRate: 40
        }
    ]
};