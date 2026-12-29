import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    let displayMessage = 'Something went wrong while communicating with CampusPulse.';
    if (error.message.includes('Quota exceeded')) {
      displayMessage =
        'Daily database quota has been reached. Please try again after midnight Pacific.';
    } else if (error.message.includes('insufficient permissions')) {
      displayMessage = 'You do not have permission to perform that action.';
    }
    return { hasError: true, message: displayMessage };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('CampusPulse ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-light-background text-light-on-background flex items-center justify-center p-6">
          <div className="max-w-md w-full p-8 rounded-xl bg-light-surface border border-light-outline-variant flex flex-col gap-4 text-center">
            <h1 className="font-headline text-headline-md text-light-on-surface">
              Unable to Load View
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-2 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg cursor-pointer"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
