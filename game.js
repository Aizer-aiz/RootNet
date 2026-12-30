const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let width, height, groundY;
function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    groundY = height * 0.36;
}
window.addEventListener('resize', resize);
resize();

let gameRunning = false;
let isPausedForHelp = false;
let carbon = 220;
let survivalTime = 0;
let lastTime = 0;
let spawnTimer = 0;
let pestTimer = 0;
const WIN_MOTHERS = 5;

let trees = new Array();
let links = new Array();
let particles = new Array();
let soilDots = new Array();

let dragStartNode = null;
let mousePos = { x: 0, y: 0 };

class Tree {
    constructor(x, type) {
        this.x = x;
        this.y = groundY;
        this.type = type;
        this.energy = type === 'mother' ? 90 : 45;
        this.maxEnergy = 100;
        this.growth = type === 'mother' ? 1.0 : 0.45;
        this.infected = false;
        this.immunity = 0;
        this.rootNode = {
            x: x + (Math.random() - 0.5) * 30,
            y: groundY + 75 + Math.random() * (height - groundY - 145),
            tree: this
        };
        this.rootBranches = this.generateRoots();
    }

    generateRoots() {
        let branches = new Array();
        const count = this.type === 'mother' ? 7 : 4;
        for (let i = 0; i < count; i++) {
            branches.push({
                cx: this.x + (Math.random() - 0.5) * 140,
                cy: groundY + 40 + Math.random() * 120,
                ex: this.rootNode.x + (Math.random() - 0.5) * 90,
                ey: this.rootNode.y + (Math.random() - 0.5) * 70
            });
        }
        return branches;
    }

    update(dt) {
        if (this.type === 'mother') {
            this.energy = Math.min(this.maxEnergy, this.energy + 3.5 * dt);
            carbon += 1.3 * dt;
        } else {
            this.energy -= 1.3 * dt;
            if (this.energy > 85) {
                this.growth += 0.045 * dt;
                if (this.growth >= 1.0) {
                    this.type = 'mother';
                    this.growth = 1.0;
                    if (typeof AudioEngine !== 'undefined') AudioEngine.playConnect();
                }
            }
        }

        if (this.infected) {
            const dmg = 7.0 * (1 - this.immunity * 3.5);
            this.energy -= dmg * dt;
            if (this.immunity > 0.6 && Math.random() < 0.28 * dt) {
                this.infected = false;
            }
        }

        this.immunity = Math.max(0, this.immunity - 0.08 * dt);
    }

