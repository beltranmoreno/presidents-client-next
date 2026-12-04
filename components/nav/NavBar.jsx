import Image from "next/image";
import ServerStatus from "./ServerStatus";
import ThemeSwitcher from "@/components/ui/ThemeSwitcher";
import { Check, Copy, LogOut } from "lucide-react";

// Slim in-game bar: leave, logo, connection dot, and the game code (tap to copy).
const NavBar = ({ copyButton, connectionStatus, onLeave }) => (
  <header className="shrink-0 border-b border-border/60 bg-bg/80 backdrop-blur">
    <div className="mx-auto flex h-12 max-w-4xl items-center justify-between px-4">
      <div className="flex items-center gap-2">
        {onLeave && (
          <button
            type="button"
            onClick={onLeave}
            aria-label="Leave the game"
            title="Leave the game"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-surface text-fg-muted transition hover:text-fg"
          >
            <LogOut size={14} className="-scale-x-100" />
          </button>
        )}
        <Image src="./Presidents.svg" alt="Presidents" className="logo" width={104} height={26} />
      </div>
      <div className="flex items-center gap-3">
        <ServerStatus connectionStatus={connectionStatus} />
        <ThemeSwitcher compact />
        <button
          onClick={copyButton.onClick}
          aria-label="Copy game code"
          title="Copy game code"
          className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1 font-mono text-sm tracking-wider text-fg-muted transition hover:text-fg"
        >
          {copyButton.text}
          <span aria-hidden>{copyButton.copied ? <Check size={13} /> : <Copy size={13} />}</span>
        </button>
      </div>
    </div>
  </header>
);

export default NavBar;
