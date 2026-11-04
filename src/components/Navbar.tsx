import Link from "next/link";
import { Github, Heart, Star } from "lucide-react";
import { ThemeToggleButton } from "./toggleTheme";
import { DotMark } from "./DotMark";
import { Button } from "./ui/button";

const links = [
    {
        href: "https://github.com/PATEL96",
        label: "Follow @PATEL96 on GitHub",
        Icon: Github,
        className: "",
    },
    {
        href: "https://github.com/PATEL96/dotify-client",
        label: "Star PATEL96/dotify-client on GitHub",
        Icon: Star,
        className: "hover:text-yellow-500",
    },
    {
        href: "https://github.com/sponsors/PATEL96",
        label: "Sponsor @PATEL96 on GitHub",
        Icon: Heart,
        className: "hover:text-pink-500",
    },
];

export default function Navbar() {
    return (
        <header className="sticky top-0 z-30 border-b border-border bg-background/70 backdrop-blur-md">
            <nav
                aria-label="Main"
                className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-6"
            >
                <Link
                    href="/"
                    className="flex items-center gap-2.5 rounded-md"
                    aria-label="Dotify home"
                >
                    <DotMark className="size-6" />
                    <span className="font-display text-2xl font-bold leading-none tracking-wide">
                        DOTIFY
                    </span>
                </Link>

                <div className="flex items-center gap-1">
                    {links.map(({ href, label, Icon, className }) => (
                        <Button
                            key={href}
                            asChild
                            variant="ghost"
                            size="icon"
                            className={className}
                        >
                            <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={label}
                                title={label}
                            >
                                <Icon />
                            </a>
                        </Button>
                    ))}
                    <span
                        className="mx-1 h-5 w-px bg-border"
                        aria-hidden="true"
                    />
                    <ThemeToggleButton />
                </div>
            </nav>
        </header>
    );
}
