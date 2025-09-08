/**
 * Simple Mobile Hook
 * 
 * Provides basic mobile backend functionality without complex dependencies
 * 
 * @author PropertyHub Team
 * @version 1.0.0
 */

import React from 'react';

// Types
interface MobileStatus {
  initialized: boolean;
  platform: 'web' | 'ios' | 'android';
  offline: boolean;
  lastSync: number;
  pendingOperations: number;
  wsConnected: boolean;
}

interface MobileService {
  getStatus: () => MobileStatus;
  syncData: () => Promise<void>;
  sendToReactNative: (message: any) => void;
  setupReactNativeListener: (callback: (message: any) => void) => () => void;
}

// Simple mobile service implementation
const createSimpleMobileService = (): MobileService => {
  let status: MobileStatus = {
    initialized: true,
    platform: 'web',
    offline: !navigator.onLine,
    lastSync: Date.now(),
    pendingOperations: 0,
    wsConnected: false
  };

  // Detect platform
  const userAgent = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(userAgent)) {
    status.platform = 'ios';
  } else if (/Android/.test(userAgent)) {
    status.platform = 'android';
  }

  const getStatus = (): MobileStatus => {
    return { ...status };
  };

  const syncData = async (): Promise<void> => {
    try {
      console.log('📱 Syncing mobile data...');
      // Simulate sync delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      status.lastSync = Date.now();
      console.log('✅ Mobile data sync completed');
    } catch (error) {
      console.error('❌ Mobile data sync failed:', error);
    }
  };

  const sendToReactNative = (message: any): void => {
    if (status.platform !== 'web' && (window as any).ReactNativeWebView) {
      (window as any).ReactNativeWebView.postMessage(JSON.stringify(message));
    } else {
      console.log('📱 Message to React Native:', message);
    }
  };

  const setupReactNativeListener = (callback: (message: any) => void): (() => void) => {
    const handler = (event: MessageEvent) => {
      try {
        const message = JSON.parse(event.data);
        callback(message);
      } catch (error) {
        console.error('Failed to parse React Native message:', error);
      }
    };

    if (status.platform !== 'web') {
      window.addEventListener('message', handler);
      return () => window.removeEventListener('message', handler);
    }

    return () => {};
  };

  // Update online status
  const updateOnlineStatus = () => {
    status.offline = !navigator.onLine;
  };

  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);

  return {
    getStatus,
    syncData,
    sendToReactNative,
    setupReactNativeListener
  };
};

/**
 * Simple mobile backend hook
 */
export function useSimpleMobile() {
  const [service] = React.useState(() => createSimpleMobileService());
  const [status, setStatus] = React.useState(service.getStatus());

  React.useEffect(() => {
    const updateStatus = () => setStatus(service.getStatus());
    
    // Update status every 30 seconds
    const interval = setInterval(updateStatus, 30000);
    
    // Update on network status change
    const handleOnline = () => updateStatus();
    const handleOffline = () => updateStatus();
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      clearInterval(interval);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [service]);

  return {
    service,
    status,
    isOnline: !status.offline,
    isInitialized: status.initialized,
    lastSync: new Date(status.lastSync),
    pendingOperations: status.pendingOperations,
    wsConnected: status.wsConnected
  };
}

export default useSimpleMobile;