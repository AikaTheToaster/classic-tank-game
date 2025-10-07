const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const mainMenu = document.getElementById('mainMenu');
const normalModeBtn = document.getElementById('normalModeBtn');
const speedrunModeBtn = document.getElementById('speedrunModeBtn');
const gameTitle = document.getElementById('gameTitle');
const timerElement = document.getElementById('timer');
const finalTimeElement = document.getElementById('finalTime');

const victoryScreen = document.getElementById('victoryScreen');
const defeatScreen = document.getElementById('defeatScreen');
const replayVictoryBtn = document.getElementById('replayVictoryBtn');
const nextLevelBtn = document.getElementById('nextLevelBtn');
const replayDefeatBtn = document.getElementById('replayDefeatBtn');
const backToMenuVictoryBtn = document.getElementById('backToMenuVictoryBtn');
const backToMenuDefeatBtn = document.getElementById('backToMenuDefeatBtn');

// Mouse position
const mouse = {
    x: 0,
    y: 0
};

// --- Game State ---
let gameOver = false;
let currentLevel = 1;
let walls = [];
let enemies = [];
let gameMode = 'normal'; // 'normal' or 'speedrun'
let speedrunStartTime;
let speedrunInterval;

// --- Player Tank ---
const player = {
    x: canvas.width / 4,
    y: canvas.height / 2,
    width: 40,
    height: 25,
    color: 'green',
    speed: 2,
    angle: 0,
    rotationSpeed: 0.04,
    turretAngle: 0,
    health: 2,
    maxHealth: 2
};

// --- Level Data ---
const levels = {
    1: {
        walls: [
            { x: 150, y: 100, width: 20, height: 200 },
            { x: 600, y: 300, width: 20, height: 200 },
            { x: 300, y: 150, width: 200, height: 20 },
            { x: 300, y: 450, width: 200, height: 20 }
        ],
        playerStart: {
            x: canvas.width / 4,
            y: canvas.height / 2,
            angle: 0
        },
        enemies: [
            {
                x: canvas.width * 0.8,
                y: canvas.height / 2,
                width: 40,
                height: 25,
                color: 'red',
                speed: 1.5,
                angle: -Math.PI,
                rotationSpeed: 0.02,
                turretAngle: 0,
                health: 2,
                maxHealth: 2,
                ai: {
                    moveTimer: 0,
                    state: 'maintain_distance',
                    targetAngle: Math.random() * 2 * Math.PI,
                    safeDistance: 200,
                    attackChance: 0.01
                },
                shootTimer: 0,
                fireRate: 90
            }
        ]
    },
    2: level2, // from level2.js
    3: level3, // from level3.js
    4: level4 // from level4.js
};


// --- Keyboard input handling ---
const keys = {
    w: false,
    a: false,
    s: false,
    d: false
};

// --- Game Objects ---
const playerBullets = [];
const enemyBullets = [];
const bulletSpeed = 5;

