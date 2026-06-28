import { Box } from "lucide-react";
import Button from "./ui/Button";
import { useOutletContext } from "react-router";
import NavbarLink from "./ui/NavbarLink";
import { useEffect, useState } from "react";
import { cn } from "../lib/utils";

const Navbar = () => {
    const { isSignedIn, userName, signIn, signOut } = useOutletContext<AuthContext>()

    // Scroll State for Sticky/Shrink effect
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 20) {
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const handleAuthClick = async () => {
        if (isSignedIn) {
            try {
                await signOut();
            } catch (e) {
                console.error(`Puter sign out failed: ${e}`);
            }

            return;
        }

        try {
            await signIn();
        } catch (e) {
            console.error(`Puter sign in failed: ${e}`);
        }
    };

    return (
        <header
            className={cn(
                "fixed top-0 z-50 w-full border-b transition-all duration-300 ease-in-out",
                isScrolled
                    ? "bg-[#020202]/80 backdrop-blur-xl border-white/5 shadow-lg"
                    : "bg-[#020202]/0 backdrop-blur-none border-transparent"
            )}
        >
            <nav
                className={cn(
                    "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between transition-all duration-300 ease-in-out",
                    isScrolled ? "h-16" : "h-24" // Shrink from h-24 to h-16
                )}
            >
                <div className="flex items-center gap-8">
                    <div className="flex items-center gap-2">
                        <Box className={cn("text-white transition-all duration-300", isScrolled ? "w-5 h-5" : "w-6 h-6")} />
                        <span className={cn("font-serif tracking-tight text-white transition-all duration-300", isScrolled ? "text-lg" : "text-xl")}>
                            Roomify
                        </span>
                    </div>

                    <ul className="hidden md:flex items-center space-x-1 p-1 bg-white/5 backdrop-blur-md rounded-full border border-white/10">
                        {[
                            { name: "Product", href: "#product" },
                            { name: "Pricing", href: "#pricing" },
                            { name: "Community", href: "#community" },
                            { name: "Enterprise", href: "#enterprise" },
                        ].map((link) => (
                            <NavbarLink key={link.name} {...link} />
                        ))}
                    </ul>
                </div>

                <div className="actions flex items-center gap-4">
                    {isSignedIn ? (
                        <>
                            <span className="hidden sm:inline-block text-sm text-zinc-400">
                                {userName ? `Hi, ${userName}` : 'Signed in'}
                            </span>

                            <Button size="sm" onClick={handleAuthClick} className="bg-white/10 text-white hover:bg-white/20 border-white/10">
                                Log Out
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button onClick={handleAuthClick} size="sm" variant="ghost" className="text-zinc-300 hover:text-white hover:bg-white/10">
                                Log In
                            </Button>

                            <a href="#upload" className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold bg-white text-black hover:bg-zinc-200 transition-colors">
                                Get Started
                            </a>
                        </>
                    )}
                </div>
            </nav>
        </header>
    )
}

export default Navbar
