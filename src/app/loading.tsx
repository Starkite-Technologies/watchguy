import { Header } from "@/components/site-chrome";

/**
 * Shown the instant a link is tapped, while the next page is prepared on the
 * server. Links on screen also pre-load this, so navigation starts at once.
 */
export default function Loading() {
  return (
    <>
      <Header />
      <main className="page-loading" aria-busy="true" aria-live="polite">
        <div className="page-loading-inner">
          <span className="page-loading-line" />
          <span className="page-loading-line short" />
          <div className="page-loading-grid">
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>
      </main>
    </>
  );
}
