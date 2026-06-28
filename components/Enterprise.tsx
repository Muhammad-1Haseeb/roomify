import { motion } from "framer-motion";
import { Building2, ArrowRight } from "lucide-react";
import Button from "./ui/Button";

const Enterprise = () => {
    return (
        <section id="enterprise" className="py-24 relative overflow-hidden z-10 text-white">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent pointer-events-none" />
            <div className="container mx-auto px-4 relative z-10">
                <div className="flex flex-col md:flex-row items-center justify-between gap-12 max-w-6xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-left md:w-1/2"
                    >
                        <div className="flex items-center gap-2 mb-4 text-primary font-medium">
                            <Building2 className="w-5 h-5" />
                            <span>Roomify Enterprise</span>
                        </div>

                        <h2 className="text-4xl font-serif font-bold mb-6 text-white">Scale your architectural visualization with Roomify for Teams</h2>

                        <p className="text-zinc-300 text-lg mb-8 leading-relaxed">
                            Custom solutions for large architecture firms and real estate developers.
                            Get dedicated infrastructure, SSO, audit logs, and priority support.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4">
                            <Button size="lg" className="bg-primary text-white hover:bg-primary/90 border-0 shadow-glow">
                                Contact Sales
                            </Button>
                            <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10">
                                Read Case Studies <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="md:w-1/2 flex justify-center"
                    >
                        <div className="relative w-full max-w-md aspect-square glass-panel p-8 border border-white/20 shadow-2xl">
                            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent rounded-2xl pointer-events-none" />
                            <div className="flex flex-col h-full justify-between text-white">
                                <div>
                                    <h3 className="text-2xl font-bold mb-2">Enterprise Plan</h3>
                                    <p className="text-zinc-400">Everything you need to succeed at scale.</p>
                                </div>

                                <ul className="space-y-4">
                                    <li className="flex items-center gap-3">
                                        <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary">✓</div>
                                        <span className="text-zinc-200">Unlimited workspaces</span>
                                    </li>
                                    <li className="flex items-center gap-3">
                                        <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary">✓</div>
                                        <span className="text-zinc-200">Advanced security & SSO</span>
                                    </li>
                                    <li className="flex items-center gap-3">
                                        <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary">✓</div>
                                        <span className="text-zinc-200">Custom AI model tuning</span>
                                    </li>
                                    <li className="flex items-center gap-3">
                                        <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs text-primary">✓</div>
                                        <span className="text-zinc-200">SLA guarantees</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default Enterprise;
