"use client";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const SIZE = 120;

function isLight(hex: string) {
	const n = parseInt(hex.slice(1), 16);
	const r = (n >> 16) & 255,
		g = (n >> 8) & 255,
		b = n & 255;
	return 0.299 * r + 0.587 * g + 0.114 * b > 140;
}

interface DotSampleProps {
	gridSize: number;
	padSize: number;
	backgroundColor: string;
	transparent: boolean;
}

/**
 * Live swatch that uses the exact same step/radius math as the real renderer
 * (step = gridSize, radius = (gridSize - padSize) / 2), so dot density is truthful.
 */
export function DotSample({ gridSize, padSize, backgroundColor, transparent }: DotSampleProps) {
	const ref = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		const canvas = ref.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;

		const dpr = window.devicePixelRatio || 1;
		canvas.width = SIZE * dpr;
		canvas.height = SIZE * dpr;
		ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
		ctx.clearRect(0, 0, SIZE, SIZE);

		if (!transparent) {
			ctx.fillStyle = backgroundColor;
			ctx.fillRect(0, 0, SIZE, SIZE);
		}

		const radius = (gridSize - padSize) / 2;
		const dot = !transparent && isLight(backgroundColor) ? "17,17,17" : "245,245,245";
		const cols = Math.ceil(SIZE / gridSize);
		for (let row = 0; row < cols; row++) {
			for (let col = 0; col < cols; col++) {
				// Fade diagonally so the sample hints at varying image tones.
				const t = (row + col) / (cols * 2 - 2 || 1);
				const accent = (row + col) % 5 === 0;
				ctx.fillStyle = accent
					? `rgba(224,32,40,${0.45 + t * 0.55})`
					: `rgba(${dot},${0.3 + t * 0.7})`;
				ctx.beginPath();
				ctx.arc(col * gridSize + gridSize / 2, row * gridSize + gridSize / 2, radius, 0, Math.PI * 2);
				ctx.fill();
			}
		}
	}, [gridSize, padSize, backgroundColor, transparent]);

	return (
		<div
			className={cn(
				"overflow-hidden rounded-lg border border-border",
				transparent && "checkerboard",
			)}
			style={{ width: SIZE, height: SIZE }}
		>
			<canvas
				ref={ref}
				style={{ width: SIZE, height: SIZE }}
				role="img"
				aria-label={`Sample of dot pattern with grid size ${gridSize} and padding ${padSize}`}
			/>
		</div>
	);
}
