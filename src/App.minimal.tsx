/**
 * Minimal PropertyHub App for debugging
 */

import React from 'react';
import { Toaster } from './components/ui/sonner';
import { ErrorBoundary } from './components/ErrorBoundary';

// Minimal components to test basic functionality
const SimpleHeader = () => (
  <header className="bg-primary text-primary-foreground p-4">
    <h1 className="text-xl font-bold">PropertyHub</h1>
  </header>
);

const SimpleContent = () => (
  <main className="p-8">
    <h2 className="text-2xl font-bold mb-4">Welcome to PropertyHub</h2>
    <p className="text-muted-foreground">
      Your real estate marketplace is loading...
    </p>
  </main>
);

function MinimalApp(): JSX.Element {
  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        <SimpleHeader />
        <SimpleContent />
        <Toaster position="bottom-right" richColors closeButton />
      </div>
    </ErrorBoundary>
  );
}

export default MinimalApp;