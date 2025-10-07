const level2 = {
    walls: [
        // Existing walls
        { x: 100, y: 100, width: 20, height: 150 },
        { x: 100, y: 350, width: 20, height: 150 },
        { x: 700, y: 100, width: 20, height: 150 },
        { x: 700, y: 350, width: 20, height: 150 },
        { x: 350, y: 280, width: 100, height: 20 },

        // New walls for player cover and map complexity
        { x: 250, y: 100, width: 100, height: 20 },
        { x: 250, y: 480, width: 100, height: 20 },
        { x: 200, y: 250, width: 20, height: 100 },
        { x: 550, y: 150, width: 20, height: 100 },
        { x: 550, y: 400, width: 20, height: 100 }
    ],
    playerStart: {
        x: 150,
        y: 300,
        angle: 0
    },
    enemies: [
        {
            x: 400,
            y: 350, // Moved to avoid spawning on a wall
            width: 50,
            height: 35,
            color: '#8A2BE2',
            speed: 1,
            angle: -Math.PI / 2,
            rotationSpeed: 0.015,
            turretAngle: 0,
            health: 4,
            maxHealth: 4,
            tankType: 'heavy',
            ai: {
                moveTimer: 0,
                state: 'guard',
                guardPoint: { x: 400, y: 300 },
                guardRadius: 200,
            },
            shootTimer: 0,
            fireRate: 75
        }
    ]
};