import { Component, type ReactNode } from 'react';
import { ShieldAlert } from 'lucide-react';
import { getUserErrorMessage } from '@/lib/utils';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: getUserErrorMessage(error, 'An unexpected application error occurred.'),
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--cv-bg)] p-6">
          <div className="cv-glass-card max-w-md space-y-4 p-6">
            <div className="flex items-center gap-3 text-rose-400">
              <ShieldAlert className="h-6 w-6 shrink-0" aria-hidden="true" />
              <h2 className="text-base font-bold text-[var(--cv-text-primary)]">
                Vault Runtime Error
              </h2>
            </div>
            <p className="text-sm text-[var(--cv-text-secondary)]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="cv-gradient-btn rounded-lg px-4 py-2 text-sm font-semibold"
            >
              Recover Session
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
