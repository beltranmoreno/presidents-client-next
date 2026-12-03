import Image from "next/image";
import ServerStatus from "./ServerStatus";

// Slim in-game bar: logo, connection dot, and the game code (tap to copy).
const NavBar = ({ copyButton, connectionStatus }) => (
  <header className="shrink-0 border-b border-border/60 bg-bg/80 backdrop-blur">
    <div className="mx-auto flex h-12 max-w-4xl items-center justify-between px-4">
      <Image src="./Presidents.svg" alt="Presidents" className="logo" width={104} height={26} />
      <div className="flex items-center gap-3">
        <ServerStatus connectionStatus={connectionStatus} />
        <button
          onClick={copyButton.onClick}
          aria-label="Copy game code"
          title="Copy game code"
          className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1 font-mono text-sm tracking-wider text-fg-muted transition hover:text-fg"
        >
          {copyButton.text}
          <span aria-hidden className="text-xs">{copyButton.copied ? "✓" : "⧉"}</span>
        </button>
      </div>
    </div>
  </header>
);

export default NavBar;
