import React from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/globals.css';

// Import App directly
import App from '../App';

// Get root container
const container = document.getElementById('root');

if (!container) {
  document.body.innerHTML = `
    <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; font-family: system-ui;">
      <div style="text-align: center; padding: 20px;">
        <h1 style="color: #ef4444; margin-bottom: 16px;">Error</h1>
        <p style="color: #6b7280;">Root element not found</p>
      </div>
    </div>
  `;
  throw new Error('Root element not found');
}

// Create root and render
try {
  const root = createRoot(container);
  
  // Simple error boundary component
  const SafeApp: React.FC = () => {
    const [hasError, setHasError] = React.useState(false);

    React.useEffect(() => {
      const handleError = () => setHasError(true);
      window.addEventListener('error', handleError);
      window.addEventListener('unhandledrejection', handleError);
      
      return () => {
        window.removeEventListener('error', handleError);
        window.removeEventListener('unhandledrejection', handleError);
      };
    }, []);

    if (hasError) {
      return (
        <div style={{ 
          minHeight: '100vh', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          fontFamily: 'system-ui'
        }}>
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🏠</div>
            <h1 style={{ marginBottom: '16px' }}>PropertyHub</h1>
            <p style={{ color: '#6b7280', marginBottom: '16px' }}>
              Something went wrong. Please refresh to try again.
            </p>
            <button 
              onClick={() => window.location.reload()}
              style={{
                backgroundColor: '#2563eb',
                color: 'white',
                padding: '8px 16px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              Refresh
            </button>
          </div>
        </div>
      );
    }

    return <App />;
  };

  root.render(<SafeApp />);
  console.log('🏠 PropertyHub loaded successfully');

} catch (error) {
  console.error('Failed to initialize PropertyHub:', error);
  
  // Last resort fallback
  container.innerHTML = `
    <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; font-family: system-ui;">
      <div style="text-align: center; padding: 20px;">
        <div style="font-size: 48px; margin-bottom: 16px;">🏠</div>
        <h1>PropertyHub</h1>
        <p style="color: #6b7280; margin: 16px 0;">Failed to load application</p>
        <button 
          onclick="window.location.reload()"
          style="background: #2563eb; color: white; padding: 8px 16px; border: none; border-radius: 6px; cursor: pointer;"
        >
          Refresh Page
        </button>
      </div>
    </div>
  `;
}