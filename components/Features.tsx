import { motion } from "framer-motion";
import { Zap, Layout, Wand2, Shield, Users, Layers, Sparkles, Box, Scan } from "lucide-react";
import { FeatureCard } from "./ui/FeatureCard";

const features = [
    {
        icon: <Wand2 size={24} />,
        title: "AI-Powered Rendering",
        description: "Transform 2D floor plans into photorealistic 3D visualizations in seconds using advanced generative AI models that understand architectural context.",
        className: "md:col-span-2 md:row-span-2",
        image: "/images/rendering.jpg"
    },
    {
        icon: <Zap size={24} />,
        title: "Real-Time Generation",
        description: "Stop waiting hours for renders. Roomify delivers high-quality results at the speed of thought, enabling rapid iteration.",
        className: "md:col-span-1 md:row-span-1",
        image: "/images/realtime.jpg"
    },
    {
        icon: <Layout size={24} />,
        title: "Precision Mapping",
        description: "Our algorithms maintain accurate scale and layout fidelity, ensuring your architectural vision is respected down to the inch.",
        className: "md:col-span-1 md:row-span-1",
        image: "/images/precision.jpg"
    },
    {
        icon: <Box size={24} />,
        title: "3D Asset Library",
        description: "Access a vast collection of premium furniture and texture assets to populate your scenes with realistic details.",
        className: "md:col-span-1 md:row-span-1",
        image: "/images/3D-asset.jpg"
    },
    {
        icon: <Shield size={24} />,
        title: "Secure Cloud Storage",
        description: "Your projects are encrypted and stored with redundancy, accessible from anywhere in the world.",
        className: "md:col-span-1 md:row-span-1",
        image: "/images/secureCloude.jpg"
    },
    {
        icon: <Users size={24} />,
        title: "Collaboration",
        description: "Share designs with clients and team members instantly. Gather feedback directly on the 3D model.",
        className: "md:col-span-1 md:row-span-1",
        image: "/images/collabolarion.jpg"
    }
];

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
} as const;

const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            type: "spring",
            stiffness: 50,
            damping: 20
        }
    }
} as const;

const Features = () => {
    return (
        <section id="product" className="py-32 relative z-10 bg-[#000]">
            {/* Background Ambience */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-zinc-900/20 via-black to-black opacity-50 pointer-events-none" />

            <div className="container mx-auto px-4 relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-20">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-4xl md:text-5xl font-serif font-bold mb-6 text-white tracking-tight">
                            Why Choose Roomify?
                        </h2>
                        <p className="text-zinc-400 text-lg md:text-xl font-light leading-relaxed">
                            We combine cutting-edge AI with intuitive design tools to<br className="hidden md:block" /> revolutionize your architectural workflow.
                        </p>
                    </motion.div>
                </div>

                <motion.div
                    className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[minmax(250px,auto)]"
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: "-100px" }}
                >
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            variants={itemVariants}
                            className={feature.className}
                        >
                            <FeatureCard
                                title={feature.title}
                                description={feature.description}
                                icon={feature.icon}
                                className="h-full"
                                image={feature.image}
                            />
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
};

export default Features;
