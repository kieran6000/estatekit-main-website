import { useRef, useState } from 'react'
import WistiaPlayer from './WistiaPlayer'
import YouTubePlayer from './YouTubePlayer'

/**
 * TestimonialVideo
 *
 * Props:
 *  - type: 'wistia' | 'youtube' | 'audio'  (default: 'wistia')
 *  - mediaId: Wistia media ID (required when type === 'wistia')
 *  - youtubeId: YouTube video ID (required when type === 'youtube')
 *  - audioSrc: path to audio file (required when type === 'audio')
 *  - poster: image shown for an audio testimonial, so it reads as a card like
 *            the videos rather than a bare, broken-looking audio bar
 *  - name: agent name + location string
 *  - result: result / achievement string
 */
export default function TestimonialVideo({ type = 'wistia', mediaId, youtubeId, audioSrc, poster, name, result }) {
  return (
    <div className="mb-10 md:mb-12">
      <div className="video-wrap">
        {type === 'wistia' && mediaId && (
          <WistiaPlayer mediaId={mediaId} />
        )}

        {type === 'youtube' && youtubeId && (
          <YouTubePlayer videoId={youtubeId} title={name} />
        )}

        {type === 'audio' && audioSrc && (
          <AudioCard src={audioSrc} poster={poster} title={name} />
        )}
      </div>

      <div className="mt-3 text-center">
        <p className="font-semibold text-slate-900 text-base md:text-lg">{name}</p>
        <p className="text-brand text-base md:text-lg font-bold">{result}</p>
      </div>
    </div>
  )
}

/**
 * An audio testimonial dressed as a video card: the agent's photo fills a 16:9
 * frame with a play button over it, and tapping it plays the clip in place.
 */
function AudioCard({ src, poster, title }) {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)

  const toggle = () => {
    const a = audioRef.current
    if (!a) return
    if (a.paused) {
      a.play()
      setPlaying(true)
    } else {
      a.pause()
      setPlaying(false)
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={playing ? `Pause testimonial from ${title}` : `Play testimonial from ${title}`}
      className="group relative block aspect-video w-full overflow-hidden rounded-lg bg-slate-900"
    >
      {poster && (
        <img
          src={poster}
          alt={title}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <span className="absolute inset-0 flex items-center justify-center bg-black/30 transition-colors group-hover:bg-black/40">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 shadow-lg transition-transform group-hover:scale-105 md:h-20 md:w-20">
          {playing ? (
            <svg viewBox="0 0 24 24" fill="#1f2a37" className="h-7 w-7 md:h-8 md:w-8" aria-hidden="true">
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="#1f2a37" className="ml-1 h-7 w-7 md:h-8 md:w-8" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </span>
      </span>
      <audio
        ref={audioRef}
        src={src}
        preload="none"
        onEnded={() => setPlaying(false)}
      />
    </button>
  )
}
