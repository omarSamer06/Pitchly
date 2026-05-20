import { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught:', error, info);
    }
  }

  handleRefresh = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="flex min-h-screen items-center justify-center p-4"
          style={{ background: 'var(--bg-base)' }}
        >
          <div
            className="max-w-md rounded-2xl p-8 text-center"
            style={{
              background: 'var(--bg-surface)',
              border: '0.5px solid var(--border)',
              boxShadow: 'var(--card-shadow)',
            }}
          >
            <h1 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              Something went wrong
            </h1>
            <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
              An unexpected error occurred. Refresh the page to try again.
            </p>
            <button
              type="button"
              onClick={this.handleRefresh}
              className="mt-6 rounded-lg px-4 py-2 text-sm font-medium text-white"
              style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))' }}
            >
              Refresh page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
