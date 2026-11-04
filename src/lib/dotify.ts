export type ExportFormat = "png" | "jpeg" | "webp" | "svg";

export const FORMATS: ExportFormat[] = ["png", "jpeg", "webp", "svg"];

export const FORMAT_LABELS: Record<ExportFormat, string> = {
	png: "PNG",
	jpeg: "JPEG",
	webp: "WebP",
	svg: "SVG",
};

export const FORMAT_HINTS: Record<ExportFormat, string> = {
	png: "Lossless",
	jpeg: "Lossy",
	webp: "Optimized",
	svg: "Vector",
};

export const GRID_MIN = 5;
export const GRID_MAX = 50;
export const GRID_STEP = 5;
export const PAD_MIN = 2;
export const PAD_MAX = 5;
export const QUALITY_MIN = 10;
export const QUALITY_MAX = 100;

export const DEFAULT_OPTIONS: DotOptions = {
	gridSize: 10,
	padSize: 2,
	backgroundColor: "#000000",
	transparent: false,
	quality: 80,
};

export interface DotOptions {
	gridSize: number;
	padSize: number;
	backgroundColor: string;
	transparent: boolean;
	quality: number;
}

export interface Circle {
	x: number;
	y: number;
	r: number;
	color: string;
}

export interface ProcessedResult {
	url: string;
	/** Size in bytes of the exported file. */
	size: number;
}

// Utility function to enhance color with alpha support
export function enhanceColor(
	r: number,
	g: number,
	b: number,
	a: number,
	contrastFactor: number,
	saturationFactor: number,
) {
	const enhanceContrast = (value: number) =>
		Math.max(0, Math.min(255, ((value / 255 - 0.5) * contrastFactor + 0.5) * 255));

	const enhanceSaturation = (r: number, g: number, b: number) => {
		const gray = 0.3 * r + 0.59 * g + 0.11 * b;
		return {
			r: Math.min(255, r + saturationFactor * (r - gray)),
			g: Math.min(255, g + saturationFactor * (g - gray)),
			b: Math.min(255, b + saturationFactor * (b - gray)),
		};
	};

	r = enhanceContrast(r);
	g = enhanceContrast(g);
	b = enhanceContrast(b);

	const saturated = enhanceSaturation(r, g, b);
	return {
		r: Math.floor(saturated.r),
		g: Math.floor(saturated.g),
		b: Math.floor(saturated.b),
		a,
	};
}

// Average color function with alpha support
export function averageColor(
	gridData: Uint8ClampedArray,
	contrastFactor: number,
	saturationFactor: number,
) {
	let r = 0,
		g = 0,
		b = 0,
		a = 0;
	let count = 0;

	for (let i = 0; i < gridData.length; i += 4) {
		// Only include pixels with significant alpha
		if (gridData[i + 3] > 20) {
			r += gridData[i];
			g += gridData[i + 1];
			b += gridData[i + 2];
			a += gridData[i + 3];
			count++;
		}
	}

	// If no significant pixels were found, return fully transparent
	if (count === 0) {
		return { r: 0, g: 0, b: 0, a: 0 };
	}

	return enhanceColor(r / count, g / count, b / count, a / count, contrastFactor, saturationFactor);
}

/**
 * Draws the dot pattern for `img` onto `canvas` (at the image's native size)
 * and returns the circles that were drawn, for SVG export.
 */
