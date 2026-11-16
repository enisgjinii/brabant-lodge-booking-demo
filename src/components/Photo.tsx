import { useState, type CSSProperties } from 'react'

interface Props { src: string; alt: string; className?: string; style?: CSSProperties; loading?: 'lazy' | 'eager' }

/** Image with a graceful fallback so a missing file never shows a broken-image icon. */
export function Photo({ src, alt, className, style, loading = 'lazy' }: Props) {
  const [failed, setFailed] = useState(false)
  if (failed) return <div className={className} style={{ ...style, background: 'var(--forest-deep)' }} role="img" aria-label={alt} />
  return <img src={`${import.meta.env.BASE_URL}images/${src}`} alt={alt} className={className} style={style} loading={loading} decoding="async" onError={() => setFailed(true)} />
}
