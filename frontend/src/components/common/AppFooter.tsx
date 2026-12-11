import React from "react";
import { Gauge, Heart } from "lucide-react";
import { FullscreenToggle } from "./FullscreenToggle";

interface AppFooterProps {
  variant?: "landing" | "authenticated";
}

export const AppFooter: React.FC<AppFooterProps> = ({
  variant = "authenticated",
}) => {
  if (variant === "landing") {
    return (
      <footer className="border-t border-olive-200 dark:border-slate-900 bg-olive-100/60 dark:bg-slate-950 py-6 text-xs text-olive-600 dark:text-slate-400">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:px-6 lg:px-8 md:flex-row md:items-end">
        <div className="flex flex-col items-start gap-3">
          <div className="flex items-center gap-2 text-olive-800 dark:text-slate-300">
            <Gauge className="h-4 w-4 text-olive-600 dark:text-emerald-400" />
            <span className="font-semibold text-olive-900 dark:text-white">LifeGauge</span> &bull; Personal Analytics Cockpit
          </div>
          <p className="text-xs text-olive-600 dark:text-slate-400">
            Deterministic calculations &bull; Personal tracking indicator
          </p>
          {/* <FullscreenToggle showLabel /> */}
        </div>

        <div className="text-xs text-olive-600 dark:text-slate-500 md:text-right">
          <p>&copy; 2026 LifeGauge</p>
          <p className="mt-1 inline-flex items-center gap-1 text-sm">
            Built with <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" aria-label="love" /> by{" "}
            <span className="font-semibold">Dhruv Singh Dalal</span>
          </p>
        </div>
      </div>
    </footer>
    );
  }

  return (
    <footer className="mt-16 border-t border-olive-200 dark:border-slate-900 bg-olive-100/60 dark:bg-slate-950 py-5 text-xs text-olive-600 dark:text-slate-400">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div className="flex items-center">
          <FullscreenToggle showLabel />
        </div>

        <div className="text-xs text-olive-600 dark:text-slate-500 md:text-right">
          <p>&copy; 2026 LifeGauge</p>
          <p className="mt-1 inline-flex items-center gap-1 text-sm">
            Built with <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" aria-label="love" /> by{" "}
            <span className="font-semibold">Dhruv Singh Dalal</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

// This "mt-16" margin-top is to ensure that the footer doesn't overlap with the content above it, especially when the content is short. It provides a consistent spacing between the main content and the footer, enhancing the overall layout and readability of the page.
// This "py-5" padding-y is to provide vertical padding inside the footer, ensuring that the content within the footer has enough space and doesn't feel cramped. It enhances the visual appeal and readability of the footer content.