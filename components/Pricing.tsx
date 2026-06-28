import { motion } from "framer-motion";
import Button from "./ui/Button";
import { Check } from "lucide-react";

const plans = [
    {
        name: "Hobby",
        price: "$0",
        period: "/month",
        description: "Perfect for students and enthusiasts just getting started.",
        features: [
            "5 AI Renders per day",
            "Standard Resolution (1024x1024)",
            "Public Community Access",
            "Basic Support"
        ],
        cta: "Start for Free",
        popular: false
    },
    {
        name: "Pro",
        price: "$29",
        period: "/month",
        description: "For professional architects and designers who need power.",
        features: [
            "Unlimited AI Renders",
            "High Resolution (4K)",
            "Private Projects",
            "Priority Support",
            "Commercial Usage Rights",
            "Export to OBJ/FBX (Beta)"
        ],
        cta: "Upgrade to Pro",
        popular: true
    },
    {
        name: "Team",
        price: "$99",
        period: "/month",
        description: "Collaborative features for design studios and firms.",
        features: [
            "Everything in Pro",
            "5 Team Members",
            "Shared Project Workspace",
            "Admin Controls",
            "API Access",
            "Dedicated Account Manager"
        ],
        cta: "Contact Sales",
        popular: false
    }
];

const Pricing = () => {
    return (
        <section id="pricing" className="py-24 relative z-10">
            <div className="container mx-auto px-4">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h2 className="text-3xl font-bold mb-4 text-white">Simple, Transparent Pricing</h2>
                    <p className="text-zinc-400 text-lg">
                        Choose the plan that fits your needs. No hidden fees. Cancel anytime.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                    {plans.map((plan, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            className={`relative glass-panel rounded-[2rem] p-8 flex flex-col transition-all duration-300 hover:-translate-y-1 ${plan.popular ? 'border-primary/50 shadow-glow' : ''}`}
                        >
                            {plan.popular && (
                                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide shadow-glow">
                                    Most Popular
                                </div>
                            )}

                            <div className="mb-6">
                                <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                                <p className="text-zinc-400 mt-2 text-sm">{plan.description}</p>
                            </div>

                            <div className="mb-6">
                                <span className="text-4xl font-serif font-bold text-white">{plan.price}</span>
                                <span className="text-zinc-500 font-sans uppercase tracking-widest text-xs ml-2">{plan.period}</span>
                            </div>

                            <ul className="space-y-4 mb-8 flex-1">
                                {plan.features.map((feature, i) => (
                                    <li key={i} className="flex items-start gap-3 text-sm text-zinc-300">
                                        <Check className="w-5 h-5 text-primary shrink-0" />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            <Button
                                variant={plan.popular ? 'primary' : 'outline'}
                                className="w-full"
                            >
                                {plan.cta}
                            </Button>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Pricing;
