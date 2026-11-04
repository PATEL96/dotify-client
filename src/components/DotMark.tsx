import { cn } from "@/lib/utils";

/** Tiny 3x3 dot-matrix logo mark. */
export function DotMark({ className }: { className?: string }) {
    const dots = [
        [0, 0, 0.35],
        [1, 0, 1],
        [2, 0, 0.35],
        [0, 1, 1],
        [1, 1, 0.35],
        [2, 1, 1],
        [0, 2, 0.35],
        [1, 2, 1],
        [2, 2, 0.35],
    ] as const;

    return (
        <svg
            viewBox="0 0 24 24"
            className={cn("text-primary", className)}
            aria-hidden="true"
        >
            {dots.map(([x, y, o]) => (
                <circle
                    key={`${x}-${y}`}
                    cx={4 + x * 8}
                    cy={4 + y * 8}
                    r={3}
                    fill="currentColor"
                    opacity={o}
                />
            ))}
        </svg>
    );
}
