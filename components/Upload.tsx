import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useOutletContext } from "react-router";
import { CheckCircle2, ImageIcon, UploadIcon, Sparkles } from "lucide-react";
import { PROGRESS_INCREMENT, REDIRECT_DELAY_MS, PROGRESS_INTERVAL_MS } from "../lib/constants";
import { motion, AnimatePresence } from "framer-motion";

import { useToast } from "./ui/Toast";
import { trackEvent } from "../lib/analytics";

interface UploadProps {
    onComplete?: (base64Data: string) => void;
    onUploadStart?: () => void;
}

const Upload = ({ onComplete, onUploadStart }: UploadProps) => {
    const [file, setFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [progress, setProgress] = useState(0);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    const { isSignedIn } = useOutletContext<AuthContext>();

    useEffect(() => {
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
            }
        };
    }, []);

    const { addToast } = useToast();

    const validateFile = (file: File): boolean => {
        const MAX_SIZE = 50 * 1024 * 1024; // 50MB
        const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

        if (!ALLOWED_TYPES.includes(file.type)) {
            addToast("Invalid file type. Please upload a JPG, PNG, or WebP image.", "error");
            return false;
        }

        if (file.size > MAX_SIZE) {
            addToast("File too large. Maximum size is 50MB.", "error");
            return false;
        }

        return true;
    };

    const processFile = useCallback((file: File) => {
        if (!isSignedIn) return;

        if (!validateFile(file)) return;

        setFile(file);
        setProgress(0);
        onUploadStart?.();
        trackEvent('upload_started', { fileName: file.name, fileSize: file.size });

        const reader = new FileReader();
        reader.onerror = () => {
            setFile(null);
            setProgress(0);
            addToast("Failed to read file.", "error");
        };
        reader.onloadend = () => {
            const base64Data = reader.result as string;

            intervalRef.current = setInterval(() => {
                setProgress((prev) => {
                    const next = prev + PROGRESS_INCREMENT;
                    if (next >= 100) {
                        if (intervalRef.current) {
                            clearInterval(intervalRef.current);
                            intervalRef.current = null;
                        }
                        timeoutRef.current = setTimeout(() => {
                            onComplete?.(base64Data);
                            trackEvent('upload_completed', { success: true });
                            timeoutRef.current = null;
                        }, REDIRECT_DELAY_MS);
                        return 100;
                    }
                    return next;
                });
            }, PROGRESS_INTERVAL_MS);
        };
        reader.readAsDataURL(file);
    }, [isSignedIn, onComplete, onUploadStart, addToast]);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        if (!isSignedIn) return;
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        if (!isSignedIn) return;

        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) {
            processFile(droppedFile);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!isSignedIn) return;

        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            processFile(selectedFile);
        }
    };

    return (
        <div className="upload w-full px-6 pb-8">
            <AnimatePresence mode="wait">
                {!file ? (
                    <motion.div
                        key="dropzone"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="relative"
                    >
                        <motion.div
                            className={`relative h-48 rounded-2xl border-2 border-dashed transition-colors duration-300 flex flex-col items-center justify-center cursor-pointer overflow-hidden
                                ${isDragging ? 'border-amber-500 bg-amber-500/5' : 'border-white/10 hover:border-white/20 hover:bg-white/5'}
                                ${!isSignedIn ? 'opacity-50 cursor-not-allowed' : ''}
                            `}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            whileHover={isSignedIn ? { scale: 1.01 } : {}}
                            whileTap={isSignedIn ? { scale: 0.99 } : {}}
                        >
                            <input
                                type="file"
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                                accept=".jpg,.jpeg,.png,.webp"
                                disabled={!isSignedIn}
                                onChange={handleChange}
                            />

                            {/* Animated Background Scanline */}
                            {isDragging && (
                                <motion.div
                                    className="absolute inset-0 bg-gradient-to-b from-transparent via-amber-500/10 to-transparent z-0"
                                    initial={{ top: '-100%' }}
                                    animate={{ top: '100%' }}
                                    transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                                />
                            )}

                            <div className="relative z-10 flex flex-col items-center">
                                <motion.div
                                    className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-colors
                                        ${isDragging ? 'bg-amber-500 text-white shadow-[0_0_15px_rgba(245,158,11,0.5)]' : 'bg-white/5 text-zinc-400'}
                                    `}
                                    animate={isDragging ? { scale: 1.1 } : { scale: 1 }}
                                >
                                    <UploadIcon size={20} />
                                </motion.div>
                                <p className="text-zinc-300 font-medium text-sm mb-1">
                                    {isSignedIn ? "Click or drag file here" : "Sign in to upload"}
                                </p>
                                <p className="text-zinc-600 text-xs">auto-processing enabled</p>
                            </div>
                        </motion.div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="status"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="h-48 rounded-2xl bg-[#0F0F0F] border border-white/10 flex flex-col items-center justify-center p-6 relative overflow-hidden"
                    >
                        {/* Ambient Glow */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

                        <div className="relative z-10 flex flex-col items-center w-full max-w-xs">
                            <motion.div
                                className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-600/20 flex items-center justify-center text-amber-500 mb-4 border border-amber-500/20 shadow-[0_0_20px_rgba(245,158,11,0.15)]"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                            >
                                {progress === 100 ? (
                                    <CheckCircle2 className="w-6 h-6 text-green-400" />
                                ) : (
                                    <div className="w-6 h-6 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
                                )}
                            </motion.div>

                            <h3 className="text-white font-serif text-lg mb-4 truncate w-full text-center">{file.name}</h3>

                            <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                                <motion.div
                                    className="h-full bg-gradient-to-r from-amber-500 to-orange-500"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progress}%` }}
                                    transition={{ duration: 0.1 }}
                                    style={{ boxShadow: '0 0 10px rgba(245, 158, 11, 0.5)' }}
                                />
                            </div>

                            <div className="flex justify-between w-full mt-2 text-xs font-mono tracking-wider">
                                <span className="text-amber-500">{Math.round(progress)}%</span>
                                <span className="text-zinc-500">
                                    {progress < 100 ? 'AI IS ANALYZING YOUR FLOOR PLAN...' : 'COMPLETE'}
                                </span>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
export default Upload
