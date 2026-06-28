import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import React, { useRef } from "react";

interface InteractiveCardProps {
    children: React.ReactNode;
    className?: string;
    glowColor?: string;
}

const InteractiveCard = ({ children, className = "", glowColor = "rgba(255,255,255,0.1)" }: InteractiveCardProps) => {
    const ref = useRef<HTMLDivElement>(null);

    const x = useMotionValue(0);
    const y = useMotionValue(0);

    // Physics Configuration: Stiffness 60, Damping 15, Mass 1
    const springConfig = { stiffness: 60, damping: 15, mass: 1 };

    // transform for the "Sink" effect
    // We don't need complex mouse tracking for a simple sink, but we can keep it for subtle tilt if desired.
    // The user requested: "card must 'sink' into the background (negative Z-axis)"

    return (
        <motion.div
            ref={ref}
            onMouseMove={(e) => {
                if (!ref.current) return;
                const rect = ref.current.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                ref.current.style.setProperty("--mouse-x", `${x}px`);
                ref.current.style.setProperty("--mouse-y", `${y}px`);
            }}
            whileHover={{
                y: -8,
                transition: { duration: 0.4, ease: "easeOut" }
            }}
            className={`glass-panel p-8 transition-all duration-300 ease-out group ${className}`}
            style={{ transformStyle: "preserve-3d" }}
        >
            <div
                className="absolute inset-0 rounded-[24px] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{
                    background: `radial-gradient(600px circle at var(--mouse-x, 0px) var(--mouse-y, 0px), ${glowColor}, transparent 40%)`
                }}
            />

            <div className="relative z-10">
                {children}
            </div>
        </motion.div>
    );
};

export default InteractiveCard;
