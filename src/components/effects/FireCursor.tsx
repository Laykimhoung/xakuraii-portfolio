import { useEffect } from "react";

type FireCursorTheme = "auto" | "light" | "dark";

type FireCursorOptions = {
  radius?: number;
  embers?: number;
  edgeSelector?: string;
  growSelector?: string;
  glassSelector?: string;
  glassStrength?: number;
  hideCursor?: boolean;
  theme?: FireCursorTheme;
  zIndex?: number;
  container?: string | HTMLElement | null;
  touch?: boolean;
  respectReducedMotion?: boolean;
};

type FireCursorInstance = {
  running: boolean;
  destroy: () => void;
  setTheme: (theme: FireCursorTheme) => void;
  setGlassStrength: (strength: number) => void;
  drive: (x: number, y: number) => void;
  release: () => void;
};

type FireCursorApi = {
  init: (options?: FireCursorOptions) => FireCursorInstance;
  defaults: FireCursorOptions;
  version: string;
};

declare global {
  interface Window {
    FireCursor?: FireCursorApi;
  }
}

let loaded: Promise<FireCursorApi> | undefined;

/** Loads the vendored WebGL cursor once, no matter how often the component remounts. */
function loadFireCursor() {
  if (window.FireCursor) return Promise.resolve(window.FireCursor);
  if (loaded) return loaded;
  loaded = new Promise<FireCursorApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `${import.meta.env.BASE_URL}fire-cursor.js`;
    script.async = true;
    script.dataset.fireCursor = "";
    script.onload = () =>
      window.FireCursor
        ? resolve(window.FireCursor)
        : reject(new Error("Fire Cursor did not register"));
    script.onerror = () => reject(new Error("Fire Cursor failed to load"));
    document.head.appendChild(script);
  });
  return loaded;
}

/**
 * A fire ring, embers and edge flames that follow the pointer. It is purely decorative:
 * it never intercepts clicks, and it is torn down whenever the page is put into still mode.
 */
export function FireCursor({ still }: { still: boolean }) {
  useEffect(() => {
    if (still) return;
    let cancelled = false;
    let instance: FireCursorInstance | undefined;

    loadFireCursor()
      .then((cursor) => {
        if (cancelled) return;
        instance = cursor.init({
          // The effect only makes sense for a real pointer; leave touch scrolling alone.
          touch: false,
          respectReducedMotion: true,
        });
      })
      .catch(() => {
        // A decorative enhancement must never break the page.
      });

    return () => {
      cancelled = true;
      instance?.destroy();
    };
  }, [still]);

  return null;
}
