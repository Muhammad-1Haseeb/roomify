import { useEffect, useRef } from "react";

export const FluidSurface = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let animationFrameId: number;
        let points: Point[] = [];
        const mouse = { x: -1000, y: -1000, active: false };

        const config = {
            gridSize: 35,      // Slightly denser grid
            influenceRadius: 250,
            stiffness: 0.15,   // Higher stiffness for more "snap"
            damping: 0.85,     // Lower damping for less "slide", more "grip"
            pushStrength: 0.6,
        };

        class Point {
            x: number;
            y: number;
            originX: number;
            originY: number;
            vx: number;
            vy: number;

            constructor(x: number, y: number) {
                this.x = x;
                this.y = y;
                this.originX = x;
                this.originY = y;
                this.vx = 0;
                this.vy = 0;
            }

            update() {
                // 1. Calculate distance from mouse
                const dx = mouse.x - this.x;
                const dy = mouse.y - this.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                // 2. Apply Cursor Force (Indentation/Push)
                if (mouse.active && dist < config.influenceRadius) {
                    const angle = Math.atan2(dy, dx);
                    const force = (config.influenceRadius - dist) / config.influenceRadius;
                    // Ease out the force
                    const power = force * config.pushStrength * 15;

                    // Push away from cursor
                    this.vx -= Math.cos(angle) * power;
                    this.vy -= Math.sin(angle) * power;
                }

                // 3. Apply Spring Force (Return to Origin)
                const dxOrigin = this.originX - this.x;
                const dyOrigin = this.originY - this.y;

                this.vx += dxOrigin * config.stiffness;
                this.vy += dyOrigin * config.stiffness;

                // 4. Apply Damping (Friction)
                this.vx *= config.damping;
                this.vy *= config.damping;

                // 5. Update Position
                this.x += this.vx;
                this.y += this.vy;
            }

            draw(ctx: CanvasRenderingContext2D) {
                // Calculate intensity based on displacement
                const displacement = Math.sqrt(Math.pow(this.x - this.originX, 2) + Math.pow(this.y - this.originY, 2));

                // Only draw significant points to reduce noise, or draw all very subtly
                const baseAlpha = 0.15;
                const activeAlpha = Math.min(0.8, baseAlpha + displacement * 0.05);

                ctx.fillStyle = `rgba(255, 255, 255, ${activeAlpha})`;
                ctx.beginPath();
                ctx.arc(this.x, this.y, 1, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        const resize = () => {
            // ... existing resize logic
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            initGrid();
        };

        const initGrid = () => {
            points = [];
            // Calculate grid density based on screen width
            const density = window.innerWidth < 768 ? 50 : config.gridSize;

            // Create a grid that extends slightly beyond viewport to avoid edge artifacts
            for (let x = -density; x <= canvas.width + density; x += density) {
                for (let y = -density; y <= canvas.height + density; y += density) {
                    points.push(new Point(x, y));
                }
            }
        };

        const drawConnections = () => {
            ctx.strokeStyle = "rgba(255, 255, 255, 0.05)"; // Very subtle mesh lines
            ctx.lineWidth = 0.5;
            ctx.beginPath();

            // Note: Full N^2 connection is too slow. 
            // We just rely on the dense point grid for the "Mesh" look, 
            // or we could implement a structured grid loop if we tracked rows/cols.
            // For now, let's just draw the points as they give a nice "Fluid Particle Surface" look
            // which fits the "Liquid" description well. 

            for (let i = 0; i < points.length; i++) {
                const p = points[i];
                p.update();
                p.draw(ctx);
            }

            ctx.stroke();
        };

        const animate = () => {
            ctx.fillStyle = "rgba(5, 5, 5, 0.4)"; // Soft trails for "Liquid" feel? No, typical clear is better for crisp mesh.
            ctx.clearRect(0, 0, canvas.width, canvas.height); // Standard Clear

            drawConnections();
            animationFrameId = requestAnimationFrame(animate);
        };


        const handleMouseMove = (e: MouseEvent) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
            mouse.active = true;
        };

        const handleMouseLeave = () => {
            mouse.x = -1000;
            mouse.y = -1000;
            mouse.active = false;
        }

        window.addEventListener("resize", resize);
        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("mouseleave", handleMouseLeave);

        resize();
        animate();

        return () => {
            window.removeEventListener("resize", resize);
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseleave", handleMouseLeave);
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="fixed inset-0 pointer-events-none z-0 bg-background"
        />
    );
};
