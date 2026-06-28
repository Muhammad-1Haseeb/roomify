import { motion } from "framer-motion";
import { useState } from "react";

const NavbarLink = ({ name, href }: { name: string; href: string }) => {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <a
            href={href}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="relative px-4 py-2 text-sm font-medium text-zinc-600 hover:text-black transition-colors rounded-full"
        >
            {isHovered && (
                <motion.div
                    layoutId="navbar-pill"
                    className="absolute inset-0 bg-white rounded-full shadow-sm"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    style={{ zIndex: -1 }}
                />
            )}
            <span className="relative z-10">{name}</span>
        </a>
    );
};

export default NavbarLink;