// =================== DRAW FUNCTIONS ===================
function drawTank(tank) {
    ctx.save();
    ctx.translate(tank.x, tank.y);
    ctx.rotate(tank.angle);
    ctx.fillStyle = tank.color;

    if (tank.tankType === 'heavy') {
        // Main body
        ctx.fillRect(-tank.width / 2, -tank.height / 2, tank.width, tank.height);
        // Extra armor plating look
        ctx.fillStyle = '#6a1a9e'; // Darker purple
        ctx.fillRect(-tank.width / 2 + 5, -tank.height / 2 - 5, tank.width - 10, 5);
        ctx.fillRect(-tank.width / 2 + 5, tank.height / 2, tank.width - 10, 5);
    } else if (tank.tankType === 'scout') {
        // Scout body - rounded look
        ctx.fillStyle = '#87CEEB'; // Light Sky Blue
        ctx.fillRect(-tank.width / 2, -tank.height / 2, tank.width, tank.height);
        ctx.fillStyle = '#5F9EA0'; // Cadet Blue
        ctx.fillRect(-tank.width / 2 + 5, -tank.height / 2 - 3, tank.width - 10, tank.height + 6);
    } else {
        // Standard tank body (player or default enemy)
        ctx.fillRect(-tank.width / 2, -tank.height / 2, tank.width, tank.height);
    }

    ctx.restore();

    // Draw turret
    ctx.save();
    ctx.translate(tank.x, tank.y);
    ctx.rotate(tank.turretAngle);
    if (tank.tankType === 'heavy') {
        ctx.fillStyle = '#4a0072'; // Even darker purple for turret
        ctx.fillRect(-7, -7, 55, 14); // Bigger turret
    } else if (tank.tankType === 'scout') {
        ctx.fillStyle = '#4682B4'; // Steel Blue
        ctx.fillRect(-4, -4, 40, 8); // Smaller turret
    } else {
        ctx.fillStyle = tank.color === 'green' ? 'darkgreen' : (tank.color === 'red' ? 'darkred' : '#555');
        ctx.fillRect(-5, -5, 45, 10);
    }
    ctx.restore();
}

function drawBullets() {
    const allBullets = [...playerBullets, ...enemyBullets];
    allBullets.forEach(bullet => {
        ctx.beginPath();
        ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
        ctx.fillStyle = bullet.color;
        ctx.fill();
    });
}

function drawWalls() {
    ctx.fillStyle = '#888';
    walls.forEach(wall => {
        ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
    });
}

function clear() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// =================== UPDATE FUNCTIONS ===================
function updatePlayer() {
    const prevX = player.x;
    const prevY = player.y;

    if (keys.a) player.angle -= player.rotationSpeed;
    if (keys.d) player.angle += player.rotationSpeed;
    if (keys.w) {
        player.x += Math.cos(player.angle) * player.speed;
        player.y += Math.sin(player.angle) * player.speed;
    }
    if (keys.s) {
        player.x -= Math.cos(player.angle) * player.speed;
        player.y -= Math.sin(player.angle) * player.speed;
    }

    player.turretAngle = Math.atan2(mouse.y - player.y, mouse.x - player.x);

    if (isColliding(player)) {
        player.x = prevX;
        player.y = prevY;
    }
}

