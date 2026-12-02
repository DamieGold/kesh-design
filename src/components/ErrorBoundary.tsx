import React from 'react';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let friendly = 'Something unexpected occurred while loading Kesh Design.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string };
      if (parsed?.error) {
        if (parsed.error.toLowerCase().includes('permission')) {
          friendly =
            'Permission check failed. If you are signing into /backend, please verify your owner email address and try again.';
        } else {
          friendly = parsed.error;
        }
      }
    } catch {
      if (error.message) {
        friendly = error.message;
      }
    }
    return { hasError: true, message: friendly };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#111111] flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white border border-[#111111]/12 p-8 sm:p-10 space-y-6">
          <div className="flex items-start gap-3.5">
            <AlertTriangle className="w-6 h-6 text-[#C8A44D] shrink-0 mt-0.5" />
            <div className="space-y-2">
              <p className="font-button text-xs font-semibold uppercase tracking-[0.14em] text-[#C8A44D]">
                Kesh Design
              </p>
              <h1 className="font-display text-2xl sm:text-3xl text-[#111111]">
                We Ran Into an Issue
              </h1>
              <p className="text-sm text-[#111111]/75 leading-relaxed">
                {this.state.message}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#111111]/10">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#111111] hover:bg-[#C8A44D] text-white font-button text-xs font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reload Page</span>
            </button>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.history.replaceState(null, '', '/');
                window.location.hash = '#/';
                window.location.reload();
              }}
              className="inline-flex items-center gap-2 px-5 py-3 border border-[#111111]/20 hover:border-[#C8A44D] text-[#111111] font-button text-xs font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Return to Storefront</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
