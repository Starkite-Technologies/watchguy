"use client";

import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { useT } from "./locale";

/** Saved watches live in a small first-party cookie so the Saved page can be
 * rendered on the server. Slugs only, newest last. */
const NAME = "lt_saved";
export function readSaved(): string[] {
  if (typeof document === "undefined") return [];
  const raw = document.cookie.split("; ").find((c) => c.startsWith(NAME + "="));
  return raw ? decodeURIComponent(raw.slice(NAME.length + 1)).split(",").filter(Boolean) : [];
}
function writeSaved(slugs: string[]) {
  document.cookie = `${NAME}=${encodeURIComponent(slugs.slice(-60).join(","))}; path=/; max-age=31536000; samesite=lax`;
  window.dispatchEvent(new Event("lt-saved"));
}

export function useSavedCount() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const sync = () => setN(readSaved().length);
    sync();
    window.addEventListener("lt-saved", sync);
    return () => window.removeEventListener("lt-saved", sync);
  }, []);
  return n;
}

export function SaveWatch({ slug, name }: { slug: string; name: string }) {
  const t = useT();
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    const sync = () => setSaved(readSaved().includes(slug));
    sync();
    window.addEventListener("lt-saved", sync);
    return () => window.removeEventListener("lt-saved", sync);
  }, [slug]);
  return (
    <button
      type="button"
      className={"lt-save" + (saved ? " is-saved" : "")}
      aria-pressed={saved}
      aria-label={saved ? t("Remove {name} from saved", { name }) : t("Save {name}", { name })}
      onClick={(e) => {
        e.preventDefault();
        const list = readSaved().filter((s) => s !== slug);
        writeSaved(saved ? list : [...list, slug]);
      }}
    >
      <Heart size={18} aria-hidden="true" fill={saved ? "currentColor" : "none"} />
    </button>
  );
}

/** Heart in the header: opens the Saved page, with a count once there is one. */
export function SavedLink() {
  const t = useT();
  const n = useSavedCount();
  return (
    <a href="/saved" className="header-saved" aria-label={t("Saved watches") + (n ? ` (${n})` : "")}>
      <Heart size={18} aria-hidden="true" />
      {n > 0 && <b>{n}</b>}
    </a>
  );
}
