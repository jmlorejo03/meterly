import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Card } from './ui'

type Props = { children: ReactNode }
type State = { failed: boolean }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Meterly encountered an application error.', error, info.componentStack)
  }

  render() {
    if (this.state.failed) {
      return <main className="app-shell">
        <Card className="space-y-3" role="alert">
          <h1 className="text-xl font-semibold">Something went wrong</h1>
          <p className="text-sm text-mute">Your saved estimates are still on this device. Reload the page to try again.</p>
          <button type="button" className="btn on" onClick={() => window.location.reload()}>Reload Meterly</button>
        </Card>
      </main>
    }
    return this.props.children
  }
}