function updateEnemies() {
    enemies.forEach(enemy => {
        const prevX = enemy.x;
        const prevY = enemy.y;

        const dx = player.x - enemy.x;
        const dy = player.y - enemy.y;
        const distanceToPlayer = Math.sqrt(dx * dx + dy * dy);

        // --- AI LOGIC ---
        if (enemy.ai.state === 'guard') {
            const distFromGuardPoint = Math.sqrt(Math.pow(enemy.x - enemy.ai.guardPoint.x, 2) + Math.pow(enemy.y - enemy.ai.guardPoint.y, 2));
            if (distFromGuardPoint > enemy.ai.guardRadius) {
                // Too far from guard point, return to it
                enemy.ai.targetAngle = Math.atan2(enemy.ai.guardPoint.y - enemy.y, enemy.ai.guardPoint.x - enemy.x);
            } else {
                // Within guard radius, so turn towards player
                enemy.ai.targetAngle = Math.atan2(dy, dx);
            }
        } else if (enemy.ai.state === 'skirmish') {
            if (distanceToPlayer < enemy.ai.safeDistance) {
                // Too close, back away
                enemy.ai.targetAngle = Math.atan2(dy, dx) + Math.PI;
            } else if (distanceToPlayer > enemy.ai.safeDistance * 1.5) {
                // Too far, close in
                enemy.ai.targetAngle = Math.atan2(dy, dx);
            } else {
                // In the sweet spot, so strafe
                enemy.ai.moveTimer--;
                if (enemy.ai.moveTimer <= 0) {
                    // Pick a new strafing direction (perpendicular to player)
                    const angleToPlayer = Math.atan2(dy, dx);
                    enemy.ai.targetAngle = angleToPlayer + (Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2);
                    enemy.ai.moveTimer = Math.random() * 60 + 30; // Strafe for 0.5-1.5 seconds
                }
            }
        } else { // Default AI (maintain_distance and approach_player)
            if (enemy.ai.state === 'maintain_distance') {
                if (distanceToPlayer < enemy.ai.safeDistance) {
                    enemy.ai.targetAngle = Math.atan2(dy, dx) + Math.PI;
                } else if (Math.random() < enemy.ai.attackChance) {
                    enemy.ai.state = 'approach_player';
                    enemy.ai.moveTimer = 0;
                } else {
                    enemy.ai.targetAngle = Math.random() * 2 * Math.PI;
                }
            } else if (enemy.ai.state === 'approach_player') {
                if (distanceToPlayer > enemy.ai.safeDistance * 1.5) {
                    enemy.ai.state = 'maintain_distance';
                    enemy.ai.moveTimer = 0;
                } else {
                    enemy.ai.targetAngle = Math.atan2(dy, dx);
                }
            }
        }

        // Turret always aims at player
        enemy.turretAngle = Math.atan2(dy, dx);

        // Shooting logic
        enemy.shootTimer--;
        if (enemy.shootTimer <= 0) {
            const turretLength = enemy.tankType === 'heavy' ? 55 : 45;
            const bulletStartX = enemy.x + Math.cos(enemy.turretAngle) * turretLength;
            const bulletStartY = enemy.y + Math.sin(enemy.turretAngle) * turretLength;

            enemyBullets.push({
                x: bulletStartX,
                y: bulletStartY,
                radius: 5,
                color: 'orange',
                angle: enemy.turretAngle,
                speed: bulletSpeed,
                bounces: 0
            });
            enemy.shootTimer = enemy.fireRate;
        }

        // Movement logic
        const angleDiff = normalizeAngle(enemy.ai.targetAngle - enemy.angle);
        enemy.angle += Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), enemy.rotationSpeed);

        enemy.x += Math.cos(enemy.angle) * enemy.speed;
        enemy.y += Math.sin(enemy.angle) * enemy.speed;

        // Collision handling
        if (isColliding(enemy)) {
            enemy.x = prevX;
            enemy.y = prevY;
            enemy.angle += Math.PI / 2; // Turn 90 degrees on collision
            if (enemy.ai.state === 'guard') {
                // If guarding and stuck, just pick a random new direction
                enemy.ai.targetAngle = Math.random() * 2 * Math.PI;
            } else {
                enemy.ai.moveTimer = 0;
                enemy.ai.state = 'maintain_distance';
            }
        }
    });
}

function updateBullets() {
    const allBullets = [...playerBullets, ...enemyBullets];
    for (let i = allBullets.length - 1; i >= 0; i--) {
        const bullet = allBullets[i];
        bullet.x += Math.cos(bullet.angle) * bullet.speed;
        bullet.y += Math.sin(bullet.angle) * bullet.speed;

        let bounced = false;
        for (const wall of walls) {
            if (bullet.x > wall.x && bullet.x < wall.x + wall.width && bullet.y > wall.y && bullet.y < wall.y + wall.height) {
                const prevBulletX = bullet.x - Math.cos(bullet.angle) * bullet.speed;
                if (prevBulletX <= wall.x || prevBulletX >= wall.x + wall.width) bullet.angle = Math.PI - bullet.angle;
                else bullet.angle = -bullet.angle;
                bullet.bounces++;
                bounced = true;
                break;
            }
        }

        if (bounced && bullet.bounces >= 3) {
            removeBullet(bullet);
            continue;
        }

        if (bullet.x < 0 || bullet.x > canvas.width || bullet.y < 0 || bullet.y > canvas.height) {
            bullet.bounces++;
            if (bullet.x < 0 || bullet.x > canvas.width) bullet.angle = Math.PI - bullet.angle;
            if (bullet.y < 0 || bullet.y > canvas.height) bullet.angle = -bullet.angle;
        }


        if (bullet.bounces >= 3) {
            removeBullet(bullet);
        }
    }
}

