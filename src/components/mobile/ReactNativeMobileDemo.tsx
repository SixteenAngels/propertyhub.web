/**
 * React Native Mobile Demo Component
 * 
 * Demonstration component showcasing React Native backend integration
 * Shows authentication, location, push notifications, and sync features
 * 
 * @author PropertyHub Team
 * @version 1.0.0
 */

import React, { useState } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription } from '../ui/alert';
import { toast } from 'sonner@2.0.3';
import { 
  Smartphone, 
  Wifi, 
  WifiOff, 
  Shield, 
  MapPin, 
  Bell, 
  Sync, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Database,
  Activity,
  Bug
} from 'lucide-react';

// React Native Backend Hooks
import { 
  useReactNativeBackend,
  useReactNativeAuth,
  useReactNativeLocation,
  useReactNativePushNotifications,
  useReactNativeSync
} from './ReactNativeBackendProvider';

/**
 * React Native Mobile Demo Component
 */
export function ReactNativeMobileDemo(): JSX.Element {
  const [demoUser] = useState({
    id: 'demo-user-123',
    email: 'demo@propertyhub.com',
    password: 'demo123',
  });

  // Backend hooks
  const {
    isInitialized,
    isOnline,
    connectionStatus,
    trackEvent,
    getDebugInfo,
    testServices,
  } = useReactNativeBackend();

  const { login, biometricLogin, logout } = useReactNativeAuth();
  const { location, loading: locationLoading, error: locationError, getLocation } = useReactNativeLocation();
  const { sendLocalNotification } = useReactNativePushNotifications();
  const { syncProgress, conflicts, startSync, resolveConflict, isSyncing } = useReactNativeSync();

  // Local state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [debugInfo, setDebugInfo] = useState<any>(null);
  const [serviceTestResults, setServiceTestResults] = useState<any>(null);

  // Handle authentication
  const handleLogin = async () => {
    try {
      const result = await login(demoUser.email, demoUser.password, true);
      
      if (result.success) {
        setIsLoggedIn(true);
        await trackEvent('demo_login_success');
        toast.success('✅ Demo login successful!');
      } else {
        toast.error(`❌ Login failed: ${result.error}`);
      }
    } catch (error: any) {
      toast.error(`Login error: ${error.message}`);
    }
  };

  const handleBiometricLogin = async () => {
    try {
      const result = await biometricLogin(demoUser.id);
      
      if (result.success) {
        setIsLoggedIn(true);
        await trackEvent('demo_biometric_login_success');
        toast.success('✅ Biometric login successful!');
      } else {
        toast.error(`❌ Biometric login failed: ${result.error}`);
      }
    } catch (error: any) {
      toast.error(`Biometric login error: ${error.message}`);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setIsLoggedIn(false);
      await trackEvent('demo_logout');
      toast.success('👋 Logged out successfully!');
    } catch (error: any) {
      toast.error(`Logout error: ${error.message}`);
    }
  };

  // Handle location
  const handleGetLocation = async () => {
    try {
      await getLocation();
      await trackEvent('demo_location_accessed');
    } catch (error: any) {
      toast.error(`Location error: ${error.message}`);
    }
  };

  // Handle notifications
  const handleSendNotification = async () => {
    try {
      await sendLocalNotification(
        'PropertyHub Demo',
        'This is a test notification from React Native backend!',
        { demo: true, timestamp: Date.now() }
      );
      await trackEvent('demo_notification_sent');
      toast.success('🔔 Notification sent!');
    } catch (error: any) {
      toast.error(`Notification error: ${error.message}`);
    }
  };

  // Handle sync
  const handleForceSync = async () => {
    try {
      await startSync();
      await trackEvent('demo_sync_triggered');
    } catch (error: any) {
      toast.error(`Sync error: ${error.message}`);
    }
  };

  // Handle conflict resolution
  const handleResolveConflict = async (conflictId: string, resolution: 'local' | 'server') => {
    try {
      await resolveConflict(conflictId, resolution);
      await trackEvent('demo_conflict_resolved', { conflict_id: conflictId, resolution });
    } catch (error: any) {
      toast.error(`Conflict resolution error: ${error.message}`);
    }
  };

  // Handle debug info
  const handleGetDebugInfo = async () => {
    try {
      const info = getDebugInfo();
      setDebugInfo(info);
      await trackEvent('demo_debug_info_viewed');
    } catch (error: any) {
      toast.error(`Debug info error: ${error.message}`);
    }
  };

  // Handle service test
  const handleTestServices = async () => {
    try {
      const results = await testServices();
      setServiceTestResults(results);
      await trackEvent('demo_services_tested');
    } catch (error: any) {
      toast.error(`Service test error: ${error.message}`);
    }
  };

  // Show loading state for uninitialized backend (mock backend case)
  const showLoadingState = !isInitialized && (!debugInfo || !debugInfo.backendType);

  if (showLoadingState) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center space-x-2">
          <Activity className="h-5 w-5 animate-spin" />
          <span>Initializing React Native Backend...</span>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Smartphone className="h-6 w-6" />
            <h2 className="text-2xl font-semibold">React Native Backend Demo</h2>
          </div>
          <div className="flex items-center space-x-2">
            {isOnline ? (
              <Badge variant="default" className="flex items-center space-x-1">
                <Wifi className="h-3 w-3" />
                <span>Online</span>
              </Badge>
            ) : (
              <Badge variant="destructive" className="flex items-center space-x-1">
                <WifiOff className="h-3 w-3" />
                <span>Offline</span>
              </Badge>
            )}
            
            {connectionStatus?.connected && (
              <Badge variant="outline" className="flex items-center space-x-1">
                <CheckCircle className="h-3 w-3" />
                <span>Connected</span>
              </Badge>
            )}
          </div>
        </div>
        
        <p className="text-muted-foreground">
          This demo showcases the React Native backend integration features including 
          authentication, location services, push notifications, and data synchronization.
          {!isInitialized && ' (Running in demo mode with mock backend)'}
        </p>
      </Card>

      {/* Authentication Section */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Shield className="h-5 w-5" />
          <h3 className="text-lg font-medium">Authentication</h3>
        </div>
        
        <div className="space-y-4">
          {!isLoggedIn ? (
            <div className="flex flex-wrap gap-2">
              <Button onClick={handleLogin} variant="default">
                Login with Credentials
              </Button>
              
              <Button onClick={handleBiometricLogin} variant="outline">
                Biometric Login (Demo)
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Logged in as {demoUser.email}</span>
              </div>
              <Button onClick={handleLogout} variant="destructive" size="sm">
                Logout
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Location Services Section */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <MapPin className="h-5 w-5" />
          <h3 className="text-lg font-medium">Location Services</h3>
        </div>
        
        <div className="space-y-4">
          <Button 
            onClick={handleGetLocation} 
            disabled={locationLoading}
            variant="outline"
          >
            {locationLoading ? 'Getting Location...' : 'Get Current Location'}
          </Button>
          
          {location && (
            <div className="p-3 bg-muted rounded-md">
              <p className="text-sm">
                <strong>Latitude:</strong> {location.latitude.toFixed(6)}<br />
                <strong>Longitude:</strong> {location.longitude.toFixed(6)}<br />
                {location.accuracy && (
                  <>
                    <strong>Accuracy:</strong> {location.accuracy.toFixed(2)}m
                  </>
                )}
              </p>
            </div>
          )}
          
          {locationError && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{locationError}</AlertDescription>
            </Alert>
          )}
        </div>
      </Card>

      {/* Push Notifications Section */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Bell className="h-5 w-5" />
          <h3 className="text-lg font-medium">Push Notifications</h3>
        </div>
        
        <div className="space-y-4">
          <Button onClick={handleSendNotification} variant="outline">
            Send Test Notification
          </Button>
          
          <p className="text-sm text-muted-foreground">
            Click the button above to send a test push notification. Make sure you've 
            granted notification permissions in your browser.
          </p>
        </div>
      </Card>

      {/* Data Sync Section */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Sync className="h-5 w-5" />
          <h3 className="text-lg font-medium">Data Synchronization</h3>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <Button 
              onClick={handleForceSync} 
              disabled={isSyncing}
              variant="outline"
            >
              {isSyncing ? 'Syncing...' : 'Force Sync (Demo)'}
            </Button>
            
            {isSyncing && (
              <Badge variant="outline" className="flex items-center space-x-1">
                <Clock className="h-3 w-3" />
                <span>{syncProgress?.phase}</span>
              </Badge>
            )}
          </div>
          
          {syncProgress && syncProgress.total > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{syncProgress.completed}/{syncProgress.total}</span>
              </div>
              <Progress 
                value={(syncProgress.completed / syncProgress.total) * 100} 
                className="w-full"
              />
            </div>
          )}
          
          {conflicts.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium text-sm flex items-center space-x-1">
                <AlertTriangle className="h-4 w-4" />
                <span>Sync Conflicts ({conflicts.length})</span>
              </h4>
              
              {conflicts.map((conflict) => (
                <div key={conflict.id} className="p-3 border rounded-md space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-sm">{conflict.type} - {conflict.id}</p>
                      <p className="text-xs text-muted-foreground">
                        Local: {new Date(conflict.localTimestamp).toLocaleString()}<br />
                        Server: {new Date(conflict.serverTimestamp).toLocaleString()}
                      </p>
                    </div>
                    
                    {!conflict.resolved && (
                      <div className="flex space-x-1">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleResolveConflict(conflict.id, 'local')}
                        >
                          Use Local
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleResolveConflict(conflict.id, 'server')}
                        >
                          Use Server
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* Debug Information Section */}
      <Card className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Bug className="h-5 w-5" />
          <h3 className="text-lg font-medium">Debug & Testing</h3>
        </div>
        
        <div className="space-y-4">
          <div className="flex space-x-2">
            <Button onClick={handleGetDebugInfo} variant="outline" size="sm">
              Get Debug Info
            </Button>
            <Button onClick={handleTestServices} variant="outline" size="sm">
              Test Services
            </Button>
          </div>
          
          {debugInfo && (
            <div className="space-y-2">
              <h4 className="font-medium text-sm flex items-center space-x-1">
                <Database className="h-4 w-4" />
                <span>Debug Information</span>
              </h4>
              <pre className="text-xs bg-muted p-3 rounded-md overflow-auto max-h-40">
                {JSON.stringify(debugInfo, null, 2)}
              </pre>
            </div>
          )}
          
          {serviceTestResults && (
            <div className="space-y-2">
              <h4 className="font-medium text-sm flex items-center space-x-1">
                <Activity className="h-4 w-4" />
                <span>Service Test Results</span>
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(serviceTestResults).map(([service, status]) => (
                  <div key={service} className="flex items-center justify-between p-2 bg-muted rounded text-sm">
                    <span className="capitalize">{service}</span>
                    <Badge 
                      variant={
                        status === 'available' || status === 'connected' || status === 'working' 
                          ? 'default' 
                          : 'destructive'
                      }
                      className="text-xs"
                    >
                      {String(status)}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Card>

      <Separator />
      
      {/* Footer */}
      <div className="text-center text-sm text-muted-foreground">
        <p>
          React Native Backend Integration Demo - PropertyHub v2.0.0
        </p>
        <p>
          This demo showcases mobile-first backend features for cross-platform compatibility.
        </p>
        {!isInitialized && (
          <p className="text-amber-600 dark:text-amber-400 mt-1">
            ⚠️ Running in demo mode - Real React Native backend not available
          </p>
        )}
      </div>
    </div>
  );
}

export default ReactNativeMobileDemo;