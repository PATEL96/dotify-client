/* eslint-disable @next/next/no-img-element */
"use client";
import { useEffect, useRef, useState } from "react";
import { ImagePlus, RefreshCw, TriangleAlert, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const MAX_FILE_BYTES = 25 * 1024 * 1024;
export const LARGE_IMAGE_PX = 4000;

export interface SourceImage {
	url: string;
	name: string;
	width: number;
	height: number;
}

interface DropzoneProps {
	source: SourceImage | null;
	disabled?: boolean;
	onFile: (file: File) => void;
}

export function Dropzone({ source, disabled, onFile }: DropzoneProps) {
	const inputRef = useRef<HTMLInputElement>(null);
	const [isDragging, setIsDragging] = useState(false);

	const accept = (file: File | null | undefined) => {
		if (!file || disabled) return;
		if (!file.type.startsWith("image/")) {
			toast.error("That file isn't an image. Try a PNG, JPEG, WebP or GIF.");
			return;
		}
		if (file.size > MAX_FILE_BYTES) {
			toast.error("That image is over 25 MB. Please choose a smaller one.");
			return;
		}
		onFile(file);
	};

	// Paste an image from the clipboard anywhere on the page.
	const acceptRef = useRef(accept);
	useEffect(() => {
		acceptRef.current = accept;
	});
	useEffect(() => {
		const onPaste = (e: ClipboardEvent) => {
			const item = Array.from(e.clipboardData?.items ?? []).find(
				(i) => i.kind === "file" && i.type.startsWith("image/"),
			);
			const file = item?.getAsFile();
			if (file) {
				e.preventDefault();
				acceptRef.current(file);
			}
		};
		document.addEventListener("paste", onPaste);
		return () => document.removeEventListener("paste", onPaste);
	}, []);

	const openPicker = () => inputRef.current?.click();

	const dropHandlers = {
		onDragOver: (e: React.DragEvent) => {
			e.preventDefault();
			if (!disabled) setIsDragging(true);
		},
		onDragLeave: () => setIsDragging(false),
		onDrop: (e: React.DragEvent) => {
			e.preventDefault();
			setIsDragging(false);
			accept(e.dataTransfer.files?.[0]);
		},
	};

	const input = (
		<input
			ref={inputRef}
			id="picture"
			type="file"
			accept="image/*"
			className="hidden"
			tabIndex={-1}
			onChange={(e) => {
				accept(e.target.files?.[0]);
				e.target.value = "";
			}}
		/>
	);

	if (!source) {
		return (
			<div
				role="button"
				tabIndex={disabled ? -1 : 0}
				aria-disabled={disabled}
				aria-label="Upload an image: click, press Enter, drop a file, or paste"
				onClick={openPicker}
				onKeyDown={(e) => {
					if (e.key === "Enter" || e.key === " ") {
						e.preventDefault();
						openPicker();
					}
				}}
				{...dropHandlers}
				className={cn(
					"group flex min-h-72 cursor-pointer flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed bg-card/60 p-8 text-center transition-colors hover:border-primary/60 hover:bg-card",
					isDragging ? "border-primary bg-primary/5" : "border-input",
				)}
			>
				{input}
				<div className="flex size-14 items-center justify-center rounded-full border border-border bg-background text-primary transition-transform group-hover:scale-105">
					<ImagePlus className="size-6" />
				</div>
				<div className="space-y-1">
					<h2 className="font-display text-2xl font-bold">
						{isDragging ? "Drop it here" : "Drop an image to begin"}
					</h2>
					<p className="text-sm text-muted-foreground">
						or click to browse, or paste from your clipboard
					</p>
				</div>
				<Button type="button" tabIndex={-1} className="pointer-events-none">
					<Upload /> Choose image
				</Button>
				<p className="eyebrow">PNG · JPEG · WebP · GIF · up to 25 MB</p>
			</div>
		);
	}

	const isLarge = Math.max(source.width, source.height) > LARGE_IMAGE_PX;

	return (
		<div
			{...dropHandlers}
			className={cn(
				"panel overflow-hidden transition-colors",
				isDragging && "border-primary ring-2 ring-primary/30",
			)}
		>
			{input}
			<div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
				<div className="min-w-0">
					<h2 className="eyebrow">Original</h2>
					<p className="truncate text-sm font-medium" title={source.name}>
						{source.name}
					</p>
					<p className="font-mono text-xs text-muted-foreground">
						{source.width} × {source.height}px
					</p>
				</div>
				<Button
					type="button"
					variant="outline"
					size="sm"
					onClick={openPicker}
					disabled={disabled}
				>
					<RefreshCw /> Replace
				</Button>
			</div>
			<div className="checkerboard flex max-h-[420px] items-center justify-center p-4">
				<img
					src={source.url}
					alt={`Original upload: ${source.name}`}
					className="max-h-[388px] w-auto max-w-full rounded-sm object-contain"
				/>
			</div>
			{isLarge && (
				<p
					role="status"
					className="flex items-start gap-2 border-t border-border bg-destructive/10 px-4 py-3 text-sm text-foreground"
				>
					<TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" />
					<span>
						This is a large image. Processing may take a few seconds and the SVG
						export can be very big. Increasing the grid size will speed it up.
					</span>
				</p>
			)}
		</div>
	);
}