function updateTimer() {
    const elapsedTime = Date.now() - speedrunStartTime;
    const hours = Math.floor(elapsedTime / 3600000);
    const minutes = Math.floor((elapsedTime % 3600000) / 60000);
    const seconds = Math.floor((elapsedTime % 60000) / 1000);
    const milliseconds = Math.floor((elapsedTime % 1000) / 10);

    timerElement.textContent = `Time: ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(milliseconds).padStart(2, '0')}`;
}

// =================== HELPER FUNCTIONS ===================
function normalizeAngle(angle) {
    while (angle > Math.PI) angle -= 2 * Math.PI;
    while (angle < -Math.PI) angle += 2 * Math.PI;
    return angle;
}

function isColliding(tank) {
    if (tank.x - tank.width / 2 < 0 || tank.x + tank.width / 2 > canvas.width || tank.y - tank.height / 2 < 0 || tank.y + tank.height / 2 > canvas.height) {
        return true;
    }
    for (const wall of walls) {
        if (tank.x - tank.width / 2 < wall.x + wall.width && tank.x + tank.width / 2 > wall.x && tank.y - tank.height / 2 < wall.y + wall.height && tank.y + tank.height / 2 > wall.y) {
            return true;
        }
    }
    return false;
}

function removeBullet(bullet) {
    let index = playerBullets.indexOf(bullet);
    if (index > -1) playerBullets.splice(index, 1);

    index = enemyBullets.indexOf(bullet);
    if (index > -1) enemyBullets.splice(index, 1);
}

function checkBulletCollisions() {
    for (let i = playerBullets.length - 1; i >= 0; i--) {
        const bullet = playerBullets[i];
        for (let j = enemies.length - 1; j >= 0; j--) {
            const enemy = enemies[j];
            if (bullet.x + bullet.radius > enemy.x - enemy.width / 2 &&
                bullet.x - bullet.radius < enemy.x + enemy.width / 2 &&
                bullet.y + bullet.radius > enemy.y - enemy.height / 2 &&
                bullet.y - bullet.radius < enemy.y + enemy.height / 2) {
                enemy.health--;
                removeBullet(bullet);
                if (enemy.health <= 0) {
                    enemies.splice(j, 1);
                }
                checkWinCondition();
            }
        }
    }

    for (let i = enemyBullets.length - 1; i >= 0; i--) {
        const bullet = enemyBullets[i];
        if (bullet.x + bullet.radius > player.x - player.width / 2 &&
            bullet.x - bullet.radius < player.x + player.width / 2 &&
            bullet.y + bullet.radius > player.y - player.height / 2 &&
            bullet.y - bullet.radius < player.y + player.height / 2) {
            player.health--;
            removeBullet(bullet);
            checkWinCondition();
        }
    }
}

function checkWinCondition() {
    if (player.health <= 0) {
        player.color = 'grey';
        gameOver = true;
        if (gameMode === 'speedrun') {
            clearInterval(speedrunInterval);
            replayDefeatBtn.style.display = 'none';
            backToMenuDefeatBtn.style.display = 'block';
        } else {
            replayDefeatBtn.style.display = 'block';
            backToMenuDefeatBtn.style.display = 'none';
        }
        defeatScreen.style.display = 'flex';
        return;
    }

    if (enemies.length === 0) {
        gameOver = true;
        const isLastLevel = !levels[currentLevel + 1];

        if (gameMode === 'speedrun') {
            if (isLastLevel) {
                clearInterval(speedrunInterval);
                finalTimeElement.textContent = `Final Time: ${timerElement.textContent.replace('Time: ', '')}`;
                finalTimeElement.style.display = 'block';
                nextLevelBtn.style.display = 'none';
                replayVictoryBtn.style.display = 'none';
                backToMenuVictoryBtn.style.display = 'block';
                victoryScreen.style.display = 'flex';
            } else {
                currentLevel++;
                resetGame();
            }
        } else {
            replayVictoryBtn.style.display = 'block';
            backToMenuVictoryBtn.style.display = 'none';
            if (isLastLevel) {
                nextLevelBtn.style.display = 'none';
            } else {
                nextLevelBtn.style.display = 'block';
            }
            victoryScreen.style.display = 'flex';
        }
    }
}

