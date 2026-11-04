const MOTIF_COLS = 14;
const MOTIF_ROWS = 5;

/** Decorative dot motif: a soft wave of dots fading from the primary colour. */
function DotMotif() {
    const cells = [];
    for (let r = 0; r < MOTIF_ROWS; r++) {
        for (let c = 0; c < MOTIF_COLS; c++) {
            const wave = (Math.sin(c * 0.7) + Math.cos(r * 1.3 + c * 0.3) + 2) / 4;
            const size = 3 + wave * 7;
            cells.push(
                <span
                    key={`${r}-${c}`}
                    className="flex size-3.5 items-center justify-center sm:size-4"
                >
                    <span
                        className="rounded-full bg-primary"
                        style={{
                            width: size,
                            height: size,
                            opacity: 0.25 + wave * 0.75,
                        }}
                    />
                </span>,
            );
        }
    }
    return (
        <div
            aria-hidden="true"
            className="grid w-fit"
            style={{ gridTemplateColumns: `repeat(${MOTIF_COLS}, minmax(0, 1fr))` }}
        >
            {cells}
        </div>
    );
}

export default function Hero() {
    return (
        <section className="flex flex-col items-start justify-between gap-8 py-10 sm:py-14 md:flex-row md:items-center">
            <div className="max-w-xl">
                <p className="eyebrow mb-3">Dot-matrix image generator</p>
                <h1 className="font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
                    Turn any image into dots.
                </h1>
                <p className="mt-4 text-base text-muted-foreground sm:text-lg">
                    Drop in a picture, tune the grid, and export Nothing-style dot art
                    as PNG, JPEG, WebP or SVG. Everything runs in your browser.
                </p>
            </div>
            <DotMotif />
        </section>
    );
}
