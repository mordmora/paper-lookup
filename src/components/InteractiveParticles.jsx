import React, { useEffect, useRef } from 'react';

const InteractiveParticles = () => {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animationFrameId;
        let particles = [];

        // Configuration - matching the Three.js antigravity effect
        const particleCount = 200;
        const magnetRadius = 250; // Large interaction area
        const ringRadius = 150; // Distance particles orbit from cursor
        const mouse = {
            x: window.innerWidth / 2,
            y: window.innerHeight / 2,
            targetX: window.innerWidth / 2,
            targetY: window.innerHeight / 2
        };

        // Resize handling
        const handleResize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        // Mouse handling with smoothing
        const handleMouseMove = (event) => {
            mouse.targetX = event.clientX;
            mouse.targetY = event.clientY;
        };

        class Particle {
            constructor(index) {
                // Random initial position across the entire screen
                this.mx = Math.random() * window.innerWidth;
                this.my = Math.random() * window.innerHeight;

                this.x = this.mx;
                this.y = this.my;

                // Particle properties
                this.angle = Math.random() * Math.PI * 2;
                this.speed = 0.01 + Math.random() / 200;
                this.t = Math.random() * 100;

                // Size based on distance (will be calculated dynamically)
                this.size = 1;
                this.baseSize = 1 + Math.random() * 2;

                // Grey color palette (medium grey to light grey)
                const greyValue = 120 + Math.floor(Math.random() * 60); // 120-180
                this.color = `rgb(${greyValue}, ${greyValue}, ${greyValue})`;

                // Movement
                this.vx = 0;
                this.vy = 0;

                // Capsule properties for rendering
                this.rotation = 0;
                this.length = 4 + Math.random() * 6; // Capsule length
                this.width = 1.5 + Math.random() * 1; // Capsule width
            }

            drawCapsule() {
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.rotate(this.rotation);

                // Draw capsule (rounded rectangle)
                const halfLength = this.length / 2;
                const radius = this.width / 2;

                ctx.beginPath();
                ctx.arc(-halfLength, 0, radius, Math.PI / 2, -Math.PI / 2);
                ctx.arc(halfLength, 0, radius, -Math.PI / 2, Math.PI / 2);
                ctx.closePath();

                ctx.fillStyle = this.color;
                ctx.fill();

                ctx.restore();
            }

            update() {
                this.t += this.speed;

                // Calculate distance from cursor
                const dx = this.mx - mouse.x;
                const dy = this.my - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                let targetX = this.mx;
                let targetY = this.my;

                // Antigravity effect - particles orbit around cursor
                if (dist < magnetRadius) {
                    const angle = Math.atan2(dy, dx);

                    // Wave motion for organic feel
                    const wave = Math.sin(this.t * 0.4 + angle) * 10;
                    const currentRingRadius = ringRadius + wave;

                    // Calculate orbital position
                    targetX = mouse.x + currentRingRadius * Math.cos(angle);
                    targetY = mouse.y + currentRingRadius * Math.sin(angle);

                    // Rotation follows the orbital path
                    this.rotation = angle + Math.PI / 2;

                    // Size based on proximity to ring
                    const distFromRing = Math.abs(dist - ringRadius);
                    const sizeFactor = Math.max(0, 1 - distFromRing / 50);
                    this.size = this.baseSize * (0.5 + sizeFactor * 1.5);
                } else {
                    // Outside magnetic field - return to original position
                    this.size = this.baseSize * 0.3;
                }

                // Smooth interpolation to target
                const lerpSpeed = 0.08;
                this.x += (targetX - this.x) * lerpSpeed;
                this.y += (targetY - this.y) * lerpSpeed;

                // Calculate opacity based on distance from cursor
                const currentDist = Math.sqrt(
                    Math.pow(this.x - mouse.x, 2) + Math.pow(this.y - mouse.y, 2)
                );

                let opacity = 0;
                if (currentDist < 50) {
                    // Very close - fade out
                    opacity = currentDist / 50 * 0.3;
                } else if (currentDist < magnetRadius) {
                    // In the field - visible
                    const normalizedDist = (currentDist - 50) / (magnetRadius - 50);
                    opacity = 0.4 + normalizedDist * 0.6;
                } else {
                    // Outside field - fade out
                    const overflow = (currentDist - magnetRadius) / 100;
                    opacity = Math.max(0, 0.3 - overflow);
                }

                // Apply opacity
                ctx.globalAlpha = opacity;
                this.drawCapsule();
                ctx.globalAlpha = 1;
            }
        }

        function initParticles() {
            particles = [];
            for (let i = 0; i < particleCount; i++) {
                particles.push(new Particle(i));
            }
        }

        function animate() {
            animationFrameId = requestAnimationFrame(animate);

            // Smooth mouse following with easing
            mouse.x += (mouse.targetX - mouse.x) * 0.1;
            mouse.y += (mouse.targetY - mouse.y) * 0.1;

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
            }
        }

        window.addEventListener('resize', handleResize);
        window.addEventListener('mousemove', handleMouseMove);

        handleResize();
        initParticles();
        animate();

        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('mousemove', handleMouseMove);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: 0,
                pointerEvents: 'none',
            }}
        />
    );
};

export default InteractiveParticles;
