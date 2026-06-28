import type { Route } from "./+types/home";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, Clock, Layers, FolderOpen } from "lucide-react";

import Navbar from "../../components/Navbar";
import Button from "../../components/ui/Button";
import Upload from "../../components/Upload";
import { useToast } from "../../components/ui/Toast";
import { createProject, getProjects, deleteProject, renameProject } from "../../lib/puter.action";

import Features from "../../components/Features";
import Pricing from "../../components/Pricing";
import Enterprise from "../../components/Enterprise";
import Footer from "../../components/Footer";
import { FluidBackground } from "../../components/ui/FluidBackground";
import { FluidSurface } from "../../components/ui/FluidSurface";
import { TextReveal } from "../../components/ui/TextReveal";
import InteractiveCard from "../../components/ui/InteractiveCard";
import { ScrollSection } from "../../components/ui/ScrollSection";
import ProjectCard from "../../components/ui/ProjectCard";
import { LiquidCursor } from "../../components/ui/LiquidCursor";
import EmptyState from "../../components/ui/EmptyState";

export function meta({ }: Route.MetaArgs) {
    return [
        { title: "New React Router App" },
        { name: "description", content: "Welcome to React Router!" },
    ];
}

export default function Home() {
    const navigate = useNavigate();
    const [projects, setProjects] = useState<DesignItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const isCreatingProjectRef = useRef(false);
    const { addToast } = useToast();

    const [isUploading, setIsUploading] = useState(false);

    // Scroll Physics for "Bulge" Effect
    const targetRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: targetRef,
        offset: ["start start", "end end"]
    });

    const heroScale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95]);
    const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
    const sectionSkew = useTransform(scrollYProgress, [0.1, 0.3, 0.5], [0, 2, 0]); // Subtle bulge

    const handleUploadStart = () => {
        setIsUploading(true);
        // Scroll to projects section
        const projectsSection = document.getElementById("community");
        if (projectsSection) {
            projectsSection.scrollIntoView({ behavior: "smooth" });
        }
    }

    const handleUploadComplete = async (base64Image: string) => {
        setIsUploading(false); // Stop loading skeleton
        try {
            if (isCreatingProjectRef.current) return false;
            isCreatingProjectRef.current = true;
            const newId = Date.now().toString();
            const name = `Residence ${newId}`;

            const newItem = {
                id: newId, name, sourceImage: base64Image,
                renderedImage: undefined,
                timestamp: Date.now()
            }

            const { success, data: saved, error } = await createProject({ item: newItem, visibility: 'private' });

            if (!success || !saved) {
                console.error("Failed to create project", error);
                addToast(error || "Failed to create project", "error");
                return false;
            }

            addToast("Project created successfully", "success");
            setProjects((prev) => [saved, ...prev]);

            navigate(`/visualizer/${newId}`, {
                state: {
                    initialImage: saved.sourceImage,
                    initialRendered: saved.renderedImage || null,
                    name
                }
            });

            return true;
        } finally {
            setIsUploading(false); // Ensure it's off
            isCreatingProjectRef.current = false;
        }
    }

    const handleDeleteProject = async (id: string) => {
        const projectToDelete = projects.find(p => p.id === id);
        // Optimistic delete
        setProjects(prev => prev.filter(p => p.id !== id));

        // Show Undo Toast
        addToast("Project deleted", "normal", 5000, {
            label: "Undo",
            onClick: () => {
                // Restore project
                if (projectToDelete) {
                    setProjects(prev => [projectToDelete, ...prev].sort((a, b) => b.timestamp - a.timestamp));
                    // We don't need to call API if we didn't actually delete it yet? 
                    // Actually, let's call API to delete after a delay or just delete immediately and restore if undone.
                    // For simplicity and "Pro" feel, let's just restore it locally and assume the delete API wasn't termed "permanent" instantly or we re-create.
                    // But `deleteProject` IS permanent on the backend.
                    // So we should probably wait to call `deleteProject` OR re-create it.
                    // Re-creating might lose ID.
                    // Let's go with: The API call happens, if Undo is clicked, we Re-Save it (acting as restore).

                    // Actually, a better "Undo" pattern for simple apps is to NOT call delete immediately, but set a timeout.
                    // But for this refactor, let's just "restore" by re-saving if the user clicks Undo.
                    // OR simple: We just re-add it to the list and hope the user doesn't notice the ID change if we re-save? 
                    // No, let's try to not await the delete inside the undo logic.

                    // Standard approach:
                    // 1. Optimistic remove.
                    // 2. Call Delete API.
                    // 3. If Undo -> Re-create (since we don't have soft delete).
                    // This is "Pro" enough for now.
                    void createProject({ item: projectToDelete, visibility: 'private' });
                }
            }
        });

        const { success, error } = await deleteProject(id);
        if (!success) {
            console.error("Failed to delete project", error);
            // If it failed, we should put it back
            if (projectToDelete) {
                setProjects(prev => [projectToDelete, ...prev].sort((a, b) => b.timestamp - a.timestamp));
            }
            addToast("Failed to delete project", "error");
        }
    }

    const handleRenameProject = async (id: string, newName: string) => {
        // Optimistic update
        const originalProjects = [...projects];
        setProjects(prev => prev.map(p => p.id === id ? { ...p, name: newName } : p));

        const { success, error } = await renameProject(id, newName);
        if (!success) {
            console.error("Failed to rename project", error);
            addToast("Failed to rename project", "error");
            setProjects(originalProjects); // Revert
        } else {
            addToast("Project renamed", "success");
        }
    }



    useEffect(() => {
        const fetchProjects = async () => {
            setIsLoading(true);
            try {
                const { success, data, error } = await getProjects();

                if (success && data) {
                    // Sort by newest first
                    setProjects(data.sort((a, b) => b.timestamp - a.timestamp));
                    setError(null);
                } else {
                    console.warn("Failed to load projects", error);
                    setError(error || "Unable to retrieve architectural data.");
                }
            } catch (err) {
                console.error("Critical API Error", err);
                setError("System Integrity Failure. Please retry.");
            } finally {
                setIsLoading(false);
            }
        }

        fetchProjects();
    }, []);

    return (
        <>
            <Navbar />
            <div className="home relative min-h-screen bg-transparent overflow-x-hidden perspective-1000" ref={targetRef}>

                <motion.section
                    style={{ scale: heroScale, opacity: heroOpacity }}
                    className="hero relative z-10 origin-top pt-40 min-h-screen flex flex-col items-center justify-center text-center px-4"
                >
                    <div className="announce mb-12">
                        <div className="dot">
                            <div className="pulse"></div>
                        </div>
                        <p>Introducing Roomify 2.0</p>
                    </div>

                    <div className="max-w-4xl mx-auto mb-10">
                        <TextReveal
                            as="h1"
                            text="Build beautiful spaces at the speed of thought with Roomify"
                            className="text-5xl md:text-7xl font-serif leading-[1.1] text-white tracking-[-0.03em]"
                            delay={0.2}
                        />
                    </div>

                    <div className="max-w-2xl mx-auto mb-16">
                        <TextReveal
                            as="p"
                            text="Roomify is an AI-first design environment that helps you visualize, render, and ship architectural projects faster than ever."
                            className="text-base md:text-lg font-sans text-muted leading-relaxed"
                            delay={0.5}
                        />
                    </div>

                    <div className="actions flex items-center justify-center gap-6 mb-20 animate-fade-in-up" style={{ animationDelay: '0.8s', animationFillMode: 'both' }}>
                        <a href="#upload" className="inline-flex items-center justify-center rounded-lg px-8 py-3 text-base font-semibold bg-white text-black hover:bg-zinc-200 transition-all duration-300">
                            Start Building <ArrowRight className="ml-2 w-4 h-4" />
                        </a>

                        <Button variant="ghost" size="lg" className="px-8 py-3 text-white border border-white/20 hover:bg-white/10 hover:border-white/40">
                            Watch Demo
                        </Button>
                    </div>

                    <div id="upload" className="upload-shell w-full max-w-xl mx-auto animate-fade-in-up relative z-20" style={{ animationDelay: '1.0s', animationFillMode: 'both' }}>
                        {/* Glow Effect */}
                        <div className="absolute -inset-1 bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-amber-500/20 rounded-3xl blur-xl opacity-30 animate-pulse" />

                        <div className="upload-card bg-[#0A0A0A]/80 backdrop-blur-xl border border-white/10 shadow-2xl rounded-3xl p-1 relative overflow-hidden">
                            <div className="upload-head pt-8 pb-4 text-center relative z-10">
                                <div className="upload-icon mx-auto w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/10 to-orange-600/10 flex items-center justify-center mb-4 border border-amber-500/20 shadow-[0_0_15px_rgba(217,119,6,0.1)]">
                                    <Layers className="w-6 h-6 text-amber-500" />
                                </div>

                                <h3 className="text-xl font-serif text-white mb-2 tracking-tight">Upload Floor Plan</h3>
                                <p className="text-sm text-zinc-400 font-light tracking-wide">JPG, PNG • Max 50MB</p>
                            </div>

                            <Upload onComplete={handleUploadComplete} onUploadStart={handleUploadStart} />
                        </div>
                    </div>
                </motion.section>

                {/* Gradient Blend Section */}
                <div className="h-40 bg-gradient-to-b from-transparent to-background -mt-32 relative z-20 pointer-events-none" />

                <ScrollSection className="projects relative z-20 bg-transparent border-t border-white/5">
                    <div id="community" className="section-inner container mx-auto px-4 py-32">
                        <div className="section-head mb-24 text-center">
                            <div className="copy max-w-2xl mx-auto">
                                <h2 className="text-5xl font-serif text-white mb-6">Recent Projects</h2>
                                <p className="text-muted text-xl font-light">Explore a gallery of AI-generated architectural visions.</p>
                            </div>
                        </div>

                        {isLoading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16">
                                {[1, 2, 3].map(i => (
                                    <ProjectCard key={i} isLoading={true} />
                                ))}
                            </div>
                        ) : error ? (
                            <div className="max-w-md mx-auto">
                                <div className="glass-panel p-12 text-center">
                                    <h3 className="text-xl text-white mb-2">Connection Lost</h3>
                                    <p className="text-muted mb-6">{error}</p>
                                    <Button onClick={() => window.location.reload()} variant="outline">Retry</Button>
                                </div>
                            </div>
                        ) : (projects.length === 0 && !isUploading) ? (
                            <EmptyState />
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16">
                                {/* Skeleton Card during Upload */}
                                {isUploading && (
                                    <ProjectCard isLoading={true} />
                                )}
                                {projects.map((project) => (
                                    <ProjectCard
                                        key={project.id}
                                        project={project}
                                        onClick={() => navigate(`/visualizer/${project.id}`)}
                                        onDelete={handleDeleteProject}
                                        onRename={handleRenameProject}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </ScrollSection>


                <Features />
                <Pricing />
                <Enterprise />
                <Footer />
            </div>
        </>
    )
}
