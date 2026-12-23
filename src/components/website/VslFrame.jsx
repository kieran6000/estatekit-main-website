import { FiVolumeX } from "react-icons/fi";
import { pageImage } from "../../lib/pageImages";

/** The blue border both videos share, so the second page feels like the same video. */
export function VslFrame({ children, className = "" }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl border-[5px] border-brand bg-brand shadow-[0_0_0_7px_rgba(0,134,255,0.18),0_24px_60px_rgba(15,60,120,0.3)] sm:border-[7px] ${className}`}>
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
        <span className="absolute inset-0 bg-slate-900/35 transition-colors group-hover:bg-slate-900/25" />
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <span className="absolute inset-0 animate-ping rounded-2xl bg-[#ff0000]/50 [animation-duration:2s] motion-reduce:hidden" />
          <span className="relative flex h-14 w-20 items-center justify-center rounded-2xl border-[3px] border-white bg-[#ff0000] shadow-xl transition-transform group-hover:scale-110 sm:h-[4.5rem] sm:w-28">
            <svg width="34" height="34" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" /></svg>
          </span>
        </span>
        <span className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-black/80 px-4 py-2 text-sm font-bold text-white sm:bottom-5 sm:px-5 sm:py-2.5 sm:text-base">
          <FiVolumeX size={18} aria-hidden="true" /> Tap to unmute
        </span>
      </button>
    </VslFrame>
  );
}
