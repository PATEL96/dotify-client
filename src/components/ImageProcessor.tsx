"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, RotateCcw, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import posthog from "@/lib/posthog";
import {
	DEFAULT_OPTIONS,
	exportAll,
	renderDots,
	revokeAll,
	type DotOptions,
	type ExportFormat,
	type ProcessedResult,
} from "@/lib/dotify";
import { Dropzone, type SourceImage } from "./dotify/Dropzone";
import { ControlsPanel } from "./dotify/ControlsPanel";
import { ResultPanel } from "./dotify/ResultPanel";

type Results = Partial<Record<ExportFormat, ProcessedResult>>;

interface Loaded extends SourceImage {
	img: HTMLImageElement;
}

function loadImage(url: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.onerror = () => reject(new Error("Failed to load image"));
		img.src = url;
	});
}

const ImageProcessor = () => {
	const [source, setSource] = useState<Loaded | null>(null);
	const [options, setOptions] = useState<DotOptions>(DEFAULT_OPTIONS);
	const [results, setResults] = useState<Results>({});
	const [processedWith, setProcessedWith] = useState<DotOptions | null>(null);
	const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
	const [displayFormat, setDisplayFormat] = useState<ExportFormat>("png");
	const [isProcessing, setIsProcessing] = useState(false);
	const resultRef = useRef<HTMLDivElement>(null);

	// Keep the latest URLs reachable for cleanup without re-running effects.
	const live = useRef<{ source: Loaded | null; results: Results }>({ source: null, results: {} });
	useEffect(() => {
		live.current = { source, results };
	}, [source, results]);

	// Revoke all object URLs on unmount.
	useEffect(() => {
		return () => {
			revokeAll(live.current.results);
			if (live.current.source) URL.revokeObjectURL(live.current.source.url);
		};
	}, []);

	const patchOptions = useCallback(
		(patch: Partial<DotOptions>) => setOptions((o) => ({ ...o, ...patch })),
		[],
	);

	const clearResults = useCallback(() => {
		setResults((prev) => {
			revokeAll(prev);
			return {};
		});
		setProcessedWith(null);
		setDimensions(null);
	}, []);

	const handleFile = useCallback(
		async (file: File) => {
			const url = URL.createObjectURL(file);
			try {
				const img = await loadImage(url);
				setSource((prev) => {
					if (prev) URL.revokeObjectURL(prev.url);
					return { url, name: file.name || "pasted-image", width: img.width, height: img.height, img };
				});
				clearResults();
			} catch {
				URL.revokeObjectURL(url);
				toast.error("Couldn't read that image. Try a different file.");
			}
		},
		[clearResults],
	);

	const handleClear = () => {
		if (source) URL.revokeObjectURL(source.url);
		setSource(null);
		clearResults();
		setOptions(DEFAULT_OPTIONS);
		setIsProcessing(false);
		setDisplayFormat("png");
	};

	const processImage = async () => {
		if (!source) {
			toast.error("Please select an image file to continue...");
			return;
		}

		setIsProcessing(true);
		try {
			// Let the processing state paint before the heavy synchronous work.
			await new Promise((r) => setTimeout(r, 60));

			const canvas = document.createElement("canvas");
			const circles = renderDots(source.img, canvas, options);
			const next = await exportAll(canvas, circles, options);

			setResults((prev) => {
				revokeAll(prev);
				return next;
			});
			setProcessedWith(options);
			setDimensions({ width: canvas.width, height: canvas.height });
			setDisplayFormat((f) => (next[f] ? f : "png"));
			toast.success("Processed Successfully");
			posthog.capture("image_processed", { comment: "Yay...." });

			requestAnimationFrame(() => {
				resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
			});
		} catch (error) {
			console.error("Error processing image:", error);
			toast.error("Failed to process image");
		} finally {
			setIsProcessing(false);
		}
	};

	const hasResults = Object.keys(results).length > 0;
	const stale =
		hasResults && processedWith !== null && JSON.stringify(processedWith) !== JSON.stringify(options);

	const actions = (
		<>
			<Button
				type="button"
				size="lg"
				className="min-w-0 flex-1 px-4"
				onClick={processImage}
				disabled={isProcessing || !source}
			>
				{isProcessing ? <Loader2 className="animate-spin" /> : <Wand2 />}
				{isProcessing ? "Processing…" : "Process image"}
			</Button>
			<Button
				type="button"
				size="lg"
				variant="outline"
				className="px-4"
				onClick={handleClear}
				disabled={!source && !hasResults}
				aria-label="Clear image and reset settings"
			>
				<RotateCcw />
				<span className="hidden sm:inline">Clear</span>
			</Button>
		</>
	);

	return (
		<div className="grid gap-6 pb-24 lg:grid-cols-[minmax(0,1fr)_340px] lg:pb-0">
			<div className="lg:col-start-1 lg:row-start-1">
				<Dropzone source={source} disabled={isProcessing} onFile={handleFile} />
			</div>

			<aside
				aria-label="Settings"
				className="panel self-start lg:sticky lg:top-20 lg:col-start-2 lg:row-span-2 lg:row-start-1"
			>
				<h2 className="sr-only">Settings</h2>
				<ControlsPanel options={options} disabled={isProcessing} onChange={patchOptions} />
				<div className="hidden gap-2 border-t border-border p-5 lg:flex">{actions}</div>
			</aside>

			<div className="lg:col-start-1 lg:row-start-2">
				<ResultPanel
					ref={resultRef}
					results={results}
					format={displayFormat}
					onFormatChange={setDisplayFormat}
					isProcessing={isProcessing}
					transparent={processedWith?.transparent ?? options.transparent}
					stale={stale}
					hasSource={!!source}
					dimensions={dimensions}
				/>
			</div>

			{/* Mobile: pinned action bar */}
			<div className="fixed inset-x-0 bottom-0 z-20 flex gap-2 border-t border-border bg-background/90 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
				{actions}
			</div>
		</div>
	);
};

export default ImageProcessor;
