import { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      const { error } = this.state;
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="card max-w-2xl w-full text-left">
            <div className="flex items-center space-x-4 mb-4">
              <div className="text-red-500 text-6xl">⚠️</div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Something went wrong</h2>
                <p className="text-gray-600">We're sorry, but something unexpected happened.</p>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded mb-4">
              <div className="font-medium text-sm text-gray-700 mb-2">Error</div>
              <div className="text-sm text-red-600 break-words">{error?.message?.toString() || String(error)}</div>
              {error?.stack && (
                <details className="mt-3 text-xs text-gray-600">
                  <summary className="cursor-pointer">Show stack trace</summary>
                  <pre className="whitespace-pre-wrap mt-2">{error.stack}</pre>
                </details>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div className="space-x-3">
                <button onClick={() => window.location.reload()} className="btn-primary">Reload Page</button>
                <button onClick={() => window.location.href = '/'} className="btn-secondary">Go Home</button>
              </div>
              <div>
                <a href="mailto:support@repairmate.example?subject=App%20Error&body=" className="text-sm text-gray-600">Report this issue</a>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;