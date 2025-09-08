/**
 * Network Error Handler Component
 * 
 * Provides graceful handling for network errors with fallback options
 */

import React from 'react';
import { toast } from 'sonner@2.0.3';
import { WifiOff, AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

interface NetworkErrorInfo {
  error: Error;
  context?: string;
  retryFunction?: () => void;
  fallbackData?: any;
}

interface NetworkErrorHandlerProps {
  children: React.ReactNode;
  fallbackComponent?: React.ReactNode;
}

export class NetworkErrorHandler extends React.Component<NetworkErrorHandlerProps, { hasNetworkError: boolean; errorInfo?: NetworkErrorInfo }> {
  constructor(props: NetworkErrorHandlerProps) {
    super(props);
    this.state = { hasNetworkError: false };
  }

  static getDerivedStateFromError(error: Error) {
    // Check if it's a network error
    if (error.message.includes('NetworkError') || 
        error.message.includes('fetch') || 
        error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
      return { hasNetworkError: true, errorInfo: { error } };
    }
    return null;
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log network errors differently
    if (this.isNetworkError(error)) {
      console.warn('🌐 Network error caught:', error.message);
      this.handleNetworkError(error);
    } else {
      console.error('❌ Non-network error:', error, errorInfo);
    }
  }

  private isNetworkError(error: Error): boolean {
    return error.message.includes('NetworkError') ||
           error.message.includes('fetch') ||
           error.message.includes('Failed to fetch') ||
           (error.name === 'TypeError' && error.message.includes('NetworkError'));
  }

  private handleNetworkError(error: Error) {
    // Show user-friendly network error message
    toast.info('🌐 Connection Issue', {
      description: 'Working in offline mode with demo data',
      duration: 3000,
    });
  }

  private handleRetry = () => {
    this.setState({ hasNetworkError: false, errorInfo: undefined });
    if (this.state.errorInfo?.retryFunction) {
      this.state.errorInfo.retryFunction();
    } else {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasNetworkError) {
      if (this.props.fallbackComponent) {
        return this.props.fallbackComponent;
      }

      return (
        <Card className="border-yellow-200 dark:border-yellow-800">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0">
                <WifiOff className="w-8 h-8 text-yellow-500" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-yellow-800 dark:text-yellow-200">
                  Connection Issue
                </h3>
                <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                  Unable to connect to the server. The app is now running in demo mode with sample data.
                </p>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={this.handleRetry}
                className="flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Retry
              </Button>
            </div>
          </CardContent>
        </Card>
      );
    }

    return this.props.children;
  }
}

/**
 * Hook for handling network errors in functional components
 */
export const useNetworkErrorHandler = () => {
  const [isOffline, setIsOffline] = React.useState(false);
  
  // Handle network errors gracefully
  const handleNetworkError = React.useCallback((error: Error, context?: string) => {
    console.warn(`🌐 Network error in ${context || 'component'}:`, error.message);
    
    // Check if it's actually a network error
    if (error.message.includes('NetworkError') || 
        error.message.includes('Failed to fetch') ||
        error.name === 'TypeError') {
      
      setIsOffline(true);
      
      // Show user-friendly message
      toast.info('Demo Mode Active', {
        description: 'Backend server unavailable - using offline data',
        duration: 3000,
      });
      
      return true; // Indicates error was handled
    }
    
    return false; // Not a network error
  }, []);

  // Retry function to attempt reconnection
  const retryConnection = React.useCallback(() => {
    setIsOffline(false);
    toast.info('Retrying connection...');
  }, []);

  // Check online status
  React.useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      toast.success('Connection restored');
    };
    
    const handleOffline = () => {
      setIsOffline(true);
      toast.warning('You are now offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return {
    isOffline,
    handleNetworkError,
    retryConnection,
  };
};

/**
 * Higher-order component for wrapping components with network error handling
 */
export const withNetworkErrorHandler = <P extends object>(
  WrappedComponent: React.ComponentType<P>
) => {
  return React.forwardRef<any, P>((props, ref) => {
    const { handleNetworkError, isOffline } = useNetworkErrorHandler();

    return (
      <NetworkErrorHandler>
        <WrappedComponent 
          {...props} 
          ref={ref}
          onNetworkError={handleNetworkError}
          isOffline={isOffline}
        />
      </NetworkErrorHandler>
    );
  });
};

/**
 * Utility function to wrap async functions with network error handling
 */
export const withNetworkErrorRetry = async <T>(
  asyncFunction: () => Promise<T>,
  fallbackData?: T,
  maxRetries: number = 2
): Promise<T> => {
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await asyncFunction();
    } catch (error) {
      lastError = error as Error;
      
      // Check if it's a network error
      if (error instanceof TypeError && 
          (error.message.includes('NetworkError') || error.message.includes('Failed to fetch'))) {
        
        if (attempt === maxRetries) {
          console.warn(`🌐 Network request failed after ${maxRetries + 1} attempts, using fallback data`);
          if (fallbackData !== undefined) {
            return fallbackData;
          }
        } else {
          // Wait before retrying
          await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
        }
      } else {
        // Not a network error, don't retry
        throw error;
      }
    }
  }
  
  // If we get here, all retries failed
  if (fallbackData !== undefined) {
    return fallbackData;
  }
  
  throw lastError || new Error('Network request failed');
};

export default NetworkErrorHandler;