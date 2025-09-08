/**
 * Enhanced App Context Hook
 * 
 * Provides centralized state management for PropertyHub with:
 * - Performance optimizations
 * - Error handling
 * - Loading states
 * - Real-time updates
 * 
 * @author PropertyHub Team
 * @version 1.0.0
 */

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { User, Property, AppState, SearchFilters, Notification } from '../types';
import { mockUsers, mockProperties } from '../data/mockData';

// Safe check for browser APIs
const isBrowser = typeof window !== 'undefined';
const hasIntersectionObserver = isBrowser && 'IntersectionObserver' in window;
const hasLocalStorage = isBrowser && 'localStorage' in window;

interface AppContextState {
  // Core state
  appState: AppState;
  currentUser: User | null;
  isAuthenticated: boolean;
  
  // Property data
  properties: Property[];
  selectedProperty: Property | null;
  favoriteProperties: string[];
  
  // Search state
  searchQuery: string;
  searchFilters: SearchFilters;
  searchResults: Property[];
  
  // UI state
  loading: boolean;
  error: string | null;
  notifications: Notification[];
  viewMode: 'grid' | 'list';
  sidebarOpen: boolean;
  theme: 'light' | 'dark' | 'system';
  
  // Performance state
  performanceMetrics: {
    loadTime: number;
    apiCalls: number;
    cacheHits: number;
    lastSync: string | null;
  };
  
  // Offline state
  isOnline: boolean;
  offlineData: {
    properties: Property[];
    lastUpdated: string;
  } | null;
}

interface AppContextActions {
  // Navigation actions
  setAppState: (state: AppState) => void;
  navigateWithHistory: (state: AppState) => void;
  goBack: () => void;
  
  // Auth actions
  login: (user: User) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => Promise<void>;
  
  // Property actions
  setSelectedProperty: (property: Property | null) => void;
  toggleFavorite: (propertyId: string) => void;
  updateProperty: (propertyId: string, updates: Partial<Property>) => Promise<void>;
  refreshProperties: () => Promise<void>;
  
  // Search actions
  setSearchQuery: (query: string) => void;
  updateSearchFilters: (filters: Partial<SearchFilters>) => void;
  performSearch: () => Promise<void>;
  clearSearch: () => void;
  
  // UI actions
  setViewMode: (mode: 'grid' | 'list') => void;
  setSidebarOpen: (open: boolean) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  showNotification: (notification: Omit<Notification, 'id' | 'createdAt'>) => void;
  dismissNotification: (id: string) => void;
  clearError: () => void;
  
  // Performance actions
  trackPerformance: (metric: string, value: number) => void;
  clearCache: () => void;
  syncData: () => Promise<void>;
}

type AppContextType = AppContextState & AppContextActions;

// Create context
const AppContext = createContext<AppContextType | undefined>(undefined);

// Default state with safe localStorage access
const getInitialState = (): AppContextState => ({
  appState: 'splash',
  currentUser: null,
  isAuthenticated: false,
  
  properties: [],
  selectedProperty: null,
  favoriteProperties: hasLocalStorage ? JSON.parse(localStorage.getItem('favoriteProperties') || '[]') : [],
  
  searchQuery: '',
  searchFilters: {
    sortBy: 'date_desc',
    page: 1,
    limit: 20
  },
  searchResults: [],
  
  loading: true,
  error: null,
  notifications: [],
  viewMode: (hasLocalStorage ? localStorage.getItem('viewMode') as 'grid' | 'list' : null) || 'grid',
  sidebarOpen: false,
  theme: (hasLocalStorage ? localStorage.getItem('theme') as 'light' | 'dark' | 'system' : null) || 'system',
  
  performanceMetrics: {
    loadTime: 0,
    apiCalls: 0,
    cacheHits: 0,
    lastSync: null
  },
  
  isOnline: isBrowser ? navigator.onLine : true,
  offlineData: hasLocalStorage ? JSON.parse(localStorage.getItem('offlineData') || 'null') : null
});

// Custom hook
export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppContextProvider');
  }
  return context;
};

// Navigation history management
class NavigationHistory {
  private history: AppState[] = [];
  private currentIndex = -1;
  
  push(state: AppState) {
    this.history = this.history.slice(0, this.currentIndex + 1);
    this.history.push(state);
    this.currentIndex = this.history.length - 1;
  }
  
  goBack(): AppState | null {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      return this.history[this.currentIndex];
    }
    return null;
  }
  
  canGoBack(): boolean {
    return this.currentIndex > 0;
  }
}

