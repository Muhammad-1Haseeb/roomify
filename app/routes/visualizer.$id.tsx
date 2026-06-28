import { useNavigate, useOutletContext, useParams } from "react-router";
import { useEffect, useRef, useState } from "react";
import { generate3DView } from "../../lib/ai.action";
import { Box, Download, RefreshCcw, Share2, X, ChevronDown, Check, Maximize2, Layers } from "lucide-react";
import Button from "../../components/ui/Button";
import { createProject, getProjectById, publishProject, recordUsage } from "../../lib/puter.action";
import { ReactCompareSlider, ReactCompareSliderImage } from "react-compare-slider";
import { useToast } from "../../components/ui/Toast";
import ImageViewer from "../../components/ui/ImageViewer";
import { AnimatePresence, motion } from "framer-motion";
import { trackEvent } from "../../lib/analytics";
import { useRateLimit } from "../../hooks/useRateLimit";

const VisualizerId = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { userId, isSignedIn } = useOutletContext<AuthContext>();
    const { addToast } = useToast();
    const { verifyLimit, consumeToken } = useRateLimit(isSignedIn);

    const hasInitialGenerated = useRef(false);

    const [project, setProject] = useState<DesignItem | null>(null);
    const [isProjectLoading, setIsProjectLoading] = useState(true);

    const [isProcessing, setIsProcessing] = useState(false);
    const [currentImage, setCurrentImage] = useState<string | null>(null);

    // Feature States
    const [isShareOpen, setIsShareOpen] = useState(false);
    const [isDownloadOpen, setIsDownloadOpen] = useState(false);
    const [isViewerOpen, setIsViewerOpen] = useState(false);

    const handleBack = () => navigate('/');

    // Advanced Download Handler (Robust)
    const downloadWithWatermark = async (url: string, filename: string) => {
        try {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.src = url;
            await new Promise((resolve, reject) => {
                img.onload = resolve;
                img.onerror = reject;
            });

            const canvas = document.createElement("canvas");
            // Resize for performance (Max 2048px width)
            const MAX_WIDTH = 2048;
            let width = img.width;
            let height = img.height;

            if (width > MAX_WIDTH) {
                const ratio = MAX_WIDTH / width;
                width = MAX_WIDTH;
                height = height * ratio;
            }

            canvas.width = width;
            canvas.height = height;

            const ctx = canvas.getContext("2d");
            if (!ctx) return;

            // Draw original (resized)
            ctx.drawImage(img, 0, 0, width, height);

            // Draw Watermark
            const text = "Made with Roomify";
            const fontSize = Math.max(24, width * 0.03);
            ctx.font = `bold ${fontSize}px sans-serif`;
            ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
            ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
            ctx.shadowBlur = 4;

            const padding = fontSize;
            const textWidth = ctx.measureText(text).width;

            // Position: Bottom Right
            const x = width - textWidth - padding;
            const y = height - padding;

            ctx.fillText(text, x, y);

            // Download
            const link = document.createElement('a');
            link.download = filename;
            link.href = canvas.toDataURL("image/png"); // Default quality
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            trackEvent('download_completed', { success: true });
        } catch (e) {
            console.error("Watermark failed", e);
            trackEvent('download_completed', { success: false, error: String(e) });
            // Fallback to raw URL if watermark fails (don't block user)
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            addToast("Watermark failed, downloading original", "warning");
        }
    };

    const handleDownload = (type: 'render' | 'original') => {
        setIsDownloadOpen(false);
        trackEvent('download_clicked', { type });
        const url = type === 'render' ? currentImage : project?.sourceImage;
        if (!url) return;

        // Apply watermark to ALL downloads (Free Tier policy) - retained as branding
        void downloadWithWatermark(url, `roomify-${id}-${type}.png`);
        addToast("Downloading with Watermark", "success");
    }

    const handleShare = async () => {
        if (!id) return;
        trackEvent('share_clicked', { projectId: id });
        setIsShareOpen(true);
        // Call publish API
        const { success, data } = await publishProject(id);
        if (success && data) {
            navigator.clipboard.writeText(data);
            addToast("Link copied to clipboard", "success");
        } else {
            addToast("Failed to generate public link", "error");
        }
        setTimeout(() => setIsShareOpen(false), 2000);
    }

    const runGeneration = async (item: DesignItem) => {
        if (!id || !item.sourceImage) return;

        try {
            setIsProcessing(true);

            // Verify Rate Limit
            const limitCheck = await verifyLimit();
            if (!limitCheck.allowed) {
                addToast(`Rate limit reached. Please wait ${limitCheck.cooldownMin} minutes before rendering again.`, "warning");
                setIsProcessing(false);
                return;
            }

            // Consume local and server token
            await consumeToken();

            trackEvent('render_started', { projectId: id });

            const result = await generate3DView({ sourceImage: item.sourceImage });

            if (result.renderedImage) {
                setCurrentImage(result.renderedImage);
                trackEvent('render_completed', { success: true });

                const updatedItem = {
                    ...item,
                    renderedImage: result.renderedImage,
                    renderedPath: result.renderedPath,
                    timestamp: Date.now(),
                    ownerId: item.ownerId ?? userId ?? null,
                    isPublic: item.isPublic ?? false,
                }

                const { success, data: saved, error } = await createProject({ item: updatedItem, visibility: "private" })

                if (success && saved) {
                    setProject(saved);
                    setCurrentImage(saved.renderedImage || result.renderedImage);
                    addToast("Render saved successfully", "success");
                } else {
                    addToast(error || "Failed to save render", "warning");
                }
            }
        } catch (error) {
            console.error('Generation failed: ', error)
            trackEvent('render_completed', { success: false, error: String(error) });
            addToast("Failed to generate 3D view. Please try again.", "error");
        } finally {
            setIsProcessing(false);
        }
    }

    useEffect(() => {
        let isMounted = true;

        const loadProject = async () => {
            if (!id) {
                setIsProjectLoading(false);
                return;
            }

            setIsProjectLoading(true);

            const { success, data: fetchedProject, error } = await getProjectById({ id });

            if (!isMounted) return;

            if (success && fetchedProject) {
                setProject(fetchedProject);
                setCurrentImage(fetchedProject?.renderedImage || null);
                hasInitialGenerated.current = false;
            } else {
                addToast(error || "Failed to load project", "error");
            }
            setIsProjectLoading(false);
        };

        loadProject();

        return () => {
            isMounted = false;
        };
    }, [id]);

    useEffect(() => {
        if (
            isProjectLoading ||
            hasInitialGenerated.current ||
            !project?.sourceImage
        )
            return;

        if (project.renderedImage) {
            setCurrentImage(project.renderedImage);
            hasInitialGenerated.current = true;
            return;
        }

        hasInitialGenerated.current = true;
        void runGeneration(project);
    }, [project, isProjectLoading]);

    return (
        <div className="visualizer min-h-screen bg-[#050505] text-white overflow-x-hidden">
            <nav className="fixed top-0 left-0 w-full z-50 border-b border-white/10 bg-[#050505]/80 backdrop-blur-md">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                            <Box className="w-5 h-5 text-white" />
                        </div>
                        <span className="font-serif text-lg tracking-tight">Roomify</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={handleBack} className="text-muted hover:text-white gap-2">
                            <X className="w-4 h-4" /> Exit
                        </Button>
                    </div>
                </div>
            </nav>

            <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Render / Editor Panel */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Header */}
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-serif mb-1">{project?.name || `Residence ${id}`}</h1>
                                <p className="text-muted text-sm uppercase tracking-widest">Architectural Visualization</p>
                            </div>
                            <div className="flex gap-2 relative">
                                <Button
                                    size="sm"
                                    onClick={handleShare}
                                    className={`bg-white/5 border border-white/10 hover:bg-white/10 text-white ${isShareOpen ? 'ring-2 ring-green-500/50' : ''}`}
                                >
                                    {isShareOpen ? <Check className="w-4 h-4 mr-2 text-green-400" /> : <Share2 className="w-4 h-4 mr-2" />}
                                    {isShareOpen ? 'Copied' : 'Share'}
                                </Button>

                                <div className="relative">
                                    <Button
                                        size="sm"
                                        onClick={() => setIsDownloadOpen(!isDownloadOpen)}
                                        disabled={!currentImage}
                                        className="bg-white text-black hover:bg-zinc-200 shadow-lg shadow-white/5"
                                    >
                                        <Download className="w-4 h-4 mr-2" /> Export <ChevronDown className="w-3 h-3 ml-2 opacity-50" />
                                    </Button>

                                    <AnimatePresence>
                                        {isDownloadOpen && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: 10 }}
                                                className="absolute right-0 top-full mt-2 w-48 bg-[#111] border border-white/10 rounded-xl shadow-xl overflow-hidden z-50 p-1"
                                            >
                                                <button onClick={() => handleDownload('render')} className="w-full text-left px-4 py-2.5 text-sm text-zinc-300 hover:bg-white/10 rounded-lg flex items-center gap-2">
                                                    <RefreshCcw size={14} className="text-amber-500" /> Watermarked Render
                                                </button>
                                                <button onClick={() => handleDownload('original')} className="w-full text-left px-4 py-2.5 text-sm text-zinc-300 hover:bg-white/10 rounded-lg flex items-center gap-2">
                                                    <Box size={14} className="text-blue-500" /> Watermarked Plan
                                                </button>
                                                <button onClick={() => window.print()} className="w-full text-left px-4 py-2.5 text-sm text-zinc-300 hover:bg-white/10 rounded-lg flex items-center gap-2">
                                                    <Layers size={14} className="text-purple-500" /> Side-by-Side (Print)
                                                </button>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>
                        </div>

                        {/* Rendering Stage */}
                        <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border border-white/10 bg-white/5 shadow-2xl group">
                            {currentImage ? (
                                <>
                                    <img
                                        src={currentImage}
                                        alt="AI Render"
                                        className="w-full h-full object-cover cursor-zoom-in transition-transform duration-700 group-hover:scale-105"
                                        onClick={() => setIsViewerOpen(true)}
                                    />
                                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-end gap-2">
                                        <span className="text-xs text-white bg-black/50 px-2 py-1 rounded backdrop-blur-md">Click to Zoom</span>
                                        <button
                                            onClick={() => setIsViewerOpen(true)}
                                            className="p-2 bg-black/50 backdrop-blur-md rounded-full text-white/70 hover:text-white border border-white/10"
                                        >
                                            <Maximize2 size={16} />
                                        </button>
                                    </div>
                                    {/* Watermark Overlay Preview (Subtle) */}
                                    <div className="absolute bottom-4 right-4 text-white/30 font-bold text-xs pointer-events-none">
                                        Made with Roomify
                                    </div>
                                </>
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-muted/50">
                                    {project?.sourceImage ? (
                                        <img src={project.sourceImage} alt="Original" className="w-full h-full object-cover opacity-30 blur-sm" />
                                    ) : (
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="w-12 h-12 rounded-full bg-white/5 animate-pulse" />
                                            <p>Loading Workspace...</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {isProcessing && (
                                <div className="absolute inset-0 z-10 bg-black/60 backdrop-blur-sm flex items-center justify-center">
                                    <div className="bg-[#0A0A0A] border border-white/10 p-6 rounded-xl flex flex-col items-center shadow-2xl">
                                        <RefreshCcw className="w-8 h-8 text-white mb-4 animate-spin" />
                                        <h3 className="text-lg font-medium text-white">Rendering</h3>
                                        <p className="text-sm text-zinc-500">Generating 3D Visualization</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Sidebar / Comparison */}
                    <div className="space-y-6">
                        <div className="p-2 rounded-2xl border border-zinc-800 bg-zinc-900/50 backdrop-blur-md">
                            <div className="p-4 border-b border-white/5 mb-4">
                                <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-widest">
                                    Live Comparison
                                </h3>
                            </div>

                            <div className="aspect-[4/3] relative rounded-xl overflow-hidden border border-white/5 bg-black/50">
                                {project?.sourceImage && currentImage ? (
                                    <ReactCompareSlider
                                        itemOne={<ReactCompareSliderImage src={project.sourceImage} alt="Original" />}
                                        itemTwo={<ReactCompareSliderImage src={currentImage} alt="Rendered" />}
                                        style={{ height: '100%', width: '100%' }}
                                    />
                                ) : (
                                    <div className="h-full flex items-center justify-center text-zinc-600 text-xs">
                                        Generating Preview...
                                    </div>
                                )}
                            </div>
                            <p className="text-xs text-zinc-500 mt-4 text-center">
                                Drag slider to compare original vs render
                            </p>
                        </div>
                    </div>
                </div>
            </main>

            <ImageViewer
                isOpen={isViewerOpen}
                onClose={() => setIsViewerOpen(false)}
                src={currentImage || ''}
            />
        </div>
    )
}
export default VisualizerId
