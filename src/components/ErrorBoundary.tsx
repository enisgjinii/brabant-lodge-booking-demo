import { Component, type ReactNode } from 'react'

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="wrap" style={{ padding: '96px var(--gutter)' }} role="alert">
        <p className="eyebrow">Something went wrong</p>
        <h1 style={{ fontSize: 40, margin: '12px 0 16px' }}>This part of the preview could not load.</h1>
        <p className="muted" style={{ marginBottom: 20 }}>Your saved demo data is untouched. Reload the page to try again.</p>
        <button type="button" className="btn" onClick={() => window.location.reload()}>Reload preview</button>
      </main>
    )
  }
}
