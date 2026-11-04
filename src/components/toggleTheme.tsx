"use client";
import { SunIcon, MoonIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { Button } from "./ui/button";

const subscribe = () => () => {};

export const ThemeToggleButton = () => {
    const { resolvedTheme, setTheme } = useTheme();
    // Avoid hydration mismatch: the resolved theme is unknown on the server.
    const mounted = useSyncExternalStore(
        subscribe,
        () => true,
        () => false,
    );
    const isDark = mounted && resolvedTheme === "dark";

    return (
        <Button
            onClick={() => setTheme(isDark ? "light" : "dark")}
            variant="ghost"
            size="icon"
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            title={isDark ? "Switch to light theme" : "Switch to dark theme"}
        >
            {isDark ? <SunIcon /> : <MoonIcon />}
        </Button>
    );
};
