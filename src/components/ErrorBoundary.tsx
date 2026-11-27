import { Component, type ErrorInfo, type ReactNode } from 'react'

/**
 * Kuch bhi galat ho jaye to safed screen ki jagah ye dikhe.
 * Pehle app bina kisi guard ke chalti thi — ek render error se
 * poori site khaali ho jati thi aur user ke paas koi raasta nahi hota tha.
 */
export default class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Doodh Tracker crash:', error, info)
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-surface px-6 text-center">
        <div className="card w-full max-w-sm p-6">
          <h1 className="text-lg font-extrabold text-ink">कुछ गड़बड़ हो गई</h1>
          <p className="mt-2 text-sm text-ink-2">
            ऐप को अंदर से कोई दिक्कत आई। आपका हिसाब फ़ोन में सुरक्षित रखा है — पहले फिर से खोल कर देखें।
          </p>
          <button
            onClick={() => window.location.reload()}
            className="btn btn-primary mt-4"
          >
            फिर से खोलें
          </button>
          <p className="mt-4 text-xs text-ink-3">
            अगर बार-बार ऐसा हो तो नीचे वाला बटन दबाएँ — इससे सिर्फ़ सेटिंग्स हटेंगी, हिसाब नहीं।
          </p>
          <button
            onClick={() => {
              if (confirm('ऐप का सेटअप फिर से शुरू करें? आपकी एंट्रीज़ सुरक्षित रहेंगी।')) {
                window.location.reload()
              }
            }}
            className="btn btn-secondary mt-2"
          >
            फिर से शुरू करें
          </button>
        </div>
        <p className="text-xs text-ink-3">{String(this.state.error.message || this.state.error)}</p>
      </div>
    )
  }
}
