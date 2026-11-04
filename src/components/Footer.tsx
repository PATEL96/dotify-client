export default function Footer() {
    return (
        <footer className="border-t border-border">
            <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:px-6">
                <p>Your images are processed in your browser and never uploaded.</p>
                <p>
                    Made by{" "}
                    <a
                        href="https://github.com/PATEL96"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-foreground underline-offset-4 hover:underline"
                    >
                        @PATEL96
                    </a>
                </p>
            </div>
        </footer>
    );
}
