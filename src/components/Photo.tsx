import { useState, type CSSProperties } from 'react'

interface Props { src: string; alt: string; className?: string; style?: CSSProperties; loading?: 'lazy' | 'eager'; fx?: 'parallax' | 'zoom' }

/** Image with a graceful fallback so a missing file never shows a broken-image icon. `fx` hooks it into the scroll effects. */
export function Photo({ src, alt, className, style, loading = 'lazy', fx }: Props) {
  const [failed, setFailed] = useState(false)
  const cls = [className, fx ? 'fx' : ''].filter(Boolean).join(' ') || undefined
  if (failed) return <div className={cls} style={{ ...style, background: '#111' }} role="img" aria-label={alt} />
  const data = fx === 'parallax' ? { 'data-parallax': '' } : fx === 'zoom' ? { 'data-zoom': '' } : {}
  return <img src={`${import.meta.env.BASE_URL}images/${src}`} alt={alt} className={cls} style={style} loading={loading} decoding="async" onError={() => setFailed(true)} {...data} />
}
