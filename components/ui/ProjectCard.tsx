import { useRef, useState } from "react";
import { ArrowUpRight, Clock, Layers, Trash2, Edit2, Check, X, Download } from "lucide-react";
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "framer-motion";
import { shareProject } from "../../lib/puter.action";
import { useToast } from "./Toast";

interface ProjectCardProps {
    project?: DesignItem;
    isLoading?: boolean;
    onClick?: () => void;
    onDelete?: (id: string) => void;
    onRename?: (id: string, newName: string) => void;
    className?: string;
}

export default function ProjectCard({ project, isLoading, onClick, onDelete, onRename, className = "" }: ProjectCardProps) {
    const ref = useRef<HTMLDivElement>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState(project?.name || "");
    const { addToast } = useToast();

    // Physics
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const mouseXSpring = useSpring(x);
    const mouseYSpring = useSpring(y);

    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["17.5deg", "-17.5deg"]);
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-17.5deg", "17.5deg"]);

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const xPct = mouseX / width - 0.5;
        const yPct = mouseY / height - 0.5;
        x.set(xPct);
        y.set(yPct);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (project && onDelete) {
            onDelete(project.id);
        }
    };

    const handleEditClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsEditing(true);
    };

    const handleSaveRename = (e: React.MouseEvent | React.KeyboardEvent) => {
        e.stopPropagation();
        if (project && onRename && editName.trim()) {
            onRename(project.id, editName);
            setIsEditing(false);
        }
    };

    const handleCancelRename = (e: React.MouseEvent | React.KeyboardEvent) => {
        e.stopPropagation();
        setEditName(project?.name || "");
        setIsEditing(false);
    };

    const handleShare = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!project) return;

        try {
            const { success, data } = await shareProject(project.id);
            if (success && data) {
                await navigator.clipboard.writeText(data);
                addToast("Link copied to clipboard", "success");
            } else {
                // Fallback
                const url = `${window.location.origin}/visualizer/${project.id}`;
                await navigator.clipboard.writeText(url);
                addToast("Link copied to clipboard", "success");
            }
        } catch (err) {
            const url = `${window.location.origin}/visualizer/${project.id}`;
            navigator.clipboard.writeText(url);
            addToast("Link copied to clipboard", "success");
        }
    };

    const handleDownload = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!project?.renderedImage && !project?.sourceImage) return;

        const link = document.createElement('a');
        link.href = project.renderedImage || project.sourceImage!;
        link.download = `${project.name || 'project'}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    if (isLoading) {
        return (
            <div className="h-[400px] w-full rounded-3xl bg-white/5 animate-pulse border border-white/10" />
        );
    }

    if (!project) return null;

    return (
        <AnimatePresence>
            <motion.div
                ref={ref}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                style={{
                    rotateX,
                    rotateY,
                    transformStyle: "preserve-3d",
                }}
                onClick={onClick}
                className={`group relative h-[400px] w-full rounded-3xl bg-zinc-900 border border-white/10 cursor-pointer flex flex-col overflow-hidden transition-colors hover:border-white/30 ${className}`}
            >
                {/* Image Section */}
                <div style={{ transform: "translateZ(50px)" }} className="relative h-2/3 w-full overflow-hidden rounded-t-3xl bg-black">
                    <img
                        src={project.renderedImage || project.sourceImage}
                        alt={project.name || "Project Image"}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />

                    {/* Actions */}
                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <button
                            onClick={handleDownload}
                            className="p-2 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white hover:bg-white hover:text-black transition-colors"
                            title="Download Image"
                        >
                            <Download size={16} />
                        </button>
                        <button
                            onClick={handleShare}
                            className="p-2 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white hover:bg-green-500 hover:text-white transition-colors"
                            title="Share Project (Copy Link)"
                        >
                            <ArrowUpRight size={16} />
                        </button>
                        <button
                            onClick={handleEditClick}
                            className="p-2 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white hover:bg-white hover:text-black transition-colors"
                            title="Rename Project"
                        >
                            <Edit2 size={16} />
                        </button>
                        <button
                            onClick={handleDelete}
                            className="p-2 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-red-400 hover:bg-red-500 hover:text-white transition-colors"
                            title="Delete Project"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                </div>

                {/* Content Section */}
                <div style={{ transform: "translateZ(20px)" }} className="p-6 flex flex-col justify-between grow bg-[#111] relative z-20">
                    <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />

                    <div className="flex justify-between items-start gap-4">
                        <div className="flex flex-col gap-1 w-full">
                            {isEditing ? (
                                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                    <input
                                        type="text"
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                        className="bg-white/10 border border-white/20 rounded px-2 py-1 text-white font-serif text-lg w-full focus:outline-none focus:border-amber-500"
                                        autoFocus
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') handleSaveRename(e);
                                            if (e.key === 'Escape') handleCancelRename(e as any);
                                        }}
                                    />
                                    <button onClick={handleSaveRename} className="text-green-400 hover:text-green-300"><Check size={18} /></button>
                                    <button onClick={handleCancelRename} className="text-red-400 hover:text-red-300"><X size={18} /></button>
                                </div>
                            ) : (
                                <>
                                    <h3 className="text-xl font-serif text-white group-hover:text-amber-500 transition-colors duration-300 truncate">
                                        {project.name || "Untitled Project"}
                                    </h3>
                                    <div className="flex items-center text-zinc-500 text-xs font-mono uppercase tracking-widest gap-2">
                                        <Clock size={12} />
                                        <span>{new Date(project.timestamp).toLocaleDateString()}</span>
                                    </div>
                                </>
                            )}
                        </div>

                        {!isEditing && (
                            <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-white/50 group-hover:bg-amber-500 group-hover:text-white group-hover:border-amber-500 transition-all duration-500 rotate-0 group-hover:rotate-45 shrink-0">
                                <ArrowUpRight size={18} />
                            </div>
                        )}
                    </div>
                </div>

                {/* Ambient Shadow (Behind) */}
                <motion.div
                    className="absolute inset-4 rounded-3xl bg-amber-500/20 blur-3xl -z-10 opacity-0 group-hover:opacity-30 transition-opacity duration-700"
                    style={{ transform: "translateZ(-10px)" }}
                />
            </motion.div>
        </AnimatePresence>
    );
}
