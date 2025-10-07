const level4 = {
    walls: [
        // Outer boundary
        { x: 0, y: 0, width: 800, height: 10 },
        { x: 0, y: 590, width: 800, height: 10 },
        { x: 0, y: 0, width: 10, height: 600 },
        { x: 790, y: 0, width: 10, height: 600 },

        // Central "arena" walls
        { x: 250, y: 200, width: 300, height: 20 },
        { x: 250, y: 400, width: 300, height: 20 },

        // Maze-like corridors
        { x: 100, y: 100, width: 20, height: 400 },
        { x: 700, y: 100, width: 20, height: 400 },
        { x: 100, y: 100, width: 200, height: 20 },
        { x: 500, y: 100, width: 200, height: 20 },
        { x: 100, y: 500, width: 200, height: 20 },
        { x: 500, y: 500, width: 200, height: 20 },

        // Inner obstacles
        { x: 400, y: 50, width: 20, height: 100 },
        { x: 400, y: 450, width: 20, height: 100 },
        { x: 200, y: 300, width: 100, height: 20 },
        { x: 500, y: 300, width: 100, height: 20 }
    ],
    playerStart: {
        x: 50,
        y: 300,
        angle: 0
    },
    enemies: [
        // --- Heavy Tanks (x3) ---
        {
            x: 400, y: 300, width: 50, height: 35, color: '#8A2BE2', speed: 1, angle: -Math.PI / 2, rotationSpeed: 0.015, turretAngle: 0, health: 4, maxHealth: 4, tankType: 'heavy',
            ai: { moveTimer: 0, state: 'guard', guardPoint: { x: 400, y: 300 }, guardRadius: 50 },
            shootTimer: 0, fireRate: 70
        },
        {
            x: 200, y: 150, width: 50, height: 35, color: '#8A2BE2', speed: 1, angle: 0, rotationSpeed: 0.015, turretAngle: 0, health: 4, maxHealth: 4, tankType: 'heavy',
            ai: { moveTimer: 0, state: 'guard', guardPoint: { x: 200, y: 150 }, guardRadius: 100 },
            shootTimer: 30, fireRate: 70
        },
        {
            x: 600, y: 450, width: 50, height: 35, color: '#8A2BE2', speed: 1, angle: Math.PI, rotationSpeed: 0.015, turretAngle: 0, health: 4, maxHealth: 4, tankType: 'heavy',
            ai: { moveTimer: 0, state: 'guard', guardPoint: { x: 600, y: 450 }, guardRadius: 100 },
            shootTimer: 60, fireRate: 70
        },

        // --- Scout Tanks (x3) ---
        {
            x: 750, y: 50, angle: Math.PI, width: 28, height: 18, color: '#87CEEB', speed: 3.5, rotationSpeed: 0.07, turretAngle: 0, health: 1, maxHealth: 1, tankType: 'scout',
            ai: { moveTimer: 0, state: 'skirmish', safeDistance: 150 },
            shootTimer: 20, fireRate: 40
        },
        {
            x: 750, y: 550, angle: Math.PI, width: 28, height: 18, color: '#87CEEB', speed: 3.5, rotationSpeed: 0.07, turretAngle: 0, health: 1, maxHealth: 1, tankType: 'scout',
            ai: { moveTimer: 0, state: 'skirmish', safeDistance: 150 },
            shootTimer: 40, fireRate: 40
        },
        {
            x: 400, y: 250, angle: Math.PI / 2, width: 28, height: 18, color: '#87CEEB', speed: 4, rotationSpeed: 0.08, turretAngle: 0, health: 1, maxHealth: 1, tankType: 'scout',
            ai: { moveTimer: 0, state: 'skirmish', safeDistance: 180 },
            shootTimer: 0, fireRate: 35
        },

        // --- Standard Tanks (x3) ---
        {
            x: 150, y: 50, width: 40, height: 25, color: 'red', speed: 1.5, angle: 0, rotationSpeed: 0.02, turretAngle: 0, health: 2, maxHealth: 2,
            ai: { moveTimer: 0, state: 'maintain_distance', targetAngle: 0, safeDistance: 200, attackChance: 0.02 },
            shootTimer: 0, fireRate: 90
        },
        {
            x: 150, y: 550, width: 40, height: 25, color: 'red', speed: 1.5, angle: Math.PI, rotationSpeed: 0.02, turretAngle: 0, health: 2, maxHealth: 2,
            ai: { moveTimer: 0, state: 'maintain_distance', targetAngle: 0, safeDistance: 200, attackChance: 0.02 },
            shootTimer: 50, fireRate: 90
        },
        {
            x: 400, y: 150, width: 40, height: 25, color: 'red', speed: 1.8, angle: -Math.PI/2, rotationSpeed: 0.025, turretAngle: 0, health: 2, maxHealth: 2,
            ai: { moveTimer: 0, state: 'approach_player', targetAngle: 0, safeDistance: 150, attackChance: 0.03 },
            shootTimer: 25, fireRate: 80
        }
    ]
};