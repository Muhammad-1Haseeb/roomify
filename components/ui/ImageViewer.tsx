import { X, ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

interface ImageViewerProps {
    src: string;
    alt?: string;
    isOpen: boolean;
    onClose: () => void;
}

export default function ImageViewer({ src, alt, isOpen, onClose }: ImageViewerProps) {
    const [scale, setScale] = useState(1);

    // Reset scale when opening a new image
    useEffect(() => {
        if (isOpen) setScale(1);
    }, [isOpen]);

    // Handle Esc key
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    const handleZoomIn = (e: React.MouseEvent) => {
        e.stopPropagation();
        setScale(prev => Math.min(prev + 0.5, 4));
    };

    const handleZoomOut = (e: React.MouseEvent) => {
        e.stopPropagation();
        setScale(prev => Math.max(prev - 0.5, 1));
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl"
                    onClick={onClose}
                >
                    {/* Controls */}
                    <div className="absolute top-4 right-4 flex items-center gap-2 z-50">
                        <button
                            onClick={handleZoomOut}
                            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                            disabled={scale <= 1}
                        >
                            <ZoomOut size={20} />
                        </button>
                        <button
                            onClick={handleZoomIn}
                            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                            disabled={scale >= 4}
                        >
                            <ZoomIn size={20} />
                        </button>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-full bg-white/10 hover:bg-red-500/20 text-white hover:text-red-400 transition-colors"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    {/* Image Container */}
                    <div
                        className="relative w-full h-full flex items-center justify-center p-4 overflow-hidden"
                        onClick={(e) => e.stopPropagation()} // Prevent close on background click if clicked on container space
                    >
                        <motion.div
                            drag={scale > 1}
                            dragConstraints={{ left: -1000, right: 1000, top: -1000, bottom: 1000 }}
                            className="relative"
                            style={{ cursor: scale > 1 ? 'grab' : 'default' }}
                        >
                            <motion.img
                                src={src}
                                alt={alt || "Full screen view"}
                                className="max-w-screen max-h-screen object-contain rounded-lg shadow-2xl"
                                animate={{ scale }}
                                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                draggable={false}
                            />
                        </motion.div>
                    </div>

                    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/50 text-sm font-mono bg-black/50 px-4 py-1 rounded-full border border-white/10">
                        {Math.round(scale * 100)}% • Drag to Pan
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
