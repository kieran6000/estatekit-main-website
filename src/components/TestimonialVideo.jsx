import { useRef, useState } from 'react'
import { FaPlay, FaPause } from 'react-icons/fa'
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
 * An audio testimonial dressed exactly like the YouTube card: the agent's
 * poster fills a 16:9 frame with the same play button over it, so the wall of
 * testimonials reads as one consistent set. Tapping it plays the clip in place.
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
      className="group relative block aspect-video w-full overflow-hidden rounded-xl bg-black"
    >
      {poster && (
        <img
          className="w-full h-full object-cover"
          src={poster}
          alt={title}
          loading="lazy"
        />
      )}
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex h-14 w-20 items-center justify-center rounded-lg bg-black/50 backdrop-blur-[1px] shadow-lg transition-colors group-hover:bg-black/70">
          {playing ? (
            <FaPause className="text-white text-2xl drop-shadow" />
          ) : (
            <FaPlay className="text-white text-2xl drop-shadow" />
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