function loadLevel(levelNumber) {
    const levelData = levels[levelNumber];
    if (!levelData) {
        console.error("Level not found:", levelNumber);
        return;
    }

    walls = levelData.walls;

    player.x = levelData.playerStart.x;
    player.y = levelData.playerStart.y;
    player.angle = levelData.playerStart.angle;
    player.health = player.maxHealth;
    player.color = 'green';

    enemies = JSON.parse(JSON.stringify(levelData.enemies));

    playerBullets.length = 0;
    enemyBullets.length = 0;
}


function resetGame() {
    gameOver = false;
    victoryScreen.style.display = 'none';
    defeatScreen.style.display = 'none';
    loadLevel(currentLevel);
    update();
}

function goToNextLevel() {
    currentLevel++;
    if (!levels[currentLevel]) {
        alert("You've completed all levels!");
        currentLevel = 1; // or some other behavior
    }
    resetGame();
}


// =================== MAIN GAME LOOP ===================
function update() {
    if (gameOver) return;
    clear();
    updatePlayer();
    updateEnemies();
    updateBullets();
    checkBulletCollisions();
    drawWalls();
    drawTank(player);
    enemies.forEach(enemy => drawTank(enemy));
    drawBullets();
    requestAnimationFrame(update);
}

// =================== EVENT LISTENERS ===================
function keyDown(e) {
    if (keys.hasOwnProperty(e.key)) {
        keys[e.key] = true;
    }
    if (e.key === 'Insert' && currentLevel === 4) {
        enemies = [];
        checkWinCondition();
    }
}
function keyUp(e) { if (keys.hasOwnProperty(e.key)) keys[e.key] = false; }
function mouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
}

function shoot() {
    const turretLength = 45;
    const bulletStartX = player.x + Math.cos(player.turretAngle) * turretLength;
    const bulletStartY = player.y + Math.sin(player.turretAngle) * turretLength;

    playerBullets.push({
        x: bulletStartX,
        y: bulletStartY,
        radius: 5,
        color: 'yellow',
        angle: player.turretAngle,
        speed: bulletSpeed,
        bounces: 0
    });
}

function startGame(mode) {
    gameMode = mode;
    mainMenu.style.display = 'none';
    if(gameTitle) gameTitle.style.display = 'block';
    canvas.style.display = 'block';

    if (gameMode === 'speedrun') {
        timerElement.style.display = 'block';
        speedrunStartTime = Date.now();
        speedrunInterval = setInterval(updateTimer, 100);
    } else {
        timerElement.style.display = 'none';
    }

    currentLevel = 1;
    gameOver = false;
    victoryScreen.style.display = 'none';
    defeatScreen.style.display = 'none';
    
    loadLevel(currentLevel);
    update();
}

function backToMenu() {
    location.reload();
}

// =================== INITIALIZATION ===================
document.addEventListener('keydown', keyDown);
document.addEventListener('keyup', keyUp);
document.addEventListener('mousemove', mouseMove);
canvas.addEventListener('click', shoot);

replayVictoryBtn.addEventListener('click', resetGame);
replayDefeatBtn.addEventListener('click', resetGame);
nextLevelBtn.addEventListener('click', goToNextLevel);

normalModeBtn.addEventListener('click', () => startGame('normal'));
speedrunModeBtn.addEventListener('click', () => startGame('speedrun'));
backToMenuVictoryBtn.addEventListener('click', backToMenu);
backToMenuDefeatBtn.addEventListener('click', backToMenu);