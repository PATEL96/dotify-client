"use client";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

interface ControlSliderProps {
	id: string;
	label: string;
	value: number;
	min: number;
	max: number;
	step: number;
	unit?: string;
	disabled?: boolean;
	onChange: (value: number) => void;
}

export function ControlSlider({
	id,
	label,
	value,
	min,
	max,
	step,
	unit = "",
	disabled,
	onChange,
}: ControlSliderProps) {
	const clamp = (v: number) => Math.min(max, Math.max(min, v));
	const valueText = `${value}${unit}`;

	return (
		<div className="space-y-2">
			<div className="flex items-baseline justify-between">
				<Label htmlFor={id} className="text-sm font-medium">
					{label}
				</Label>
				<output
					htmlFor={id}
					className="font-mono text-sm tabular-nums text-foreground"
				>
					{valueText}
				</output>
			</div>
			<div className="flex items-center gap-2">
				<Button
					type="button"
					variant="outline"
					size="icon"
					disabled={disabled || value <= min}
					onClick={() => onChange(clamp(value - step))}
					aria-label={`Decrease ${label}`}
				>
					<Minus />
				</Button>
				<Slider
					id={id}
					min={min}
					max={max}
					step={step}
					value={[value]}
					disabled={disabled}
					onValueChange={([v]) => onChange(v)}
					aria-label={label}
					aria-valuetext={valueText}
				/>
				<Button
					type="button"
					variant="outline"
					size="icon"
					disabled={disabled || value >= max}
					onClick={() => onChange(clamp(value + step))}
					aria-label={`Increase ${label}`}
				>
					<Plus />
				</Button>
			</div>
		</div>
	);
}
