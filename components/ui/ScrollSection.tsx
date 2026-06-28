import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { useRef } from "react";

interface ScrollSectionProps {
    children: React.ReactNode;
    className?: string;
}

export function ScrollSection({ children, className = "" }: ScrollSectionProps) {
    const ref = useRef<HTMLDivElement>(null);

    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start end", "end start"]
    });

    // "Kinetic" Entry: Scale 0.9 -> 1, Opacity 0 -> 1
    // We want the effect to trigger as it enters the viewport (0 to 0.3 range approximately)
    const scale = useTransform(scrollYProgress, [0, 0.3], [0.9, 1]);
    const opacity = useTransform(scrollYProgress, [0, 0.3], [0, 1]);

    // RotateX for that "swinging up" mechanical feel
    // Starts at 10deg (tilted back) and straightens out
    const rotateX = useTransform(scrollYProgress, [0, 0.3], [10, 0]);

    // Spring smoothing for the physics feel - HEAVY
    const physics = { stiffness: 100, damping: 30 };
    const smoothScale = useSpring(scale, physics);
    const smoothOpacity = useSpring(opacity, physics);
    const smoothRotate = useSpring(rotateX, physics);

    return (
        <motion.div
            ref={ref}
            style={{
                scale: smoothScale,
                opacity: smoothOpacity,
                rotateX: smoothRotate,
                transformPerspective: 1000 // Essential for 3D rotation
            }}
            className={`will-change-transform ${className}`}
        >
            {children}
        </motion.div>
    );
}
