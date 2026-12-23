import { pageImage } from "../../lib/pageImages";

/** The red border both videos share, so the second page feels like the same video. */
export function VslFrame({ children, className = "" }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl border-[5px] border-[#ff0000] bg-[#ff0000] shadow-[0_20px_50px_rgba(15,40,80,0.3)] sm:border-[7px] ${className}`}>
      {children}
    </div>
  );
}

/**
 * The video on /get-found, paused on a blurred, slowly moving website. A click
 * opens the questions; the video itself plays on /get-found/book.
 */
export default function VslPreview({ onClick }) {
  return (
    <VslFrame>
      <button type="button" onClick={onClick} aria-label="Watch the video" className="group relative block aspect-video w-full overflow-hidden rounded-lg bg-white">
        <img src={pageImage("site-classic-full")} alt="" className="ek-preview-scroll absolute left-0 top-0 w-full blur-[2.5px]" />
        <span className="absolute inset-0 bg-slate-900/40 transition-colors group-hover:bg-slate-900/30" />
        <span className="absolute inset-0 flex flex-col items-center justify-center pt-7">
          <span className="flex h-14 w-20 items-center justify-center rounded-2xl border-[3px] border-white bg-[#ff0000] shadow-xl transition-transform group-hover:scale-110 sm:h-[4.5rem] sm:w-28">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" /></svg>
          </span>
          <span className="mt-2.5 text-base font-bold text-white [text-shadow:0_1px_6px_rgba(0,0,0,.75)] sm:text-lg">Tap to unmute</span>
        </span>
      </button>
    </VslFrame>
  );
}
