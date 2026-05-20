// ================= MODULE 1: SLIDER DATA CONTROLLER =================
const gamesList = [
    {
        id: "01",
        title: "CYBERPUNK X",
        tagline: "Born from the neon streets.",
        image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=800",
        desc: "Next-gen open-world RPG experience with ultra ray-tracing features. Engineered for premium response times."
    },
    {
        id: "02",
        title: "CHILE 20",
        tagline: "Rule the digital battlefield.",
        image: "https://images.unsplash.com/photo-1552820728-8b83bb6b773f?q=80&w=800",
        desc: "High-velocity battle royale. Lightweight code execution system for maximum speed and ultra smooth player movement."
    },
    {
        id: "03",
        title: "PHANTOM SQUAD",
        tagline: "The power to create chaos.",
        image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=800",
        desc: "Tactical stealth shooter interface. Weather-resistant servers ensure non-stop absolute lowest ping processing."
    }
];

function switchGame(index) {
    const game = gamesList[index];
    
    const mainImg = document.getElementById('main-img');
    const title = document.getElementById('game-title');
    const tagline = document.getElementById('game-tagline');
    const desc = document.getElementById('game-desc');
    const badge = document.getElementById('project-id');
    const tabs = document.querySelectorAll('.tab');

    // Trigger Out animations
    mainImg.classList.add('fade-out');
    title.style.opacity = '0';
    title.style.transform = 'translateX(-10px)';

    setTimeout(() => {
        // Swap values
        badge.innerText = `Active Project // ${game.id}`;
        title.innerText = game.title;
        tagline.innerText = `"${game.tagline}"`;
        desc.innerText = game.desc;
        mainImg.src = game.image;

        // Trigger In animations
        mainImg.classList.remove('fade-out');
        title.style.opacity = '1';
        title.style.transform = 'translateX(0)';
    }, 300);

    // Dynamic border class management
    tabs.forEach((tab, i) => {
        if(i === index) tab.classList.add('active');
        else tab.classList.remove('active');
    });
}


