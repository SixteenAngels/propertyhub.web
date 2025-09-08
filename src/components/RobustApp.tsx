/**
 * Robust App Core - Simplified and Error-Resistant
 * 
 * This component provides a minimal, stable version of the app
 * that gracefully handles missing components and errors
 */

import React, { useState, useEffect } from 'react';
import { ErrorBoundary } from './ErrorBoundary';
import { LoadingSpinner } from './LoadingSpinner';
import { useAppContext } from '../hooks/useAppContext';
import { AppState } from '../types';

// Basic components that should always work
const BasicCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`border rounded-lg p-4 ${className}`}>
    {children}
  </div>
);

const BasicButton: React.FC<{ 
  children: React.ReactNode; 
  onClick?: () => void;
  className?: string;
}> = ({ children, onClick, className = '' }) => (
  <button 
    onClick={onClick}
    className={`px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors ${className}`}
  >
    {children}
  </button>
);

const BasicHeader: React.FC<{
  onStateChange: (state: AppState) => void;
  currentState: AppState;
}> = ({ onStateChange, currentState }) => (
  <header className="bg-white border-b p-4">
    <div className="flex items-center justify-between">
      <h1 className="text-2xl font-bold text-blue-600">PropertyHub</h1>
      <nav className="flex gap-4">
        <BasicButton 
          onClick={() => onStateChange('main')}
          className={currentState === 'main' ? 'bg-blue-700' : ''}
        >
          Properties
        </BasicButton>
        <BasicButton 
          onClick={() => onStateChange('dashboard')}
          className={currentState === 'dashboard' ? 'bg-blue-700' : ''}
        >
          Dashboard
        </BasicButton>
      </nav>
    </div>
  </header>
);

const BasicPropertyList: React.FC = () => {
  const { properties } = useAppContext();
  
  if (!properties || properties.length === 0) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl mb-4">No Properties Available</h2>
        <p className="text-gray-600">Properties will appear here when available.</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-4">Available Properties</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {properties.slice(0, 6).map((property) => (
          <BasicCard key={property.id} className="hover:shadow-lg transition-shadow">
            <h3 className="font-semibold mb-2">{property.title}</h3>
            <p className="text-gray-600 mb-2">
              {typeof property.location === 'string' ? property.location : property.location?.city || 'Location not specified'}
            </p>
            <p className="text-lg font-bold text-blue-600">
              ₵{((property as any).price || property.pricing?.amount || 0).toLocaleString()}
            </p>
          </BasicCard>
        ))}
      </div>
    </div>
  );
};

const BasicDashboard: React.FC = () => {
  const { currentUser } = useAppContext();
  
  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-4">Dashboard</h2>
      <BasicCard>
        <h3 className="font-semibold mb-2">Welcome {currentUser?.name || 'User'}</h3>
        <p className="text-gray-600">Your dashboard features will appear here.</p>
      </BasicCard>
    </div>
  );
};

export const RobustApp: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('main');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Simple initialization
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  if (!isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p>Loading PropertyHub...</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50">
        <BasicHeader onStateChange={setAppState} currentState={appState} />
        
        <main>
          {appState === 'main' && <BasicPropertyList />}
          {appState === 'dashboard' && <BasicDashboard />}
        </main>
      </div>
    </ErrorBoundary>
  );
};

export default RobustApp;