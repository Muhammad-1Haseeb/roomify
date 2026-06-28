import { useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue } from 'framer-motion';

interface FeatureCardProps {
    title: string;
    description: string;
    icon: React.ReactNode;
    className?: string; // For grid spans
    image?: string;
}

export const FeatureCard = ({ title, description, icon, className = "", image }: FeatureCardProps) => {
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    const handleMouseMove = ({ currentTarget, clientX, clientY }: React.MouseEvent) => {
        const { left, top } = currentTarget.getBoundingClientRect();
        mouseX.set(clientX - left);
        mouseY.set(clientY - top);
    };

    return (
        <motion.div
            className={`group relative border border-white/10 bg-[#020202]/50 overflow-hidden rounded-3xl ${className}`}
            onMouseMove={handleMouseMove}
            whileHover={{ y: -5 }}
            transition={{ duration: 0.3 }}
        >
            {/* Image Background */}
            {image && (
                <>
                    <img
                        src={image}
                        alt={title}
                        className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105 opacity-60"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/50 to-black/90" />
                </>
            )}

            {/* Spotlight Gradient */}
            <motion.div
                className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 transition duration-300 group-hover:opacity-100"
                style={{
                    background: useMotionTemplate`
            radial-gradient(
              650px circle at ${mouseX}px ${mouseY}px,
              rgba(217, 119, 6, 0.15),
              transparent 80%
            )
          `,
                }}
            />

            {/* Content */}
            <div className="relative h-full p-8 flex flex-col justify-between z-10">
                <div className="mb-6 w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:scale-110 group-hover:bg-amber-500/10 group-hover:border-amber-500/20 transition-all duration-300 backdrop-blur-md">
                    <div className="text-zinc-400 group-hover:text-amber-500 transition-colors">
                        {icon}
                    </div>
                </div>

                <div className="space-y-2">
                    <h3 className="text-xl font-bold text-white group-hover:text-amber-500 transition-colors drop-shadow-md">{title}</h3>
                    <p className="text-zinc-300 text-sm leading-relaxed drop-shadow-sm">{description}</p>
                </div>
            </div>

            {/* Inner Glow / Noise */}
            <div className="absolute inset-0 bg-white/[0.02] opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-50" />
            <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-20" />

        </motion.div>
    );
};
