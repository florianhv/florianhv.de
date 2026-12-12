const skyline = document.querySelector('.skyline');
const canvas = document.querySelector('.weser');
const button = document.querySelector('.motion');
const ctx = canvas.getContext('2d');
const shoreY = 245;
const waterHeight = 120;
const skyHeight = 216;
const gullRow = waterHeight + 3 * skyHeight;
const gullWidth = 18;
const gullHeight = 12;
const frameDuration = 1000 / 20;
const lamps = [387, 440, 493, 546, 599, 652, 705, 758, 811];
const panes = [
    [407, 193], [570, 181], [601, 182], [635, 170], [648, 188],
    [661, 173], [685, 162], [697, 172], [771, 159], [785, 178]
];

function glow(x, y, radius, strength) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, '#ffb137');
    light.addColorStop(1, '#ff862500');
    ctx.globalAlpha = strength;
    ctx.fillStyle = light;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function lamplight(x, time) {
    return 0.65 + 0.2 * Math.sin(time * 1.7 + x) + 0.15 * Math.sin(time * 3.2 + x * 0.6);
}

function illuminate(time) {
    for (const x of lamps) {
        const flame = lamplight(x, time);
        glow(x, 208, 14, flame * 0.45);
        ctx.fillStyle = '#fff6c1';
        ctx.globalAlpha = flame;
        ctx.fillRect(x - 1, 206, 3, 4);
    }

    for (const [x, y] of panes) {
        const warmth = Math.min(1, Math.max(0, 0.5 + 2.5 * Math.sin(time * (0.32 + x % 7 * 0.024) + x)));
        if (warmth === 0) continue;
        glow(x + 1, y + 2, 8, warmth * 0.35);
        ctx.fillStyle = x % 2 ? '#ffb35a' : '#ffe08a';
        ctx.globalAlpha = warmth;
        ctx.fillRect(x, y, 2, 1);
        ctx.fillRect(x, y + 2, 2, 2);
    }
}

function reflections(night) {
    const ripples = [];
    let seed = 342;
    function random() {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
    }
    const sky = night ? ['#fff7d1', '#ffdd92', '#fff3c6'] : ['#fffaca', '#ff9644', '#ffbe50', '#fff9e0'];
    const current = night ? ['#639db8', '#357da0', '#0a1a36'] : ['#d4fff0', '#80e7e4', '#144763'];
    const amber = ['#ffc665', '#ff833b', '#fc9f52'];

    for (let depth = 0; depth < 110; depth++) {
        const fade = Math.min(1, (110 - depth) / 54);
        const scale = 1 + depth / 45;

        function glint(center, spread, length, opacity, colors, lamp = null) {
            const x = center + (random() - random()) * spread;
            ripples.push({
                x, depth, lamp, width: 1.5 + random() * length * scale,
                phase: random() * 2 * Math.PI, speed: 1.55 + random() * 1.8,
                drift: scale * (1 + random() * 2), strength: opacity * fade,
                color: colors[Math.floor(random() * colors.length)]
            });
        }

        for (let i = 0; i < 10; i++) glint(random() * canvas.width, 0, 7, 0.65, current);
        if (night) {
            for (const x of lamps) {
                glint(x, 4 + depth * 0.23, 4.7, 1, amber, x);
            }
        }
        if (depth > 21 && depth < 36) glint(315, 60, 4, 0.7, sky);
        for (let i = 0; i < 7; i++) glint(night ? 497 : 518, 32 + depth * 1.1, 5.3, 1, sky);
    }
    return ripples;
}

function drawSkyLayer(sheet, layer, offset = 0) {
    const { width } = canvas;
    const top = waterHeight + layer * skyHeight;
    const x = Math.round(offset) % width;
    ctx.drawImage(sheet, 0, top, width, skyHeight, x, 0, width, skyHeight);
    if (x) ctx.drawImage(sheet, 0, top, width, skyHeight, x - width, 0, width, skyHeight);
}

