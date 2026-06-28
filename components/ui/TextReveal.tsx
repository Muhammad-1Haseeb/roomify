import { motion, type Variants } from "framer-motion";

interface TextRevealProps {
    text: string;
    className?: string;
    delay?: number;
    as?: "h1" | "h2" | "h3" | "p" | "span";
}

export const TextReveal = ({ text, className = "", delay = 0, as: Component = "p" }: TextRevealProps) => {
    const words = text.split(" ");

    const container: Variants = {
        hidden: { opacity: 0 },
        visible: (i = 1) => ({
            opacity: 1,
            transition: { staggerChildren: 0.12, delayChildren: 0.04 * i + delay },
        }),
    };

    const child: Variants = {
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                type: "spring",
                damping: 12,
                stiffness: 100,
            },
        },
        hidden: {
            opacity: 0,
            y: 20,
            transition: {
                type: "spring",
                damping: 12,
                stiffness: 100,
            },
        },
    };

    return (
        <motion.span
            style={{ display: "inline-block" }} // Ensure inline-block for proper spacing if needed
            variants={container}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className={className}
        >
            {/* We render words, but we want to map over letters if we wanted char-by-char. 
                 For "Luxury" feel, word-by-word with a nice ease is often cleaner. */}
            {words.map((word, index) => (
                <motion.span variants={child} key={index} className="inline-block mr-[0.25em]">
                    {word}
                </motion.span>
            ))}
        </motion.span>
    );
};
