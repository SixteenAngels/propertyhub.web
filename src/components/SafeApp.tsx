/**
 * SafeApp - Error-Resistant App Wrapper
 * 
 * This component provides a safe wrapper around the main app to prevent
 * React hooks errors and other runtime issues during development.
 * 
 * @author PropertyHub Team
 * @version 1.0.0
 */

import React from 'react';
import { ErrorBoundary } from './ErrorBoundary';
import { toast } from 'sonner';

// Main App Component
import App from '../App';

// Safe initialization check
const isValidEnvironment = (): boolean => {
  try {
    // Check basic React requirements
    if (typeof React === 'undefined') return false;
    if (typeof document === 'undefined') return false;
    if (typeof window === 'undefined') return false;
    
    // Check if we're in a proper browser context
    if (!window.location || !window.navigator) return false;
    
    return true;
  } catch {
    return false;
  }
};

/**
 * Safe App Component that catches initialization errors
 */
export function SafeApp(): JSX.Element {
  const [hasError, setHasError] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState('');
  const [isEnvironmentValid, setIsEnvironmentValid] = React.useState(false);

  // Check environment validity on mount
  React.useEffect(() => {
    try {
      const valid = isValidEnvironment();
      setIsEnvironmentValid(valid);
      
      if (!valid) {
        setHasError(true);
        setErrorMessage('Invalid runtime environment detected');
        return;
      }
      
      // Reset error state if environment is valid
      setHasError(false);
      setErrorMessage('');
    } catch (error) {
      console.error('Environment check failed:', error);
      setHasError(true);
      setErrorMessage(error instanceof Error ? error.message : 'Environment check failed');
    }
  }, []);

  // Handle component errors
  const handleError = React.useCallback((error: Error, errorInfo: any) => {
    console.error('🚨 SafeApp caught an error:', error);
    console.error('🚨 Error info:', errorInfo);
    
    setHasError(true);
    setErrorMessage(error.message || 'An unexpected error occurred');
    
    // Show user-friendly error message
    toast.error('Application Error', {
      description: 'The app encountered an error. Refreshing may help.',
      action: {
        label: 'Refresh',
        onClick: () => window.location.reload()
      }
    });
  }, []);

  // Error fallback UI
  if (hasError || !isEnvironmentValid) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
            <span className="text-2xl">⚠️</span>
          </div>
          
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold text-foreground">
              Something went wrong
            </h1>
            <p className="text-muted-foreground">
              The PropertyHub app encountered an error and needs to be refreshed.
            </p>
            {errorMessage && (
              <details className="mt-4 text-left">
                <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground">
                  Technical details
                </summary>
                <pre className="mt-2 p-3 bg-muted rounded-lg text-xs overflow-auto">
                  {errorMessage}
                </pre>
              </details>
            )}
          </div>
          
          <div className="space-y-3">
            <button
              onClick={() => window.location.reload()}
              className="w-full px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-medium transition-colors"
            >
              🔄 Refresh Application
            </button>
            
            <button
              onClick={() => {
                setHasError(false);
                setErrorMessage('');
                toast.info('Attempting to recover...');
              }}
              className="w-full px-4 py-3 border border-border bg-background text-foreground rounded-lg hover:bg-muted font-medium transition-colors"
            >
              🩹 Try to Recover
            </button>
          </div>
          
          <div className="text-xs text-muted-foreground">
            <p>If this problem persists, try:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Clearing your browser cache</li>
              <li>Disabling browser extensions</li>
              <li>Using an incognito/private window</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Render the main app within error boundaries
  return (
    <ErrorBoundary
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center space-y-4">
            <div className="text-4xl">🔧</div>
            <h2 className="text-xl font-semibold">Application Error</h2>
            <p className="text-muted-foreground max-w-sm">
              PropertyHub encountered an error. Please refresh the page to continue.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
            >
              Refresh
            </button>
          </div>
        </div>
      }
      onError={handleError}
    >
      <App />
    </ErrorBoundary>
  );
}

export default SafeApp;