/* eslint-disable @next/next/no-img-element */
"use client";
import { forwardRef } from "react";
import { Download, DownloadCloud, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
	FORMATS,
	FORMAT_HINTS,
	FORMAT_LABELS,
	downloadName,
	formatBytes,
	type ExportFormat,
	type ProcessedResult,
} from "@/lib/dotify";

interface ResultPanelProps {
	results: Partial<Record<ExportFormat, ProcessedResult>>;
	format: ExportFormat;
	onFormatChange: (f: ExportFormat) => void;
	isProcessing: boolean;
	transparent: boolean;
	stale: boolean;
	hasSource: boolean;
	dimensions: { width: number; height: number } | null;
}

export const ResultPanel = forwardRef<HTMLDivElement, ResultPanelProps>(function ResultPanel(
	{ results, format, onFormatChange, isProcessing, transparent, stale, hasSource, dimensions },
	ref,
) {
	const available = FORMATS.filter((f) => results[f]);
	const hasResults = available.length > 0;
	const active = results[format];

	const downloadAll = () => {
		available.forEach((f, i) => {
			setTimeout(() => {
				const a = document.createElement("a");
				a.href = results[f]!.url;
				a.download = downloadName(f);
				document.body.appendChild(a);
				a.click();
				a.remove();
			}, i * 200);
		});
	};

	return (
		<div ref={ref} className="panel scroll-mt-20 overflow-hidden">
			<div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
				<div>
					<h2 className="eyebrow">Result</h2>
					{hasResults && dimensions && !isProcessing && (
						<p className="font-mono text-xs text-muted-foreground">
							{dimensions.width} × {dimensions.height}px
						</p>
					)}
				</div>
				{hasResults && !isProcessing && (
					<div className="flex flex-wrap items-center gap-2">
						<Button type="button" variant="outline" size="sm" onClick={downloadAll}>
							<DownloadCloud /> Download all
						</Button>
						{active && (
							<Button asChild size="sm">
								<a href={active.url} download={downloadName(format)}>
									<Download /> Download {FORMAT_LABELS[format]}
								</a>
							</Button>
						)}
					</div>
				)}
			</div>

			<div aria-live="polite" className="sr-only">
				{isProcessing
					? "Processing your image"
					: hasResults
						? "Image processed successfully"
						: ""}
			</div>

			{isProcessing ? (
				<div className="p-6" aria-busy="true">
					<div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-muted">
						<div className="absolute inset-0 animate-pulse bg-dot-grid opacity-70" />
						<p className="relative font-display text-2xl font-bold">Dotifying…</p>
					</div>
				</div>
			) : hasResults ? (
				<Tabs value={format} onValueChange={(v) => onFormatChange(v as ExportFormat)}>
					<div className="space-y-3 p-4">
						<TabsList aria-label="Export format" className="w-full justify-between sm:w-auto">
							{available.map((f) => (
								<TabsTrigger key={f} value={f} className="flex-1 sm:flex-none">
									{FORMAT_LABELS[f]}
								</TabsTrigger>
							))}
						</TabsList>
						{stale && (
							<p role="status" className="rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
								Settings changed since this was generated. Process again to update it.
							</p>
						)}
						{available.map((f) => (
							<TabsContent key={f} value={f} className="space-y-2">
								<div
									className={cn(
										"flex items-center justify-center overflow-auto rounded-lg border border-border p-2",
										transparent ? "checkerboard" : "bg-muted",
									)}
								>
									<img
										src={results[f]!.url}
										alt={`Dot-pattern result as ${FORMAT_LABELS[f]}`}
										className="h-auto max-h-[70svh] w-auto max-w-full"
									/>
								</div>
								<p className="font-mono text-xs text-muted-foreground">
									{FORMAT_LABELS[f]} · {FORMAT_HINTS[f]} · {formatBytes(results[f]!.size)}
								</p>
							</TabsContent>
						))}
					</div>
				</Tabs>
			) : (
				<div className="flex min-h-48 flex-col items-center justify-center gap-3 p-8 text-center">
					<Sparkles className="size-6 text-muted-foreground" />
					<p className="max-w-xs text-sm text-muted-foreground">
						{hasSource
							? "Adjust the settings, then press Process image to see your dots."
							: "Your dotted image will appear here once you add a picture."}
					</p>
				</div>
			)}
		</div>
	);
});