// ================= MODULE 2: MULTI-PAGE VIEW MANAGER =================
function navigateTo(pageId) {
    const sections = document.querySelectorAll('.page-section');
    const navButtons = document.querySelectorAll('.nav-btn');
    const targetSection = document.getElementById(`page-${pageId}`);

    if (!targetSection) return;

    // Active state fade transitions out
    sections.forEach(section => {
        if(section.classList.contains('active')) {
            section.style.opacity = '0';
            section.style.transform = 'translateY(-15px)';
            setTimeout(() => { section.classList.remove('active'); }, 300);
        }
    });

    // Content fade in smoothly
    setTimeout(() => {
        targetSection.classList.add('active');
        setTimeout(() => {
            targetSection.style.opacity = '1';
            targetSection.style.transform = 'translateY(0)';
        }, 50);
    }, 300);

    // Navbar highlighting logic
    navButtons.forEach(btn => {
        if(btn.innerText.toLowerCase().includes(pageId) || (pageId === 'intel' && btn.innerText === 'X-INTEL')) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}


// ================= MODULE 3: THE HTML5 ARCADE LOOP CONTROLLER =================
const canvas = document.getElementById('arcadeCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('game-score');
const overlayScreen = document.getElementById('game-screen-overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlaySubtitle = document.getElementById('overlay-subtitle');

let gameRunning = false;
let score = 0;
let player;
let lasers = [];
let enemies = [];
let enemySpawnTimer = 0;
let keys = {};

// Event listeners for keyboard hardware interception
window.addEventListener('keydown', (e) => { keys[e.code] = true; });
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

class Player {
    constructor() {
        this.width = 40; this.height = 30;
        this.x = canvas.width / 2 - this.width / 2;
        this.y = canvas.height - 45;
        this.speed = 6;
    }
    draw() {
        ctx.fillStyle = '#00f0ff'; // Cyan Interceptor
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y);
        ctx.lineTo(this.x, this.y + this.height);
        ctx.lineTo(this.x + this.width, this.y + this.height);
        ctx.closePath();
        ctx.fill();
        // Rocket exhaust animation line
        ctx.fillStyle = '#ff0055';
        ctx.fillRect(this.x + this.width/2 - 4, this.y + this.height, 8, 4);
    }
    update() {
        if (keys['ArrowLeft'] || keys['KeyA']) this.x -= this.speed;
        if (keys['ArrowRight'] || keys['KeyD']) this.x += this.speed;
        if (this.x < 0) this.x = 0;
        if (this.x > canvas.width - this.width) this.x = canvas.width - this.width;

        if (keys['Space'] && this.canShoot !== false) {
            lasers.push(new Laser(this.x + this.width / 2, this.y));
            this.canShoot = false;
            setTimeout(() => this.canShoot = true, 220); // Fire intervals
        }
    }
}

class Laser {
    constructor(x, y) {
        this.x = x - 2; this.y = y;
        this.width = 4; this.height = 14;
        this.speed = 9;
    }
    draw() { ctx.fillStyle = '#ff0055'; ctx.fillRect(this.x, this.y, this.width, this.height); }
    update() { this.y -= this.speed; }
}

class Enemy {
    constructor() {
        this.width = 32; this.height = 24;
        this.x = Math.random() * (canvas.width - this.width);
        this.y = -this.height;
        this.speed = 2.5 + Math.random() * 2;
    }
    draw() {
        ctx.fillStyle = '#9333ea';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.strokeStyle = '#00f0ff';
        ctx.strokeRect(this.x + 4, this.y + 4, this.width - 8, this.height - 8);
    }
    update() { this.y += this.speed; }
}

function startArcadeGame() {
    score = 0;
    scoreElement.innerText = "000";
    lasers = []; enemies = []; enemySpawnTimer = 0;
    player = new Player();
    
    overlayScreen.style.opacity = '0';
    setTimeout(() => { overlayScreen.style.visibility = 'hidden'; }, 300);
    
    if(!gameRunning) {
        gameRunning = true;
        gameLoop();
    }
}

function gameLoop() {
    if (!gameRunning) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    player.update();
    player.draw();

    enemySpawnTimer++;
    if (enemySpawnTimer % 40 === 0) enemies.push(new Enemy());

    lasers.forEach((laser, lIndex) => {
        laser.update(); laser.draw();
        if (laser.y < 0) lasers.splice(lIndex, 1);
    });

    enemies.forEach((enemy, eIndex) => {
        enemy.update(); enemy.draw();

        if (enemy.y > canvas.height) endGame();

        lasers.forEach((laser, lIndex) => {
            if (laser.x < enemy.x + enemy.width && laser.x + laser.width > enemy.x &&
                laser.y < enemy.y + enemy.height && laser.y + laser.height > enemy.y) {
                enemies.splice(eIndex, 1);
                lasers.splice(lIndex, 1);
                score += 10;
                scoreElement.innerText = score.toString().padStart(3, '0');
            }
        });

        if (player.x < enemy.x + enemy.width && player.x + player.width > enemy.x &&
            player.y < enemy.y + enemy.height && player.y + player.height > enemy.y) {
            endGame();
        }
    });

    requestAnimationFrame(gameLoop);
}

function endGame() {
    gameRunning = false;
    overlayScreen.style.visibility = 'visible';
    overlayScreen.style.opacity = '1';
    overlayTitle.innerText = "GAME OVER";
    overlaySubtitle.innerText = `Core Matrix Crashed! Total Score: ${score} points. Hit restart to run simulation again.`;
}

// ================= MODULE 4: SYSTEM OPERATIONAL DEV OVERLAYS =================
function openDevMode() { document.getElementById('dev-overlay').style.display = 'flex'; }
function closeDevMode() { document.getElementById('dev-overlay').style.display = 'none'; }