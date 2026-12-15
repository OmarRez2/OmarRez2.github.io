"use client";

import { useSyncExternalStore } from "react";
import { Moon, SlidersHorizontal, Sun } from "lucide-react";

/*
 * Theme and highlight colour live on <html> (class "dark", data-accent) and in
 * localStorage. src/lib/appearance-script.ts applies them before the first paint;
 * these controls only change them afterwards.
 */
const accents = [
  { id: "marigold", label: "Marigold", color: "#f5b82e" },
  { id: "jade", label: "Jade", color: "#3ecf9b" },
  { id: "coral", label: "Coral", color: "#ff8a73" },
  { id: "azure", label: "Azure", color: "#6db4ff" },
];

const changed = "appearance-change";
function subscribe(callback: () => void) {
  const media = matchMedia("(prefers-color-scheme: dark)");
  const followSystem = () => {
    if (stored("theme") === "system") apply("system");
    callback();
  };
  window.addEventListener(changed, callback);
  media.addEventListener("change", followSystem);
  return () => {
    window.removeEventListener(changed, callback);
    media.removeEventListener("change", followSystem);
  };
}
function stored(key: "theme"): string {
  try { return localStorage.getItem(key) ?? "system"; } catch { return "system"; }
}
function save(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* Applies to this visit only. */ }
}
function apply(theme: string) {
  const dark = theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}
function setTheme(theme: string) {
  save("theme", theme);
  apply(theme);
  window.dispatchEvent(new Event(changed));
}
function setAccent(id: string) {
  save("omar-portfolio-accent", id);
  if (id === "marigold") delete document.documentElement.dataset.accent;
  else document.documentElement.dataset.accent = id;
  window.dispatchEvent(new Event(changed));
}

const isDark = () => document.documentElement.classList.contains("dark");
const currentAccent = () => document.documentElement.dataset.accent ?? "marigold";

export function AppearanceMenu() {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  const theme = useSyncExternalStore(subscribe, () => stored("theme"), () => "system");
  const accent = useSyncExternalStore(subscribe, currentAccent, () => "marigold");

  return (
    <div className="js-only flex items-center">
      <button type="button" onClick={() => setTheme(dark ? "light" : "dark")} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} className="grid size-11 place-items-center rounded-md hover:bg-studio-raised">
        {dark ? <Sun className="size-5" aria-hidden /> : <Moon className="size-5" aria-hidden />}
      </button>
      <button type="button" popoverTarget="appearance" aria-label="Customize appearance" className="grid size-11 place-items-center rounded-md hover:bg-studio-raised">
        <SlidersHorizontal className="size-5" aria-hidden />
      </button>
      <div id="appearance" popover="auto" role="dialog" aria-label="Appearance" className="fixed inset-auto top-[4.5rem] right-4 m-0 w-72 rounded-lg border border-line bg-surface p-5 text-ink shadow-xl">
        <fieldset>
          <legend className="font-semibold">Theme</legend>
          <div className="mt-2 flex gap-2">
            {["system", "light", "dark"].map((value) => (
              <button key={value} type="button" aria-pressed={theme === value} onClick={() => setTheme(value)} className="chip-button flex-1 px-2 capitalize">{value}</button>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-5">
          <legend className="font-semibold">Highlight colour</legend>
          <p className="text-[0.95rem] leading-snug text-muted">Marks the finding in every chart.</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {accents.map((item) => (
              <button key={item.id} type="button" aria-pressed={accent === item.id} onClick={() => setAccent(item.id)} className="chip-button flex items-center gap-2 px-3">
                <span aria-hidden className="swatch size-4 rounded-full ring-1 ring-black/25" style={{ background: item.color }} />{item.label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
    </div>
  );
}
