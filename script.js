/* ========================================
   FALLING PETALS — Canvas Animation
   ======================================== */
const canvas = document.getElementById('petals-canvas');
const ctx = canvas.getContext('2d');

let W, H;
function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

// Petal class
class Petal {
    constructor() {
        this.reset(true);
    }

    reset(initial = false) {
        this.x = Math.random() * W;
        this.y = initial ? Math.random() * H * -1 : -20;
        this.size = Math.random() * 8 + 4;
        this.speedY = Math.random() * 1.2 + 0.4;
        this.speedX = Math.random() * 0.8 - 0.4;
        this.rotation = Math.random() * 360;
        this.rotSpeed = Math.random() * 2 - 1;
        this.opacity = Math.random() * 0.5 + 0.2;

        // Colors: pinks, purples, soft oranges
        const colors = [
            'rgba(244,114,182,',   // pink
            'rgba(192,132,252,',   // purple
            'rgba(251,146,60,',    // orange
            'rgba(253,164,175,',   // rose
            'rgba(249,168,212,',   // light pink
            'rgba(196,181,253,',   // lavender
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.swingAmplitude = Math.random() * 40 + 10;
        this.swingSpeed = Math.random() * 0.02 + 0.01;
        this.time = Math.random() * 100;
    }

    update() {
        this.time += this.swingSpeed;
        this.y += this.speedY;
        this.x += Math.sin(this.time) * 0.5 + this.speedX;
        this.rotation += this.rotSpeed;

        if (this.y > H + 20) {
            this.reset();
        }
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180);
        ctx.globalAlpha = this.opacity;

        // Draw petal shape
        ctx.beginPath();
        ctx.fillStyle = this.color + this.opacity + ')';
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(
            this.size * 0.5, -this.size,
            this.size * 1.5, -this.size,
            this.size, 0
        );
        ctx.bezierCurveTo(
            this.size * 1.5, this.size * 0.5,
            this.size * 0.5, this.size * 0.8,
            0, 0
        );
        ctx.fill();

        ctx.restore();
    }
}

// Create petals
const petals = [];
const PETAL_COUNT = window.innerWidth < 768 ? 25 : 50;
for (let i = 0; i < PETAL_COUNT; i++) {
    petals.push(new Petal());
}

function animatePetals() {
    ctx.clearRect(0, 0, W, H);
    petals.forEach(p => {
        p.update();
        p.draw();
    });
    requestAnimationFrame(animatePetals);
}
animatePetals();


/* ========================================
   SCROLL REVEAL — Intersection Observer
   ======================================== */
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            // Don't unobserve — let animations replay if desired
        }
    });
}, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
});

revealElements.forEach(el => revealObserver.observe(el));


/* ========================================
   PARALLAX HERO — Subtle mouse movement
   ======================================== */
const heroContent = document.querySelector('.hero-content');

document.querySelector('.hero').addEventListener('mousemove', (e) => {
    const xPercent = (e.clientX / window.innerWidth - 0.5) * 2;
    const yPercent = (e.clientY / window.innerHeight - 0.5) * 2;

    heroContent.style.transform = `translate(${xPercent * 8}px, ${yPercent * 5}px)`;
});

document.querySelector('.hero').addEventListener('mouseleave', () => {
    heroContent.style.transform = 'translate(0, 0)';
    heroContent.style.transition = 'transform 0.5s ease';
    setTimeout(() => {
        heroContent.style.transition = '';
    }, 500);
});


/* ========================================
   SMOOTH SCROLL for SCROLL BUTTON
   ======================================== */
document.querySelector('.scroll-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector('#gallery');
    target?.scrollIntoView({ behavior: 'smooth' });
});


/* ========================================
   TILT EFFECT on PHOTO CARDS (Desktop)
   ======================================== */
if (window.innerWidth > 768) {
    document.querySelectorAll('.card-image-placeholder').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = ((y - centerY) / centerY) * -8;
            const rotateY = ((x - centerX) / centerX) * 8;

            card.style.transform = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(600px) rotateX(0) rotateY(0) scale(1)';
            card.style.transition = 'transform 0.5s ease';
            setTimeout(() => card.style.transition = '', 500);
        });
    });
}


/* ========================================
   TYPEWRITER EFFECT for HERO TITLE
   ======================================== */
const heroTitle = document.querySelector('.hero-title');
if (heroTitle) {
    const originalText = heroTitle.textContent;
    heroTitle.textContent = '';
    heroTitle.style.borderRight = '3px solid rgba(249, 168, 212, 0.7)';

    let charIndex = 0;
    const typeInterval = setInterval(() => {
        heroTitle.textContent += originalText[charIndex];
        charIndex++;
        if (charIndex >= originalText.length) {
            clearInterval(typeInterval);
            // Remove cursor after a second
            setTimeout(() => {
                heroTitle.style.borderRight = 'none';
            }, 1500);
        }
    }, 120);
}


/* ========================================
   SPARKLE CURSOR TRAIL
   ======================================== */
document.addEventListener('mousemove', (e) => {
    if (Math.random() > 0.85) {  // throttle sparkles
        createSparkle(e.clientX, e.clientY);
    }
});

function createSparkle(x, y) {
    const sparkle = document.createElement('div');
    sparkle.style.cssText = `
        position: fixed;
        left: ${x}px;
        top: ${y}px;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        pointer-events: none;
        z-index: 99999;
        background: radial-gradient(circle, rgba(249,168,212,0.9), transparent);
        box-shadow: 0 0 6px rgba(249,168,212,0.5);
        animation: sparkleAnim 0.8s ease-out forwards;
    `;
    document.body.appendChild(sparkle);

    setTimeout(() => sparkle.remove(), 800);
}

// Inject sparkle animation
const sparkleStyle = document.createElement('style');
sparkleStyle.textContent = `
    @keyframes sparkleAnim {
        0% { transform: scale(1) translate(0, 0); opacity: 1; }
        100% { transform: scale(0) translate(${Math.random()*30-15}px, ${Math.random()*30-15}px); opacity: 0; }
    }
`;
document.head.appendChild(sparkleStyle);


/* ========================================
   COUNTER ANIMATION (card numbers)
   ======================================== */
const cardNumbers = document.querySelectorAll('.card-number');
const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const el = entry.target;
            el.style.transition = 'color 1s ease';
            el.style.color = 'rgba(255,255,255,0.06)';
        }
    });
}, { threshold: 0.5 });

cardNumbers.forEach(num => counterObserver.observe(num));
