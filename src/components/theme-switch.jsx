"use client";

import { PiSun, PiMoon } from "react-icons/pi";
import { useTheme } from "./theme-provider";

export default function ThemeSwitch() {
    const { theme, selectTheme } = useTheme();
    const nextTheme = theme === "dark" ? "light" : "dark";
    const Icon = nextTheme === "dark" ? PiMoon : PiSun;

    return (
        <button
            type="button"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--app-radius)] border border-line bg-canvas text-muted transition-colors hover:border-[var(--app-focus)] hover:bg-raised hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--app-focus)] focus-visible:outline-offset-2 motion-reduce:transition-none"
            aria-label={`Switch to ${nextTheme} theme`}
            title={`Switch to ${nextTheme} theme`}
            onClick={() => selectTheme(nextTheme)}
        >
            <Icon size={16} aria-hidden="true" />
            {/* <span>{nextTheme === "dark" ? "Dark mode" : "Light mode"}</span>*/}
        </button>
    );
}