    draw() {
        const trunkH = 90 * this.growth;
        const trunkW = 14 * this.growth;
        const canopyR = 50 * this.growth;

        // Ствол
        ctx.fillStyle = this.infected ? '#7f1d1d' : '#4a3525';
        ctx.fillRect(this.x - trunkW / 2, this.y - trunkH, trunkW, trunkH);

        // Крона
        ctx.beginPath();
        ctx.arc(this.x, this.y - trunkH - canopyR * 0.4, canopyR, 0, Math.PI * 2);
        if (this.infected) {
            ctx.fillStyle = '#dc2626';
        } else if (this.type === 'mother') {
            ctx.fillStyle = '#166534';
        } else {
            ctx.fillStyle = '#4ade80';
        }
        ctx.fill();

        if (!this.infected) {
            ctx.beginPath();
            ctx.arc(this.x - canopyR * 0.25, this.y - trunkH - canopyR * 0.55, canopyR * 0.55, 0, Math.PI * 2);
            ctx.fillStyle = this.type === 'mother' ? '#22c55e' : '#86efac';
            ctx.fill();
        }

        // Солнечный луч для Материнского дерева
        if (this.type === 'mother') {
            ctx.fillStyle = 'rgba(254, 240, 138, 0.09)';
            ctx.beginPath();
            ctx.moveTo(this.x - 20, 0);
            ctx.lineTo(this.x + 20, 0);
            ctx.lineTo(this.x + 75, this.y);
            ctx.lineTo(this.x - 75, this.y);
            ctx.fill();
        }

        // Полоска энергии и понятная подпись над деревом
        const topY = this.y - trunkH - canopyR * 1.55;
        const barW = 48;
        ctx.fillStyle = 'rgba(10, 20, 12, 0.7)';
        ctx.fillRect(this.x - barW / 2, topY, barW, 6);
        ctx.fillStyle = this.energy > 35 ? '#4ade80' : '#f87171';
        ctx.fillRect(this.x - barW / 2, topY, barW * (Math.max(0, this.energy) / 100), 6);

        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        if (this.infected) {
            ctx.fillStyle = '#fca5a5';
            ctx.fillText('⚠️ PESTS!', this.x, topY - 5);
        } else if (this.type === 'mother') {
            ctx.fillStyle = '#fef08a';
            ctx.fillText('MOTHER TREE', this.x, topY - 5);
        } else {
            ctx.fillStyle = '#bbf7d0';
            ctx.fillText('SAPLING', this.x, topY - 5);
        }
        ctx.textAlign = 'left';

        // Щит иммунитета
        if (this.immunity > 0.1) {
            ctx.strokeStyle = `rgba(190, 242, 100, ${this.immunity})`;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(this.x, this.y - trunkH - canopyR * 0.4, canopyR + 6, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Подземные корни
        ctx.strokeStyle = '#6b4f3a';
        ctx.lineWidth = this.type === 'mother' ? 3 : 1.5;
        this.rootBranches.forEach(b => {
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.quadraticCurveTo(b.cx, b.cy, b.ex, b.ey);
            ctx.stroke();
        });

        ctx.strokeStyle = '#8c6d53';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.quadraticCurveTo(this.x, (this.y + this.rootNode.y) / 2, this.rootNode.x, this.rootNode.y);
        ctx.stroke();

        // Узел микоризы под землёй
        ctx.beginPath();
        ctx.arc(this.rootNode.x, this.rootNode.y, 12, 0, Math.PI * 2);
        ctx.fillStyle = this.infected ? '#dc2626' : '#1b2e1e';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = this.type === 'mother' ? '#facc15' : '#86efac';
        ctx.stroke();
    }
}

class Particle {
    constructor(x1, y1, x2, y2, color, speed = 1.5) {
        this.x1 = x1; this.y1 = y1;
        this.x2 = x2; this.y2 = y2;
        this.t = 0;
        this.color = color;
        this.speed = speed;
    }
    update(dt) {
        this.t += this.speed * dt;
        return this.t < 1;
    }
    draw() {
        const x = this.x1 + (this.x2 - this.x1) * this.t;
        const y = this.y1 + (this.y2 - this.y1) * this.t;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = this.color;
        ctx.fill();
        ctx.shadowBlur = 0;
    }
}

function initGame() {
    trees = new Array();
    links = new Array();
    particles = new Array();
    soilDots = new Array();
    carbon = 120;
    survivalTime = 0;
    spawnTimer = 0;
    pestTimer = 0;

    for (let i = 0; i < 90; i++) {
        soilDots.push({
            x: Math.random() * width,
            y: groundY + Math.random() * (height - groundY),
            r: Math.random() * 2 + 0.5
        });
    }

    trees.push(new Tree(width * 0.2, 'mother'));
    trees.push(new Tree(width * 0.42, 'sapling'));
    trees.push(new Tree(width * 0.62, 'sapling'));
    trees.push(new Tree(width * 0.82, 'mother'));
}

function getLinkCost(n1, n2) {
    const dist = Math.hypot(n2.x - n1.x, n2.y - n1.y);
    return Math.round(dist * 0.14);
}

function updateLiveTip() {
    const tipEl = document.getElementById('liveTip');
    const infectedTree = trees.find(t => t.infected);

    if (infectedTree) {
        tipEl.className = 'live-tip alert';
        tipEl.innerHTML = '🚨 <b>BEETLE ATTACK!</b> Connect the red root to healthy trees to share immunity!';
    } else if (links.length === 0) {
        tipEl.className = 'live-tip';
        tipEl.innerHTML = '💡 <b>STEP 1:</b> Drag from a <span style="color:#facc15">Yellow Root</span> to a <span style="color:#86efac">Green Root</span> to feed the sapling!';
    } else if (trees.some(t => t.type === 'sapling' && t.energy < 35)) {
        tipEl.className = 'live-tip';
        tipEl.innerHTML = '⚠️ <b>STARVING SAPLING!</b> Connect a Mother Tree to a low-energy sapling!';
    } else {
        tipEl.className = 'live-tip';
        tipEl.innerHTML = '✨ <b>GREAT NETWORK!</b> Keep feeding saplings until 6 grow into Mother Trees!';
    }
}

function showEndModal(isWin) {
    gameRunning = false;
    document.getElementById('tutorialGrid').style.display = 'none';
    const titleEl = document.getElementById('modalTitle');
    const descEl = document.getElementById('modalDesc');
    const btnEl = document.getElementById('startBtn');

    if (isWin) {
        titleEl.innerText = '🌿 THRIVING FOREST! YOU WIN!';
        titleEl.style.color = '#4ade80';
        descEl.innerHTML = `Amazing! Your mycorrhizal network nurtured <b>6 Mother Trees</b> in <b>${Math.floor(survivalTime)} seconds</b>.<br><br>You proved how underground cooperation keeps entire forest ecosystems alive!`;
        btnEl.innerText = 'PLAY AGAIN';
    } else {
        titleEl.innerText = '🍂 FOREST COLLAPSED';
        titleEl.style.color = '#f87171';
        descEl.innerHTML = `Your mycelial network sustained the forest for <b>${Math.floor(survivalTime)} seconds</b>.<br><br>Tip: Connect saplings to Mother Trees early so they grow strong before beetles attack!`;
        btnEl.innerText = 'TRY AGAIN';
    }
    document.getElementById('modal').style.display = 'flex';
}
function update(dt) {
    if (!gameRunning) return;

    survivalTime += dt;
    spawnTimer += dt;
    pestTimer += dt;

    if (spawnTimer > 15 && trees.length < 9) {
        spawnTimer = 0;
        const rx = 80 + Math.random() * (width - 160);
        trees.push(new Tree(rx, 'sapling'));
    }

    if (pestTimer > 14) {
        pestTimer = 0;
        const target = trees[Math.floor(Math.random() * trees.length)];
        if (target && !target.infected) {
            target.infected = true;
            if (typeof AudioEngine !== 'undefined') AudioEngine.playAlert();
        }
    }

    for (let i = trees.length - 1; i >= 0; i--) {
        trees[i].update(dt);
        if (trees[i].energy <= 0) {
            const deadNode = trees[i].rootNode;
            links = links.filter(l => l.n1 !== deadNode && l.n2 !== deadNode);
            trees.splice(i, 1);
        }
    }

    links.forEach(link => {
        const t1 = link.n1.tree;
        const t2 = link.n2.tree;

        if (t1.energy - t2.energy > 12) {
            const flow = 6.5 * dt;
            t1.energy -= flow;
            t2.energy += flow;
            if (Math.random() < 0.18) {
                particles.push(new Particle(link.n1.x, link.n1.y, link.n2.x, link.n2.y, '#4ade80', 1.4));
            }
        } else if (t2.energy - t1.energy > 12) {
            const flow = 6.5 * dt;
            t2.energy -= flow;
            t1.energy += flow;
            if (Math.random() < 0.18) {
                particles.push(new Particle(link.n2.x, link.n2.y, link.n1.x, link.n1.y, '#4ade80', 1.4));
            }
        }

        if (t1.infected && !t2.infected) {
            t2.immunity = Math.min(1, t2.immunity + 0.35 * dt);
            if (Math.random() < 0.25) {
                particles.push(new Particle(link.n1.x, link.n1.y, link.n2.x, link.n2.y, '#facc15', 2.4));
            }
        } else if (t2.infected && !t1.infected) {
            t1.immunity = Math.min(1, t1.immunity + 0.35 * dt);
            if (Math.random() < 0.25) {
                particles.push(new Particle(link.n2.x, link.n2.y, link.n1.x, link.n1.y, '#facc15', 2.4));
            }
        }
    });

    particles = particles.filter(p => p.update(dt));
    updateLiveTip();

    const motherCount = trees.filter(t => t.type === 'mother').length;
    document.getElementById('carbonVal').innerText = Math.floor(carbon);
    document.getElementById('motherVal').innerText = `${motherCount} / ${WIN_MOTHERS}`;
    document.getElementById('timeVal').innerText = Math.floor(survivalTime) + 's';

    const avgHealth = trees.length
        ? Math.round(trees.reduce((acc, t) => acc + t.energy, 0) / trees.length)
        : 0;
    const healthEl = document.getElementById('healthVal');
    healthEl.innerText = avgHealth + '%';
    healthEl.className = avgHealth < 35 ? 'stat-val stat-warn' : 'stat-val';

    if (motherCount >= WIN_MOTHERS) {
        showEndModal(true);
    } else if (trees.length === 0) {
        showEndModal(false);
    }
}

function draw() {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
    skyGrad.addColorStop(0, '#132a1c');
    skyGrad.addColorStop(1, '#264d33');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, groundY);

    const soilGrad = ctx.createLinearGradient(0, groundY, 0, height);
    soilGrad.addColorStop(0, '#241c14');
    soilGrad.addColorStop(1, '#120e0a');
    ctx.fillStyle = soilGrad;
    ctx.fillRect(0, groundY, width, height - groundY);

    ctx.fillStyle = '#22c55e';
    ctx.fillRect(0, groundY - 5, width, 9);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, groundY + 2, width, 4);

