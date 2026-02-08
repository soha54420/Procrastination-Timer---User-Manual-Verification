/**
 * Lightweight Confetti Engine
 * No dependencies, just pure joy.
 */

const CONFETTI_COLORS = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#00ffff', '#ff00ff', '#ffffff'];

class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.color = color;
        // Random velocity
        this.vx = (Math.random() - 0.5) * 10;
        this.vy = (Math.random() - 1) * 10 - 5; // Upward burst
        this.gravity = 0.2;
        this.drag = 0.96;
        this.size = Math.random() * 5 + 5;
        this.rotation = Math.random() * 360;
        this.rotationSpeed = (Math.random() - 0.5) * 10;
        this.life = 1.0;
        this.decay = Math.random() * 0.01 + 0.005;
    }

    update() {
        this.vx *= this.drag;
        this.vy *= this.drag;
        this.vy += this.gravity;

        this.x += this.vx;
        this.y += this.vy;

        this.rotation += this.rotationSpeed;
        this.life -= this.decay;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180);
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        ctx.restore();
    }
}

class ConfettiSystem {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.isActive = false;

        this.canvas.style.position = 'fixed';
        this.canvas.style.top = '0';
        this.canvas.style.left = '0';
        this.canvas.style.width = '100%';
        this.canvas.style.height = '100%';
        this.canvas.style.pointerEvents = 'none'; // Click through
        this.canvas.style.zIndex = '9999';

        document.body.appendChild(this.canvas);

        window.addEventListener('resize', () => this.resize());
        this.resize();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    fire(amount = 100, x = window.innerWidth / 2, y = window.innerHeight / 2) {
        for (let i = 0; i < amount; i++) {
            const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
            this.particles.push(new Particle(x, y, color));
        }

        if (!this.isActive) {
            this.isActive = true;
            this.animate();
        }
    }

    animate() {
        if (this.particles.length === 0) {
            this.isActive = false;
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            return;
        }

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.update();
            p.draw(this.ctx);

            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }

        requestAnimationFrame(() => this.animate());
    }
}

// Singleton instance
const confetti = new ConfettiSystem();

// Export global helper
window.fireConfetti = function () {
    // Burst from center
    confetti.fire(150, window.innerWidth / 2, window.innerHeight / 1.5);

    // Minimal burst left and right
    setTimeout(() => confetti.fire(50, window.innerWidth * 0.2, window.innerHeight), 200);
    setTimeout(() => confetti.fire(50, window.innerWidth * 0.8, window.innerHeight), 400);
};
