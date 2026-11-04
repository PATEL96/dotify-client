"use client";
import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { ControlSlider } from "./ControlSlider";
import { DotSample } from "./DotSample";
import {
	GRID_MAX,
	GRID_MIN,
	GRID_STEP,
	PAD_MAX,
	PAD_MIN,
	QUALITY_MAX,
	QUALITY_MIN,
	type DotOptions,
} from "@/lib/dotify";

interface ControlsPanelProps {
	options: DotOptions;
	disabled?: boolean;
	onChange: (patch: Partial<DotOptions>) => void;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
	return (
		<section className="space-y-4 border-t border-border p-5 first:border-t-0">
			<h3 className="eyebrow">{title}</h3>
			{children}
		</section>
	);
}

const HEX = /^#[0-9a-f]{6}$/i;

const PRESETS = [
	{ name: "Black", value: "#000000" },
	{ name: "Charcoal", value: "#1c1c1e" },
	{ name: "White", value: "#ffffff" },
	{ name: "Paper", value: "#f4f1ea" },
	{ name: "Red", value: "#e0202a" },
];

function ColorField({
	value,
	disabled,
	onChange,
}: {
	value: string;
	disabled?: boolean;
	onChange: (v: string) => void;
}) {
	const [draft, setDraft] = useState<string | null>(null);
	const invalid = draft !== null && !HEX.test(draft);

	return (
		<div className="space-y-3">
			<div
				className={cn(
					"flex h-11 items-center gap-3 rounded-lg border bg-card pl-1.5 pr-3 shadow-xs transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30",
					invalid ? "border-destructive" : "border-input",
					disabled && "opacity-50",
				)}
			>
				{/* Custom swatch: the native picker sits invisibly on top so it stays accessible. */}
				<span
					className="relative size-8 shrink-0 overflow-hidden rounded-md border border-foreground/15 shadow-inner"
					style={{ backgroundColor: value }}
				>
					<input
						id="background-color"
						type="color"
						value={value}
						disabled={disabled}
						onChange={(e) => onChange(e.target.value)}
						aria-label="Background colour picker"
						className="absolute -inset-2 size-12 cursor-pointer opacity-0 disabled:cursor-not-allowed"
					/>
				</span>
				<input
					value={draft ?? value}
					disabled={disabled}
					onChange={(e) => {
						const v = e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`;
						setDraft(v);
						if (HEX.test(v)) onChange(v.toLowerCase());
					}}
					onBlur={() => setDraft(null)}
					maxLength={7}
					spellCheck={false}
					aria-label="Background colour hex value"
					aria-invalid={invalid}
					className="min-w-0 flex-1 bg-transparent font-mono text-sm uppercase tracking-wide outline-none disabled:cursor-not-allowed"
				/>
			</div>
			<div className="flex flex-wrap gap-2" role="group" aria-label="Colour presets">
				{PRESETS.map((p) => {
					const active = value.toLowerCase() === p.value;
					return (
						<button
							key={p.value}
							type="button"
							disabled={disabled}
							onClick={() => onChange(p.value)}
							title={p.name}
							aria-label={`${p.name} ${p.value}`}
							aria-pressed={active}
							style={{ backgroundColor: p.value }}
							className={cn(
								"size-7 rounded-full border border-foreground/20 transition-transform hover:scale-110 disabled:pointer-events-none disabled:opacity-50",
								active && "ring-2 ring-primary ring-offset-2 ring-offset-card",
							)}
						/>
					);
				})}
			</div>
		</div>
	);
}

export function ControlsPanel({ options, disabled, onChange }: ControlsPanelProps) {
	return (
		<div>
			<Section title="Dots">
				<ControlSlider
					id="grid-size"
					label="Grid size"
					value={options.gridSize}
					min={GRID_MIN}
					max={GRID_MAX}
					step={GRID_STEP}
					unit="px"
					disabled={disabled}
					onChange={(gridSize) => onChange({ gridSize })}
				/>
				<ControlSlider
					id="pad-size"
					label="Padding"
					value={options.padSize}
					min={PAD_MIN}
					max={PAD_MAX}
					step={1}
					unit="px"
					disabled={disabled}
					onChange={(padSize) => onChange({ padSize })}
				/>
				<div className="flex items-center gap-4">
					<DotSample
						gridSize={options.gridSize}
						padSize={options.padSize}
						backgroundColor={options.backgroundColor}
						transparent={options.transparent}
					/>
					<p className="text-sm text-muted-foreground">
						Live sample at the current grid and padding.
					</p>
				</div>
			</Section>

			<Section title="Background">
				<div className="flex items-center justify-between gap-3">
					<Label htmlFor="transparent-bg" className="text-sm font-medium">
						Transparent background
					</Label>
					<Switch
						id="transparent-bg"
						checked={options.transparent}
						disabled={disabled}
						onCheckedChange={(transparent) => onChange({ transparent })}
					/>
				</div>
				{!options.transparent && (
					<div className="space-y-2">
						<Label htmlFor="background-color" className="text-sm font-medium">
							Colour
						</Label>
						<ColorField
							value={options.backgroundColor}
							disabled={disabled}
							onChange={(backgroundColor) => onChange({ backgroundColor })}
						/>
					</div>
				)}
			</Section>

			<Section title="Export">
				<ControlSlider
					id="quality"
					label="JPEG / WebP quality"
					value={options.quality}
					min={QUALITY_MIN}
					max={QUALITY_MAX}
					step={5}
					unit="%"
					disabled={disabled}
					onChange={(quality) => onChange({ quality })}
				/>
			</Section>
		</div>
	);
}
