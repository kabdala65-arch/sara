import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { registerMedia, notifyPlaying, notifyStopped } from '../utils/mediaCoordinator'
import './VideoMessageSection.css'

// لإضافة الفيديوهات:
// حطي ملفي الفيديو (mp4) في مجلد public/video وسميهم بالظبط:
// our-video1.mp4 و our-video2.mp4
// مفيش أي تعديل تاني مطلوب — الموقع هيعرضهم تلقائي.
// وبمجرد ما أي فيديو يتشغل، صوت الموسيقى وأي صوت تاني في الصفحة
// هيوقف تلقائي عشان صوت الفيديو يبقى واضح لوحده.

const VIDEOS = [
  { id: 1, src: '/video/our-video1.mp4', tag: 'الفيديو الأول' },
  { id: 2, src: '/video/our-video2.mp4', tag: 'الفيديو التاني' },
]

function VideoPlayer({ id, src, tag }) {
  const [videoAvailable, setVideoAvailable] = useState(true)
  const videoRef = useRef(null)
  const mediaKey = `video-${id}`

  useEffect(() => {
    const unregister = registerMedia(mediaKey, {
      pause: () => videoRef.current?.pause(),
    })
    return unregister
  }, [mediaKey])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const onPlay = () => notifyPlaying(mediaKey)
    const onPause = () => notifyStopped(mediaKey)
    const onError = () => setVideoAvailable(false)
    video.addEventListener('play', onPlay)
    video.addEventListener('pause', onPause)
    video.addEventListener('ended', onPause)
    video.addEventListener('error', onError)
    return () => {
      video.removeEventListener('play', onPlay)
      video.removeEventListener('pause', onPause)
      video.removeEventListener('ended', onPause)
      video.removeEventListener('error', onError)
    }
  }, [mediaKey])

  return (
    <motion.div
      className="video-card"
      initial={{ opacity: 0, y: 40, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.7 }}
    >
      <span className="video-tag">{tag}</span>
      {videoAvailable ? (
        <video
          ref={videoRef}
          className="video-player"
          src={src}
          controls
          playsInline
          preload="metadata"
          onError={() => setVideoAvailable(false)}
        />
      ) : (
        <div className="video-placeholder">
          <span className="video-placeholder-icon">▶</span>
          <p>لسه معملتش أبلود للفيديو ده — حطيه في public/video باسم {src.split('/').pop()}</p>
        </div>
      )}
    </motion.div>
  )
}

export default function VideoMessageSection() {
  return (
    <section className="video-section" id="video">
      <motion.div
        className="section-header"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <span className="section-tag">رسالة فيديو</span>
        <h2 className="section-title">شوفيني بقلبي أقولهالك</h2>
        <p className="section-subtitle">حبيت تشوفي وشي وأنا بقولك كل ده ♥</p>
      </motion.div>

      <div className="video-list">
        {VIDEOS.map((v) => (
          <VideoPlayer key={v.id} {...v} />
        ))}
      </div>
    </section>
  )
}