// Context Provider Component
export const AppContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppContextState>(getInitialState);
  const [navigationHistory] = useState(() => new NavigationHistory());
  
  // Track online status
  useEffect(() => {
    if (!isBrowser) return;
    
    const handleOnlineStatus = () => {
      setState(prev => ({ ...prev, isOnline: navigator.onLine }));
      
      if (navigator.onLine) {
        // Sync data when coming back online
        syncData();
      }
    };
    
    window.addEventListener('online', handleOnlineStatus);
    window.addEventListener('offline', handleOnlineStatus);
    
    return () => {
      window.removeEventListener('online', handleOnlineStatus);
      window.removeEventListener('offline', handleOnlineStatus);
    };
  }, []);
  
  // Initialize app
  useEffect(() => {
    const initializeApp = async () => {
      const startTime = performance.now();
      
      try {
        setState(prev => ({ ...prev, loading: true, error: null }));
        
        // Check for cached data
        if (hasLocalStorage) {
          const cachedUser = localStorage.getItem('currentUser');
          if (cachedUser) {
            try {
              const user = JSON.parse(cachedUser);
              setState(prev => ({ 
                ...prev, 
                currentUser: user, 
                isAuthenticated: true,
                appState: user.role === 'admin' ? 'admin' : 'main'
              }));
            } catch (error) {
              console.warn('Failed to parse cached user data:', error);
            }
          }
        }
        
        // Load properties
        await loadProperties();
        
        const loadTime = performance.now() - startTime;
        setState(prev => ({
          ...prev,
          loading: false,
          appState: prev.appState === 'splash' ? 'main' : prev.appState,
          performanceMetrics: {
            ...prev.performanceMetrics,
            loadTime,
            lastSync: new Date().toISOString()
          }
        }));
        
      } catch (error) {
        setState(prev => ({
          ...prev,
          loading: false,
          error: error instanceof Error ? error.message : 'Failed to initialize app'
        }));
      }
    };
    
    initializeApp();
  }, []);
  
  // Load properties function
  const loadProperties = useCallback(async (): Promise<void> => {
    try {
      // Check offline data first
      if (hasLocalStorage && !navigator.onLine) {
        const offlineData = localStorage.getItem('offlineProperties');
        if (offlineData) {
          try {
            const { properties, timestamp } = JSON.parse(offlineData);
            setState(prev => ({ ...prev, properties }));
            return;
          } catch (error) {
            console.warn('Failed to parse offline data:', error);
          }
        }
      }
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const properties = mockProperties as Property[];
      setState(prev => ({ ...prev, properties }));
      
      // Cache for offline use
      if (hasLocalStorage) {
        try {
          localStorage.setItem('offlineProperties', JSON.stringify({
            properties,
            timestamp: new Date().toISOString()
          }));
        } catch (error) {
          console.warn('Failed to cache properties:', error);
        }
      }
      
      setState(prev => ({
        ...prev,
        performanceMetrics: {
          ...prev.performanceMetrics,
          apiCalls: prev.performanceMetrics.apiCalls + 1
        }
      }));
      
    } catch (error) {
      throw new Error('Failed to load properties');
    }
  }, []);
  
  // Actions implementation
  const actions: AppContextActions = useMemo(() => ({
    // Navigation
    setAppState: (newState: AppState) => {
      setState(prev => ({ ...prev, appState: newState }));
    },
    
    navigateWithHistory: (newState: AppState) => {
      navigationHistory.push(state.appState);
      setState(prev => ({ ...prev, appState: newState }));
    },
    
    goBack: () => {
      const previousState = navigationHistory.goBack();
      if (previousState) {
        setState(prev => ({ ...prev, appState: previousState }));
      }
    },
    
    // Auth
    login: async (user: User) => {
      try {
        setState(prev => ({ ...prev, loading: true }));
        
        // Simulate auth API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        if (hasLocalStorage) {
          try {
            localStorage.setItem('currentUser', JSON.stringify(user));
          } catch (error) {
            console.warn('Failed to cache user data:', error);
          }
        }
        
        setState(prev => ({
          ...prev,
          currentUser: user,
          isAuthenticated: true,
          loading: false,
          appState: user.role === 'admin' ? 'admin' : 'dashboard'
        }));
        
      } catch (error) {
        setState(prev => ({
          ...prev,
          loading: false,
          error: 'Login failed'
        }));
      }
    },
    
    logout: async () => {
      try {
        if (hasLocalStorage) {
          localStorage.removeItem('currentUser');
        }
        setState(prev => ({
          ...prev,
          currentUser: null,
          isAuthenticated: false,
          appState: 'auth-landing'
        }));
      } catch (error) {
        console.error('Logout error:', error);
      }
    },
    
    updateUser: async (userData: Partial<User>) => {
      if (!state.currentUser) return;
      
      const updatedUser = { ...state.currentUser, ...userData };
      if (hasLocalStorage) {
        try {
          localStorage.setItem('currentUser', JSON.stringify(updatedUser));
        } catch (error) {
          console.warn('Failed to update cached user data:', error);
        }
      }
      
      setState(prev => ({
        ...prev,
        currentUser: updatedUser
      }));
    },
    
    // Properties
    setSelectedProperty: (property: Property | null) => {
      setState(prev => ({ ...prev, selectedProperty: property }));
    },
    
    toggleFavorite: (propertyId: string) => {
      const newFavorites = state.favoriteProperties.includes(propertyId)
        ? state.favoriteProperties.filter(id => id !== propertyId)
        : [...state.favoriteProperties, propertyId];
      
      if (hasLocalStorage) {
        try {
          localStorage.setItem('favoriteProperties', JSON.stringify(newFavorites));
        } catch (error) {
          console.warn('Failed to update favorite properties:', error);
        }
      }
      setState(prev => ({ ...prev, favoriteProperties: newFavorites }));
    },
    
    updateProperty: async (propertyId: string, updates: Partial<Property>) => {
      setState(prev => ({
        ...prev,
        properties: prev.properties.map(p => 
          p.id === propertyId ? { ...p, ...updates } : p
        )
      }));
    },
    
    refreshProperties: async () => {
      await loadProperties();
    },
    
    // Search
    setSearchQuery: (query: string) => {
      setState(prev => ({ ...prev, searchQuery: query }));
      if (query.trim()) {
        actions.performSearch();
      } else {
        setState(prev => ({ ...prev, searchResults: [] }));
      }
    },
    
    updateSearchFilters: (filters: Partial<SearchFilters>) => {
      setState(prev => ({
        ...prev,
        searchFilters: { ...prev.searchFilters, ...filters }
      }));
      actions.performSearch();
    },
    
    performSearch: async () => {
      const query = state.searchQuery.toLowerCase().trim();
      if (!query) {
        setState(prev => ({ ...prev, searchResults: [] }));
        return;
      }
      
      const results = state.properties.filter(property => {
        const locationString = typeof property.location === 'string' 
          ? property.location 
          : property.location?.city || '';
        
        return property.title.toLowerCase().includes(query) ||
               property.description.toLowerCase().includes(query) ||
               locationString.toLowerCase().includes(query);
      });
      
      setState(prev => ({ ...prev, searchResults: results }));
    },
    
    clearSearch: () => {
      setState(prev => ({
        ...prev,
        searchQuery: '',
        searchResults: [],
        searchFilters: {
          sortBy: 'date_desc',
          page: 1,
          limit: 20
        }
      }));
    },
    
    // UI
    setViewMode: (mode: 'grid' | 'list') => {
      if (hasLocalStorage) {
        try {
          localStorage.setItem('viewMode', mode);
        } catch (error) {
          console.warn('Failed to save view mode:', error);
        }
      }
      setState(prev => ({ ...prev, viewMode: mode }));
    },
    
    setSidebarOpen: (open: boolean) => {
      setState(prev => ({ ...prev, sidebarOpen: open }));
    },
    
    setTheme: (theme: 'light' | 'dark' | 'system') => {
      if (hasLocalStorage) {
        try {
          localStorage.setItem('theme', theme);
        } catch (error) {
          console.warn('Failed to save theme:', error);
        }
      }
      setState(prev => ({ ...prev, theme }));
      
      // Apply theme to document
      if (isBrowser) {
        const root = document.documentElement;
        if (theme === 'system') {
          const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
          root.className = prefersDark ? 'dark' : 'light';
        } else {
          root.className = theme;
        }
      }
    },
    
    showNotification: (notification: Omit<Notification, 'id' | 'createdAt'>) => {
      const newNotification = {
        ...notification,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        read: false,
        pushSent: false,
        emailSent: false,
        smsSent: false,
        userId: state.currentUser?.id || 'anonymous'
      } as Notification;
      
      setState(prev => ({
        ...prev,
        notifications: [newNotification, ...prev.notifications].slice(0, 50) // Keep only latest 50
      }));
      
      // Auto-dismiss after 5 seconds for non-urgent notifications
      if (notification.priority !== 'urgent') {
        setTimeout(() => {
          actions.dismissNotification(newNotification.id);
        }, 5000);
      }
    },
    
    dismissNotification: (id: string) => {
      setState(prev => ({
        ...prev,
        notifications: prev.notifications.filter(n => n.id !== id)
      }));
    },
    
    clearError: () => {
      setState(prev => ({ ...prev, error: null }));
    },
    
    // Performance
    trackPerformance: (metric: string, value: number) => {
      console.log(`Performance metric - ${metric}: ${value}ms`);
    },
    
    clearCache: () => {
      if (hasLocalStorage) {
        try {
          localStorage.removeItem('offlineProperties');
          localStorage.removeItem('offlineData');
        } catch (error) {
          console.warn('Failed to clear cache:', error);
        }
      }
      setState(prev => ({
        ...prev,
        performanceMetrics: {
          ...prev.performanceMetrics,
          cacheHits: 0
        }
      }));
    },
    
    syncData: async () => {
      if (!navigator.onLine) return;
      
      try {
        await loadProperties();
        setState(prev => ({
          ...prev,
          performanceMetrics: {
            ...prev.performanceMetrics,
            lastSync: new Date().toISOString()
          }
        }));
      } catch (error) {
        console.error('Sync failed:', error);
      }
    }
    
  }), [state, loadProperties, navigationHistory]);
  
  const contextValue: AppContextType = useMemo(() => ({
    ...state,
    ...actions,
    // Ensure arrays are never undefined
    properties: state.properties || [],
    notifications: state.notifications || [],
    favoriteProperties: state.favoriteProperties || [],
    searchResults: state.searchResults || []
  }), [state, actions]);
  
  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

export default AppContext;