    ctx.fillStyle = 'rgba(163, 230, 53, 0.05)';
    soilDots.forEach(d => {
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
    });

    links.forEach(l => {
        ctx.strokeStyle = 'rgba(187, 247, 208, 0.55)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(l.n1.x, l.n1.y);
        ctx.lineTo(l.n2.x, l.n2.y);
        ctx.stroke();
    });

    if (dragStartNode) {
        const cost = getLinkCost(dragStartNode, mousePos);
        const canAfford = carbon >= cost;
        ctx.strokeStyle = canAfford ? '#a3e635' : '#ef4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(dragStartNode.x, dragStartNode.y);
        ctx.lineTo(mousePos.x, mousePos.y);
        ctx.stroke();

        ctx.fillStyle = canAfford ? '#bef264' : '#fca5a5';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText(`Cost: ${cost} Carbon`, mousePos.x + 12, mousePos.y - 10);
    }

        particles.forEach(p => p.draw());
    trees.forEach(t => t.draw());
}

function loop(timestamp) {
    const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
    lastTime = timestamp;
    update(dt);
    draw();
    requestAnimationFrame(loop);
}

canvas.addEventListener('mousedown', e => {
    if (!gameRunning) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (e.button === 0) {
        for (let t of trees) {
            if (Math.hypot(mx - t.rootNode.x, my - t.rootNode.y) < 22) {
                dragStartNode = t.rootNode;
                mousePos = { x: mx, y: my };
                break;
            }
        }
    } else if (e.button === 2) {
        for (let i = links.length - 1; i >= 0; i--) {
            const l = links[i];
            const midX = (l.n1.x + l.n2.x) / 2;
            const midY = (l.n1.y + l.n2.y) / 2;
            if (Math.hypot(mx - midX, my - midY) < 40) {
                carbon += Math.floor(l.cost * 0.5);
                links.splice(i, 1);
                if (typeof AudioEngine !== 'undefined') AudioEngine.playSever();
                break;
            }
        }
    }
});

canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mousePos = { x: e.clientX - rect.left, y: e.clientY - rect.top };
});

canvas.addEventListener('mouseup', e => {
    if (!dragStartNode) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    for (let t of trees) {
        const target = t.rootNode;
        if (target !== dragStartNode && Math.hypot(mx - target.x, my - target.y) < 24) {
            const exists = links.some(l =>
                (l.n1 === dragStartNode && l.n2 === target) ||
                (l.n1 === target && l.n2 === dragStartNode)
            );
            const cost = getLinkCost(dragStartNode, target);
            if (!exists && carbon >= cost) {
                carbon -= cost;
                links.push({ n1: dragStartNode, n2: target, cost });
                if (typeof AudioEngine !== 'undefined') AudioEngine.playConnect();
            }
            break;
        }
    }
    dragStartNode = null;
});

canvas.addEventListener('contextmenu', e => e.preventDefault());

document.getElementById('helpBtn').addEventListener('click', () => {
    if (!gameRunning) return;
    gameRunning = false;
    isPausedForHelp = true;
    document.getElementById('tutorialGrid').style.display = 'grid';
    document.getElementById('modalTitle').innerText = 'HOW TO PLAY ROOTNET';
    document.getElementById('modalTitle').style.color = '#ffffff';
    document.getElementById('modalDesc').innerText = 'Connect underground root nodes to keep the forest ecosystem balanced.';
    document.getElementById('startBtn').innerText = 'RESUME GAME';
    document.getElementById('modal').style.display = 'flex';
});

document.getElementById('startBtn').addEventListener('click', () => {
    if (typeof AudioEngine !== 'undefined') AudioEngine.init();
    if (!isPausedForHelp) {
        initGame();
    }
    isPausedForHelp = false;
    gameRunning = true;
    lastTime = performance.now();
    document.getElementById('modal').style.display = 'none';
});

requestAnimationFrame(loop);
