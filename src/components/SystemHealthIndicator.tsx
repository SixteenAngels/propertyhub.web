/**
 * System Health Indicator Component
 * 
 * Shows connection status and system health information
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { 
  Wifi, 
  WifiOff, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  RefreshCw,
  X
} from 'lucide-react';
import { useNetworkErrorHandler } from './NetworkErrorHandler';
import { toast } from 'sonner@2.0.3';

interface SystemHealthProps {
  serverStatus?: 'connected' | 'disconnected' | 'checking' | 'offline';
  showDetails?: boolean;
  onRefresh?: () => void;
  className?: string;
}

export const SystemHealthIndicator: React.FC<SystemHealthProps> = ({
  serverStatus = 'checking',
  showDetails = false,
  onRefresh,
  className = ''
}) => {
  const { isOffline, retryConnection } = useNetworkErrorHandler();
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [dismissed, setDismissed] = React.useState(false);

  // Don't show if dismissed and system is working
  if (dismissed && serverStatus === 'connected' && !isOffline) {
    return null;
  }

  const getStatusInfo = () => {
    if (isOffline) {
      return {
        status: 'offline',
        color: 'bg-yellow-500',
        textColor: 'text-yellow-700 dark:text-yellow-300',
        icon: WifiOff,
        label: 'Offline Mode',
        description: 'No internet connection - using cached data'
      };
    }

    switch (serverStatus) {
      case 'connected':
        return {
          status: 'connected',
          color: 'bg-green-500',
          textColor: 'text-green-700 dark:text-green-300',
          icon: CheckCircle,
          label: 'Connected',
          description: 'All systems operational'
        };
      case 'checking':
        return {
          status: 'checking',
          color: 'bg-blue-500',
          textColor: 'text-blue-700 dark:text-blue-300',
          icon: Clock,
          label: 'Checking',
          description: 'Verifying server connection...'
        };
      case 'offline':
        return {
          status: 'demo',
          color: 'bg-orange-500',
          textColor: 'text-orange-700 dark:text-orange-300',
          icon: AlertTriangle,
          label: 'Demo Mode',
          description: 'Server unavailable - using sample data'
        };
      case 'disconnected':
      default:
        return {
          status: 'error',
          color: 'bg-red-500',
          textColor: 'text-red-700 dark:text-red-300',
          icon: WifiOff,
          label: 'Disconnected',
          description: 'Cannot reach server'
        };
    }
  };

  const statusInfo = getStatusInfo();
  const IconComponent = statusInfo.icon;

  const handleRefresh = () => {
    if (onRefresh) {
      onRefresh();
    } else {
      retryConnection();
      toast.info('Retrying connection...');
    }
  };

  // Compact indicator for connected state
  if (serverStatus === 'connected' && !isOffline && !showDetails) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div className={`w-2 h-2 rounded-full ${statusInfo.color} animate-pulse`} />
        <span className="text-xs text-muted-foreground">Online</span>
      </div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className={className}
      >
        <Card className={`border-l-4 border-l-${statusInfo.color} ${
          statusInfo.status === 'connected' ? 'border-green-200' : 
          statusInfo.status === 'demo' ? 'border-orange-200' :
          statusInfo.status === 'error' ? 'border-red-200' : 'border-blue-200'
        }`}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <IconComponent className={`w-5 h-5 ${statusInfo.textColor}`} />
                  {statusInfo.status === 'checking' && (
                    <div className="absolute inset-0 animate-ping">
                      <IconComponent className="w-5 h-5 text-blue-400 opacity-75" />
                    </div>
                  )}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{statusInfo.label}</span>
                    <Badge variant="outline" className="text-xs">
                      System
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {statusInfo.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {(statusInfo.status === 'error' || statusInfo.status === 'demo' || isOffline) && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleRefresh}
                    className="flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Retry
                  </Button>
                )}
                
                {statusInfo.status !== 'checking' && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setDismissed(true)}
                    className="h-8 w-8 p-0"
                  >
                    <X className="w-3 h-3" />
                  </Button>
                )}
              </div>
            </div>

            {/* Expanded details */}
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="mt-4 pt-4 border-t border-border"
              >
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="font-medium">Network:</span>
                    <span className="ml-2">{navigator.onLine ? 'Online' : 'Offline'}</span>
                  </div>
                  <div>
                    <span className="font-medium">Server:</span>
                    <span className="ml-2 capitalize">{serverStatus}</span>
                  </div>
                  <div>
                    <span className="font-medium">Mode:</span>
                    <span className="ml-2">
                      {statusInfo.status === 'demo' ? 'Demo Data' : 
                       statusInfo.status === 'connected' ? 'Live Data' : 'Unknown'}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Updated:</span>
                    <span className="ml-2">{new Date().toLocaleTimeString()}</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Toggle details button */}
            {showDetails && (
              <div className="mt-3">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="text-xs h-6 px-2"
                >
                  {isExpanded ? 'Hide Details' : 'Show Details'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
};

/**
 * Floating system health badge (minimal version)
 */
export const SystemHealthBadge: React.FC<{
  serverStatus?: 'connected' | 'disconnected' | 'checking' | 'offline';
  className?: string;
}> = ({ 
  serverStatus = 'checking', 
  className = '' 
}) => {
  const { isOffline } = useNetworkErrorHandler();

  const getStatusColor = () => {
    if (isOffline) return 'bg-yellow-500';
    switch (serverStatus) {
      case 'connected': return 'bg-green-500';
      case 'checking': return 'bg-blue-500';
      case 'offline': return 'bg-orange-500';
      case 'disconnected': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusLabel = () => {
    if (isOffline) return 'Offline';
    switch (serverStatus) {
      case 'connected': return 'Online';
      case 'checking': return 'Connecting...';
      case 'offline': return 'Demo Mode';
      case 'disconnected': return 'Offline';
      default: return 'Unknown';
    }
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div 
        className={`w-2 h-2 rounded-full ${getStatusColor()} ${
          serverStatus === 'checking' ? 'animate-pulse' : ''
        }`} 
      />
      <span className="text-xs text-muted-foreground">
        {getStatusLabel()}
      </span>
    </div>
  );
};

export default SystemHealthIndicator;