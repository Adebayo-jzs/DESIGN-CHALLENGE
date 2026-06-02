document.addEventListener('DOMContentLoaded', () => {
    const cards = document.querySelectorAll('.card');
    const totalCards = cards.length;
    const gallery = document.querySelector('.gallery');

    // Responsive values
    function getConfig() {
        const w = window.innerWidth;
        if (w <= 480) {
            return { spacing: 150, speed: 0.4, maxZ: 120, maxRotate: 35, viewScale: 0.5 };
        } else if (w <= 768) {
            return { spacing: 190, speed: 0.5, maxZ: 140, maxRotate: 38, viewScale: 0.5 };
        } else if (w <= 992) {
            return { spacing: 220, speed: 0.5, maxZ: 160, maxRotate: 38, viewScale: 0.55 };
        } else {
            return { spacing: 260, speed: 0.6, maxZ: 180, maxRotate: 40, viewScale: 0.55 };
        }
    }

    let config = getConfig();
    let TOTAL_WIDTH = totalCards * config.spacing;

    // Each card gets a position along the virtual strip
    let positions = [];
    for (let i = 0; i < totalCards; i++) {
        positions.push(i * config.spacing);
    }

    let offset = 0;
    let paused = false;

    // Pause on hover (not on touch devices)
    gallery.addEventListener('mouseenter', () => paused = true);
    gallery.addEventListener('mouseleave', () => paused = false);

    // Update config on resize
    window.addEventListener('resize', () => {
        config = getConfig();
        TOTAL_WIDTH = totalCards * config.spacing;
        // Recalculate positions
        for (let i = 0; i < totalCards; i++) {
            positions[i] = i * config.spacing;
        }
    });

    function animate() {
        if (!paused) {
            offset += config.speed;
        }

        const galleryWidth = gallery.offsetWidth;
        const halfStrip = TOTAL_WIDTH / 2;

        cards.forEach((card, i) => {
            // Calculate the card's current X relative to center
            let rawX = positions[i] - offset;

            // Wrap: keep rawX within [-halfStrip, halfStrip)
            rawX = ((rawX % TOTAL_WIDTH) + TOTAL_WIDTH) % TOTAL_WIDTH;
            if (rawX > halfStrip) rawX -= TOTAL_WIDTH;

            // Normalized position: -1 (far left) to +1 (far right)
            const viewRange = galleryWidth * config.viewScale;
            const norm = rawX / viewRange;

            // 3D concave tunnel: center cards are pushed back, edges come forward
            const absNorm = Math.min(Math.abs(norm), 1);
            const tz = config.maxZ * (absNorm * absNorm * 2 - 0.5);
            const ry = -norm * config.maxRotate;

            // Z-index: center cards should be behind, edges in front
            const zIndex = Math.round(absNorm * 10) + 1;

            card.style.transform = `translateX(${rawX}px) translateZ(${tz}px) rotateY(${ry}deg)`;
            card.style.zIndex = zIndex;

            // Fade cards at extreme edges
            const fadeEdge = 0.85;
            if (absNorm > fadeEdge) {
                card.style.opacity = Math.max(0, 1 - (absNorm - fadeEdge) / (1 - fadeEdge));
            } else {
                card.style.opacity = 1;
            }
        });

        requestAnimationFrame(animate);
    }

    animate();

    // Button click: speed burst
    const btn = document.querySelector('.generate-btn');
    btn.addEventListener('click', () => {
        btn.style.transform = 'scale(0.95)';
        setTimeout(() => btn.style.transform = '', 150);

        let frame = 0;
        const burstAmount = 300;
        const burstFrames = 40;
        const perFrame = burstAmount / burstFrames;

        function doBurst() {
            offset += perFrame;
            frame++;
            if (frame < burstFrames) requestAnimationFrame(doBurst);
        }
        doBurst();
    });
});