function drawGulls(sheet, time) {
    function gull(x, y, size, phase) {
        const beat = (time * (1.65 + size * 0.26) + phase) % (5.8 + phase * 0.2);
        const pose = beat < 3 ? Math.floor((beat % 1) * 10) : 0;
        const row = gullRow + size * gullHeight;
        const left = Math.round(x) - gullWidth / 2;
        const top = Math.round(y + 2 * Math.sin(time * 1.5 + phase)) - gullHeight / 2;
        ctx.globalAlpha = y > 150 ? 1 : Math.max(0, Math.min(1, (x - 414) / 22));
        ctx.drawImage(sheet, pose * gullWidth, row, gullWidth, gullHeight, left, top, gullWidth, gullHeight);
    }

    const lead = 400 + (67 + time * 20) % 512;
    const arc = 66 + 23 * Math.cos((lead - 494) / 43);
    gull(lead, arc, 0, 0.3);
    gull(lead - 24, arc - 16 + 6 * Math.sin(time * 0.8), 1, 3.2);
    gull(lead - 41, arc + 4 + 8 * Math.sin(time * 0.7 - 0.9), 1, 1.7);

    const pair = 400 + (282 + time * 17) % 480;
    const glide = 89 + 12 * Math.sin(time * 0.54);
    gull(pair, glide, 1, 2.4);
    gull(pair - 21, glide - 10, 2, 4.2);

    const harbor = (220 + time * 11) % 880 - 13;
    gull(harbor, 177 + 4 * Math.sin(time * 0.55), 2, 0.6);
    gull(harbor - 17, 183 + 3 * Math.cos(time * 0.6), 2, 2.6);
}

function drawSky(sheet, night, time) {
    drawSkyLayer(sheet, 0);
    drawSkyLayer(sheet, 1, time * 2.25);
    drawSkyLayer(sheet, 2, time * 4.5);
    if (night) ctx.globalCompositeOperation = 'difference';
    drawGulls(sheet, time);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'destination-in';
    drawSkyLayer(sheet, 0);
    ctx.globalCompositeOperation = 'source-over';
}

function drawRiver(sheet, ripples, time) {
    const width = sheet.width;
    ctx.drawImage(sheet, 0, 0, width, waterHeight, 0, shoreY, width, waterHeight);
    ctx.globalCompositeOperation = 'source-atop';

    for (let d = 0; d < waterHeight; d++) {
        const swell = Math.sin(d * 0.58 - time * 1.8) + 0.55 * Math.sin(d * 1.84 + time * 1.1);
        const shift = Math.round(swell * (1 + d * 0.047));
        ctx.drawImage(sheet, 0, d, width, 1, shift, shoreY + d, width, 1);
    }
    for (const ripple of ripples) {
        const phase = ripple.phase + ripple.speed * time;
        const crest = 0.55 + 0.45 * Math.sin(phase);
        const span = Math.round(ripple.width * crest);
        if (!span) continue;
        const x = ripple.x + ripple.drift * Math.cos(phase) - span / 2;
        const light = ripple.lamp ? 0.6 + 0.4 * lamplight(ripple.lamp, time) : 1;
        ctx.globalAlpha = ripple.strength * Math.sqrt(crest) * light;
        ctx.fillStyle = ripple.color;
        ctx.fillRect(Math.round(x), shoreY + ripple.depth, span, 1);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
}

function animate() {
    const root = document.documentElement;
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    const city = new Image();
    const sheet = new Image();
    let visible = false;
    let paused = false;
    let night;
    let ripples;
    let frame;
    let previous;
    let time = 0;

    function paint() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawSky(sheet, night, time);
        drawRiver(sheet, ripples, time);
        if (night) illuminate(time);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'destination-over';
        ctx.drawImage(city, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
    }

    function tick(now) {
        frame = requestAnimationFrame(tick);
        const delta = now - previous;
        if (delta < frameDuration) return;
        const elapsed = delta - delta % frameDuration;
        previous += elapsed;
        time += elapsed / 1000;
        paint();
    }

    function sync() {
        cancelAnimationFrame(frame);
        const dark = root.dataset.theme === 'dark';
        if (!motion.matches || night !== dark) {
            canvas.hidden = button.hidden = true;
        }
        if (!motion.matches || !visible || document.hidden) return;
        if (night !== dark) {
            night = dark;
            const variant = night ? 'night' : 'day';
            city.src = `img/bremen-${variant}.webp`;
            sheet.src = `img/weser-${variant}.webp`;
            ripples = reflections(night);
        }
        if (!city.complete || !city.naturalWidth || !sheet.complete) return;
        if (sheet.naturalWidth !== canvas.width || sheet.naturalHeight !== gullRow + 3 * gullHeight) return;
        paint();
        canvas.hidden = button.hidden = false;
        previous = performance.now();
        if (!paused) frame = requestAnimationFrame(tick);
    }

    function label() {
        const de = root.lang === 'de';
        const pause = de ? 'Animation pausieren' : 'Pause animation';
        const play = de ? 'Animation fortsetzen' : 'Resume animation';
        button.title = paused ? play : pause;
        button.setAttribute('aria-label', button.title);
    }

    button.addEventListener('click', () => {
        paused = !paused;
        button.classList.toggle('paused', paused);
        label();
        sync();
    });
    label();
    city.addEventListener('load', sync);
    sheet.addEventListener('load', sync);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['lang'] });
    new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
    }).observe(skyline);
}

if (ctx && 'IntersectionObserver' in window) animate();
