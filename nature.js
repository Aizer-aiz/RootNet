// Декорации живой природы: птицы, бабочки, качающаяся трава, цветы и грибы
const NatureDecor = {
    initialized: false,
    grass: new Array(),
    flowers: new Array(),
    butterflies: new Array(),
    birds: new Array(),
    clouds: new Array(),
    time: 0,

    init() {
        if (this.initialized) return;
        this.initialized = true;

        // Травинки вдоль всей линии земли
        for (let i = 0; i < 160; i++) {
            this.grass.push({
                x: Math.random() * 2000,
                h: 6 + Math.random() * 10,
                phase: Math.random() * Math.PI * 2,
                color: Math.random() > 0.5 ? '#4ade80' : '#22c55e'
            });
        }

        // Полевые цветы (ромашки, лютики, колокольчики)
        const flowerColors = ['#fef08a', '#f472b6', '#60a5fa', '#ffffff', '#fb923c'];
        for (let i = 0; i < 28; i++) {
            this.flowers.push({
                x: 40 + Math.random() * 1800,
                h: 10 + Math.random() * 10,
                color: flowerColors[Math.floor(Math.random() * flowerColors.length)],
                phase: Math.random() * Math.PI * 2
            });
        }

        // Бабочки, порхающие вокруг деревьев
        const wingColors = ['#facc15', '#38bdf8', '#f472b6', '#a3e635'];
        for (let i = 0; i < 7; i++) {
            this.butterflies.push({
                x: Math.random() * 1200,
                y: 80 + Math.random() * 140,
                vx: (Math.random() - 0.5) * 40,
                phase: Math.random() * Math.PI * 2,
                color: wingColors[i % wingColors.length]
            });
        }

        // Птицы в небе
        for (let i = 0; i < 4; i++) {
            this.birds.push({
                x: Math.random() * 1400,
                y: 35 + Math.random() * 75,
                speed: 22 + Math.random() * 18,
                phase: Math.random() * Math.PI * 2
            });
        }

        // Лёгкие облака
        for (let i = 0; i < 4; i++) {
            this.clouds.push({
                x: i * 380 + 100,
                y: 45 + (i % 2) * 35,
                w: 90 + Math.random() * 50,
                speed: 6 + Math.random() * 5
            });
        }
    },

    draw() {
        this.init();
        this.time += 0.03;

        // 1. Мягкие облака в небе
        ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
        this.clouds.forEach(c => {
            c.x += c.speed * 0.016;
            if (c.x - c.w > width) c.x = -c.w;
            ctx.beginPath();
            ctx.arc(c.x, c.y, c.w * 0.35, 0, Math.PI * 2);
            ctx.arc(c.x + c.w * 0.28, c.y - 8, c.w * 0.42, 0, Math.PI * 2);
            ctx.arc(c.x + c.w * 0.58, c.y, c.w * 0.32, 0, Math.PI * 2);
            ctx.fill();
        });

        // 2. Птицы (плавные взмахи крыльев)
        ctx.strokeStyle = 'rgba(209, 250, 229, 0.55)';
        ctx.lineWidth = 1.8;
        this.birds.forEach(b => {
            b.x += b.speed * 0.016;
            if (b.x > width + 30) b.x = -30;
            const wingY = Math.sin(this.time * 3.5 + b.phase) * 4;
            const by = b.y + Math.sin(this.time + b.phase) * 3;
            ctx.beginPath();
            ctx.moveTo(b.x - 7, by + wingY);
            ctx.quadraticCurveTo(b.x - 3, by - 3, b.x, by);
            ctx.quadraticCurveTo(b.x + 3, by - 3, b.x + 7, by + wingY);
            ctx.stroke();
        });

        // 3. Качающаяся трава на земле
        this.grass.forEach(g => {
            if (g.x > width) return;
            const sway = Math.sin(this.time * 1.5 + g.phase) * 3.5;
            ctx.strokeStyle = g.color;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(g.x, groundY - 3);
            ctx.quadraticCurveTo(g.x + sway * 0.5, groundY - 3 - g.h * 0.5, g.x + sway, groundY - 3 - g.h);
            ctx.stroke();
        });

        // 4. Полевые цветы вдоль травы
        this.flowers.forEach(f => {
            if (f.x > width) return;
            const sway = Math.sin(this.time * 1.4 + f.phase) * 3;
            const fx = f.x + sway;
            const fy = groundY - 4 - f.h;

            // Стебелёк
            ctx.strokeStyle = '#15803d';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(f.x, groundY - 3);
            ctx.lineTo(fx, fy);
            ctx.stroke();

            // Лепестки
            ctx.fillStyle = f.color;
            ctx.beginPath();
            ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
            ctx.fill();

            // Серединка цветка
            ctx.fillStyle = '#ca8a04';
            ctx.beginPath();
            ctx.arc(fx, fy, 1.3, 0, Math.PI * 2);
            ctx.fill();
        });

        // 5. Маленькие грибочки на построенных нитях грибницы под землёй
        if (typeof links !== 'undefined') {
            links.forEach((l, idx) => {
                const mx = (l.n1.x + l.n2.x) / 2;
                const my = (l.n1.y + l.n2.y) / 2;
                // Ножка гриба
                ctx.fillStyle = '#fef3c7';
                ctx.fillRect(mx - 1.5, my - 6, 3, 6);
                // Шляпка гриба
                ctx.fillStyle = idx % 2 === 0 ? '#a3e635' : '#fbbf24';
                ctx.beginPath();
                ctx.arc(mx, my - 6, 5, Math.PI, 0);
                ctx.fill();
            });
        }

        // 6. Бабочки, порхающие у крон деревьев
        this.butterflies.forEach(bf => {
            bf.x += bf.vx * 0.016;
            if (bf.x < 30 || bf.x > width - 30) bf.vx *= -1;
            if (Math.random() < 0.02) bf.vx = (Math.random() - 0.5) * 45;

            const by = groundY - 75 + Math.sin(this.time * 2.2 + bf.phase) * 28;
            const flap = Math.abs(Math.sin(this.time * 8 + bf.phase)) * 5 + 1.5;

            ctx.fillStyle = bf.color;
            // Левое крыло
            ctx.beginPath();
            ctx.ellipse(bf.x - flap * 0.6, by, flap, 3.5, -0.3, 0, Math.PI * 2);
            ctx.fill();
            // Правое крыло
            ctx.beginPath();
            ctx.ellipse(bf.x + flap * 0.6, by, flap, 3.5, 0.3, 0, Math.PI * 2);
            ctx.fill();
        });
    }
};
