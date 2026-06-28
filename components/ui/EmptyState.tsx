import { motion } from "framer-motion";
import { CopyPlus, FolderOpen } from "lucide-react";

const EmptyState = () => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-md mx-auto text-center py-24 px-6 relative z-10"
        >
            <div className="relative w-24 h-24 mx-auto mb-8">
                <div className="absolute inset-0 bg-amber-500/10 rounded-full blur-xl animate-pulse" />
                <div className="relative w-full h-full bg-gradient-to-br from-white/5 to-white/0 border border-white/10 rounded-3xl flex items-center justify-center backdrop-blur-md">
                    <FolderOpen className="text-zinc-500 w-10 h-10" />
                    <div className="absolute -bottom-2 -right-2 bg-amber-500/20 border border-amber-500/30 p-2 rounded-xl">
                        <CopyPlus className="w-5 h-5 text-amber-500" />
                    </div>
                </div>
            </div>

            <h3 className="text-2xl font-serif text-white mb-3 tracking-tight">Your Dashboard is Empty</h3>
            <p className="text-zinc-400 mb-8 leading-relaxed">
                You haven't created any projects yet.<br />
                Upload a floor plan above to start your first renovation.
            </p>

            <a
                href="#upload"
                className="inline-flex items-center justify-center gap-2 rounded-xl px-8 py-3.5 text-sm font-semibold bg-white text-black hover:bg-zinc-200 transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:-translate-y-0.5"
            >
                <CopyPlus className="w-4 h-4" />
                Start Your First Project
            </a>
        </motion.div>
    );
};

export default EmptyState;