export function renderDots(
	img: HTMLImageElement,
	canvas: HTMLCanvasElement,
	opts: DotOptions,
): Circle[] {
	const { gridSize, padSize, backgroundColor, transparent } = opts;
	const ctx = canvas.getContext("2d", { alpha: true });
	if (!ctx) throw new Error("Processing canvas not available");

	const dotRadius = (gridSize - padSize) / 2;
	const contrastFactor = 1;
	const saturationFactor = 1;

	canvas.width = img.width;
	canvas.height = img.height;
	ctx.clearRect(0, 0, img.width, img.height);

	if (!transparent) {
		ctx.fillStyle = backgroundColor;
		ctx.fillRect(0, 0, img.width, img.height);
	}

	// Read the source pixels via an off-screen canvas
	const tempCanvas = document.createElement("canvas");
	const tempCtx = tempCanvas.getContext("2d", { alpha: true, willReadFrequently: true })!;
	tempCanvas.width = img.width;
	tempCanvas.height = img.height;
	tempCtx.drawImage(img, 0, 0, img.width, img.height);
	const imageData = tempCtx.getImageData(0, 0, img.width, img.height);
	const { width, height } = imageData;

	const circles: Circle[] = [];

	for (let y = 0; y < height; y += gridSize) {
		for (let x = 0; x < width; x += gridSize) {
			const gridPixels: number[] = [];
			for (let gy = 0; gy < gridSize; gy++) {
				for (let gx = 0; gx < gridSize; gx++) {
					const pixelIndex = ((y + gy) * width + (x + gx)) * 4;
					if (pixelIndex < imageData.data.length) {
						gridPixels.push(
							imageData.data[pixelIndex],
							imageData.data[pixelIndex + 1],
							imageData.data[pixelIndex + 2],
							imageData.data[pixelIndex + 3],
						);
					}
				}
			}

			const { r, g, b, a } = averageColor(
				new Uint8ClampedArray(gridPixels),
				contrastFactor,
				saturationFactor,
			);

			// Skip drawing if alpha is too low (transparent area)
			if (a < 20) continue;

			const color = `rgba(${r}, ${g}, ${b}, ${a / 255})`;
			const cx = x + gridSize / 2;
			const cy = y + gridSize / 2;
			ctx.fillStyle = color;
			ctx.beginPath();
			ctx.arc(cx, cy, dotRadius, 0, Math.PI * 2);
			ctx.fill();

			circles.push({ x: cx, y: cy, r: dotRadius, color });
		}
	}

	return circles;
}

/** Builds an SVG document string from circle data. */
export function buildSvg(
	circles: Circle[],
	width: number,
	height: number,
	opts: Pick<DotOptions, "transparent" | "backgroundColor">,
): string {
	let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;
	if (!opts.transparent) {
		svg += `<rect width="${width}" height="${height}" fill="${opts.backgroundColor}" />`;
	}
	for (const c of circles) {
		svg += `<circle cx="${c.x}" cy="${c.y}" r="${c.r}" fill="${c.color}" />`;
	}
	return svg + "</svg>";
}

function canvasToBlob(
	canvas: HTMLCanvasElement,
	type: string,
	quality?: number,
): Promise<Blob | null> {
	return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/** Renders every export format. Resolves to object URLs + byte sizes. */
export async function exportAll(
	canvas: HTMLCanvasElement,
	circles: Circle[],
	opts: DotOptions,
): Promise<Partial<Record<ExportFormat, ProcessedResult>>> {
	const out: Partial<Record<ExportFormat, ProcessedResult>> = {};

	const svgBlob = new Blob([buildSvg(circles, canvas.width, canvas.height, opts)], {
		type: "image/svg+xml",
	});
	out.svg = { url: URL.createObjectURL(svgBlob), size: svgBlob.size };

	const raster = await Promise.all(
		(["png", "jpeg", "webp"] as const).map(async (format) => {
			const blob = await canvasToBlob(
				canvas,
				`image/${format}`,
				format === "png" ? undefined : opts.quality / 100,
			);
			return [format, blob] as const;
		}),
	);
	for (const [format, blob] of raster) {
		if (blob) out[format] = { url: URL.createObjectURL(blob), size: blob.size };
	}
	return out;
}

export function revokeAll(results: Partial<Record<ExportFormat, ProcessedResult>>) {
	Object.values(results).forEach((r) => r && URL.revokeObjectURL(r.url));
}

export function formatBytes(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function downloadName(format: ExportFormat): string {
	return `processed-image.${format === "jpeg" ? "jpg" : format}`;
}
