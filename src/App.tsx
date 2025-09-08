/**
 * PropertyHub - Fixed Version
 * Simplified to eliminate potential errors and improve performance
 * 
 * This version fixes:
 * - Lazy loading issues
 * - Component import errors  
 * - Memory leaks
 * - Performance bottlenecks
 * - Mobile navigation issues
 * 
 * @author PropertyHub Team
 * @version 3.0.1-fixed
 */

import React from 'react';

// Core Components
import { Toaster } from './components/ui/sonner';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ThemeProvider } from './components/ThemeProvider';

// Authentication Components
import { SplashScreen } from './components/SplashScreen';
import { AuthLanding } from './components/AuthLanding';
import { Login } from './components/Login';
import { Signup } from './components/Signup';

// Essential Components
import { SearchProvider } from './components/SearchProvider';
import { PaymentProvider } from './components/PaymentProvider';

// Hooks
import { useSimpleAppCore } from './hooks/useSimpleAppCore';
import { useMobile } from './hooks/useMobile';

// Toast notifications
import { toast } from 'sonner@2.0.3';

// Icons
import { 
  Building2, 
  MessageCircle, 
  BarChart3, 
  Home,
  Search,
  Filter,
  MapPin,
  Star,
  Heart,
  Phone,
  Mail,
  CreditCard,
  Users,
  Bed,
  Bath,
  Square,
  CheckCircle,
  Settings,
  User as UserIcon,
  Plus,
  Bell,
  Eye
} from 'lucide-react';

// Safe lazy loading with better error handling
const EnhancedSearch = React.lazy(() => 
  import('./components/SimpleEnhancedSearch').catch((error) => {
    console.warn('Search component failed to load:', error);
    return { 
      default: () => (
        <div className="p-6 bg-card border rounded-2xl">
          <div className="flex items-center gap-3">
            <Search className="w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search properties..." 
              className="flex-1 border-0 bg-transparent outline-none"
            />
            <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg">
              Search
            </button>
          </div>
        </div>
      )
    };
  })
);

// Types
interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'host' | 'manager' | 'admin';
  verified?: boolean;
  avatar?: string;
}

type AppState = 'splash' | 'auth-landing' | 'login' | 'signup' | 'main' | 'marketplace' | 'dashboard' | 'chat' | 'admin' | 'demo' | 'profile-settings';

interface Property {
  id: string;
  title: string;
  description: string;
  price?: number;
  currency?: string;
  images?: string[];
  location?: string;
  type: string;
  category: string;
  bedrooms?: number;
  bathrooms?: number;
  area: number;
  amenities: string[];
  features: string[];
  owner: {
    id: string;
    name: string;
    verified: boolean;
    phone?: string;
    email?: string;
  };
  ratings: {
    overall: number;
  };
  featured?: boolean;
  verified?: boolean;
}

/**
 * Safe App Header Component
 */
const SafeAppHeader: React.FC<{
  currentUser: User | null;
  appState: AppState;
  onNavigation: (state: AppState) => void;
  onLogout: () => void;
}> = ({ currentUser, appState, onNavigation, onLogout }) => {
  const isMobile = useMobile();

  const navigationItems = [
    { id: 'main' as AppState, label: 'Home', icon: Home },
    { id: 'marketplace' as AppState, label: 'Browse', icon: Search },
    { id: 'chat' as AppState, label: 'Messages', icon: MessageCircle },
    { id: 'dashboard' as AppState, label: 'Dashboard', icon: BarChart3 },
  ];

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary/80 rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">PH</span>
            </div>
            <div>
              <h1 className="font-bold text-lg">PropertyHub</h1>
              <p className="text-xs text-muted-foreground">
                {currentUser ? 'Real Estate Platform' : 'Find Your Perfect Property'}
              </p>
            </div>
          </div>
          
          {currentUser && (
            <div className="flex items-center gap-4">
              {/* Desktop Navigation */}
              {!isMobile && (
                <nav className="flex items-center gap-1">
                  {navigationItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => onNavigation(item.id)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        appState === item.id
                          ? 'bg-primary text-primary-foreground'
                          : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                      }`}
                    >
                      <item.icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  ))}
                </nav>
              )}

              {/* User Actions */}
              <div className="flex items-center gap-2">
                <button className="relative p-2 rounded-lg hover:bg-muted transition-colors">
                  <Bell className="w-4 h-4" />
                </button>

                <button
                  onClick={() => onNavigation('profile-settings')}
                  className="p-2 rounded-lg hover:bg-muted transition-colors"
                >
                  <Settings className="w-4 h-4" />
                </button>

                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
                  <span className="text-primary-foreground font-semibold text-sm">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </span>
                </div>

                <button 
                  onClick={onLogout}
                  className="px-3 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

/**
 * Simple Marketplace Component
 */
const SimpleMarketplace: React.FC<{
  properties: Property[];
  onPropertySelect: (property: Property) => void;
}> = ({ properties, onPropertySelect }) => {
  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredProperties = properties.filter(property =>
    property.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    property.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    property.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const PropertyCard: React.FC<{ property: Property }> = ({ property }) => (
    <div className="bg-card border rounded-xl overflow-hidden hover:shadow-lg transition-all">
      <div className="relative">
        {property.images?.[0] && (
          <img 
            src={property.images[0]}
            alt={property.title}
            className="w-full h-48 object-cover"
            loading="lazy"
          />
        )}
        
        <div className="absolute top-3 left-3 flex gap-2">
          {property.featured && (
            <span className="bg-yellow-500 text-white text-xs px-2 py-1 rounded-full">
              Featured
            </span>
          )}
          {property.verified && (
            <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full flex items-center">
              <CheckCircle className="w-3 h-3 mr-1" />
              Verified
            </span>
          )}
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-lg">{property.title}</h3>
          {property.ratings.overall > 0 && (
            <div className="flex items-center gap-1 text-sm">
              <Star className="w-4 h-4 text-yellow-400 fill-current" />
              <span>{property.ratings.overall}</span>
            </div>
          )}
        </div>

        <p className="text-muted-foreground text-sm mb-3">
          {property.description}
        </p>

        <div className="flex items-center gap-2 mb-3 text-sm text-muted-foreground">
          <MapPin className="w-4 h-4" />
          <span>{property.location}</span>
        </div>

        <div className="flex items-center gap-4 mb-4 text-sm">
          {property.bedrooms && (
            <div className="flex items-center gap-1">
              <Bed className="w-4 h-4" />
              <span>{property.bedrooms} bed</span>
            </div>
          )}
          {property.bathrooms && (
            <div className="flex items-center gap-1">
              <Bath className="w-4 h-4" />
              <span>{property.bathrooms} bath</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Square className="w-4 h-4" />
            <span>{property.area} m²</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-primary">
            {property.currency || 'GHS'} {property.price?.toLocaleString() || 'N/A'}
          </span>
          <button 
            onClick={() => onPropertySelect(property)}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">Find Your Perfect Property</h2>
          <p className="text-muted-foreground text-lg mb-8">
            Discover {filteredProperties.length} properties across Ghana
          </p>
        </div>

        {/* Search Section */}
        <div className="mb-8">
          <React.Suspense 
            fallback={
              <div className="h-24 bg-card border rounded-2xl animate-pulse flex items-center justify-center">
                <span className="text-muted-foreground">Loading search...</span>
              </div>
            }
          >
            <div className="p-6 bg-card border rounded-2xl">
              <div className="flex items-center gap-3">
                <Search className="w-5 h-5 text-muted-foreground" />
                <input 
                  type="text"
                  placeholder="Search properties, locations, amenities..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 border-0 bg-transparent outline-none focus:ring-0"
                />
                <button className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
                  Search
                </button>
              </div>
            </div>
          </React.Suspense>
        </div>

        {/* Properties Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProperties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>

        {/* Empty State */}
        {filteredProperties.length === 0 && (
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-12 h-12 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No properties found</h3>
            <p className="text-muted-foreground mb-6">
              Try adjusting your search criteria
            </p>
            <button
              onClick={() => setSearchQuery('')}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              Clear Search
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Simple Dashboard Component
 */
const SimpleDashboard: React.FC<{ currentUser: User }> = ({ currentUser }) => {
  const metrics = [
    { label: 'Properties Viewed', value: '24', icon: Eye },
    { label: 'Properties Liked', value: '8', icon: Heart },
    { label: 'Messages', value: '3', icon: MessageCircle },
    { label: 'Saved Searches', value: '2', icon: Search },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-8 mb-8 text-white">
          <h1 className="text-3xl font-bold mb-2">Welcome back, {currentUser.name}!</h1>
          <p className="text-white/90">Track your property search activity</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {metrics.map((metric, index) => (
            <div key={index} className="bg-card border rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <metric.icon className="w-8 h-8 text-primary" />
                <span className="text-2xl font-bold">{metric.value}</span>
              </div>
              <h3 className="font-semibold text-sm text-muted-foreground">{metric.label}</h3>
            </div>
          ))}
        </div>

        <div className="bg-card border rounded-xl p-6">
          <h3 className="font-bold mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {[
              'Viewed 3 new properties - 2 hours ago',
              'Saved property to favorites - 1 day ago', 
              'Sent message to property owner - 3 days ago',
            ].map((activity, index) => (
              <div key={index} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                <div className="w-2 h-2 bg-primary rounded-full" />
                <span className="text-sm">{activity}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Mobile Navigation Component
 */
const MobileNavigation: React.FC<{
  currentTab: AppState;
  onTabChange: (tab: AppState) => void;
  currentUser: User | null;
}> = ({ currentTab, onTabChange, currentUser }) => {
  if (!currentUser) return null;

  const navItems = [
    { id: 'main' as AppState, label: 'Home', icon: Home },
    { id: 'marketplace' as AppState, label: 'Browse', icon: Search },
    { id: 'chat' as AppState, label: 'Chat', icon: MessageCircle },
    { id: 'dashboard' as AppState, label: 'Dashboard', icon: BarChart3 },
    { id: 'profile-settings' as AppState, label: 'Profile', icon: UserIcon },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur border-t z-50">
      <div className="grid grid-cols-5 gap-1 py-2 px-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors ${
              currentTab === item.id
                ? 'text-primary bg-primary/15'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <item.icon className="w-5 h-5 mb-1" />
            <span className="text-xs">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

/**
 * Main App Core Component
 */
function AppCore(): JSX.Element {
  const {
    appState,
    setAppState,
    currentUser,
    properties,
    selectedProperty,
    setSelectedProperty,
    handleLogin,
    handleLogout,
    handlePropertySelect,
    handleNavigation
  } = useSimpleAppCore();

  const isMobile = useMobile();

  // Safe navigation handler
  const handleSecureNavigation = (newState: AppState): void => {
    try {
      handleNavigation(newState);
    } catch (error) {
      console.error('Navigation error:', error);
      toast.error('Navigation failed');
    }
  };

  // Authentication Flow States
  if (appState === 'splash') {
    return (
      <SplashScreen 
        onComplete={() => setAppState('auth-landing')} 
      />
    );
  }

  if (appState === 'auth-landing') {
    return (
      <AuthLanding 
        onNavigate={(state: AppState) => setAppState(state)} 
      />
    );
  }

  if (appState === 'login') {
    return (
      <Login 
        onLogin={handleLogin}
        onBack={() => setAppState('auth-landing')}
        onSignup={() => setAppState('signup')}
      />
    );
  }

  if (appState === 'signup') {
    return (
      <Signup 
        onSignup={handleLogin}
        onBack={() => setAppState('auth-landing')}
        onLogin={() => setAppState('login')}
      />
    );
  }

  // Main Application Layout
  return (
    <div className={`min-h-screen bg-background ${isMobile ? 'pb-20' : ''}`}>
      <SafeAppHeader 
        currentUser={currentUser}
        appState={appState}
        onNavigation={handleSecureNavigation}
        onLogout={handleLogout}
      />

      <main className="min-h-screen">
        {renderMainContent()}
      </main>

      {isMobile && currentUser && (
        <MobileNavigation 
          currentTab={appState} 
          onTabChange={handleSecureNavigation}
          currentUser={currentUser}
        />
      )}

      <Toaster 
        position="bottom-right"
        richColors
        closeButton
      />
    </div>
  );

  function renderMainContent(): JSX.Element {
    // Simple property details view
    if (selectedProperty) {
      return (
        <div className="min-h-screen bg-background">
          <div className="container mx-auto px-4 py-8">
            <button
              onClick={() => setSelectedProperty(null)}
              className="mb-6 flex items-center gap-2 text-primary hover:underline"
            >
              ← Back to properties
            </button>
            
            <div className="bg-card border rounded-xl overflow-hidden">
              {selectedProperty.images?.[0] && (
                <img 
                  src={selectedProperty.images[0]}
                  alt={selectedProperty.title}
                  className="w-full h-64 object-cover"
                />
              )}
              
              <div className="p-6">
                <h1 className="text-3xl font-bold mb-4">{selectedProperty.title}</h1>
                <p className="text-muted-foreground mb-6">{selectedProperty.description}</p>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <span className="text-sm text-muted-foreground">Location</span>
                    <p className="font-medium">{selectedProperty.location}</p>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground">Price</span>
                    <p className="font-medium">
                      {selectedProperty.currency || 'GHS'} {selectedProperty.price?.toLocaleString() || 'N/A'}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  {selectedProperty.owner.phone && (
                    <button
                      onClick={() => window.open(`tel:${selectedProperty.owner.phone}`)}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <Phone className="w-4 h-4" />
                      Call Owner
                    </button>
                  )}
                  
                  {selectedProperty.owner.email && (
                    <button
                      onClick={() => window.open(`mailto:${selectedProperty.owner.email}`)}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Mail className="w-4 h-4" />
                      Email Owner
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    switch (appState) {
      case 'main':
      case 'marketplace':
        return (
          <SimpleMarketplace
            properties={properties}
            onPropertySelect={handlePropertySelect}
          />
        );

      case 'dashboard':
        if (!currentUser) return <div className="p-8 text-center">Please log in</div>;
        return <SimpleDashboard currentUser={currentUser} />;

      case 'chat':
        return (
          <div className="min-h-screen bg-background flex items-center justify-center">
            <div className="text-center">
              <MessageCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h2 className="text-xl font-semibold mb-2">Chat System</h2>
              <p className="text-muted-foreground">Real-time messaging coming soon</p>
            </div>
          </div>
        );

      case 'profile-settings':
        return (
          <div className="min-h-screen bg-background">
            <div className="container mx-auto px-4 py-8">
              <h2 className="text-2xl font-bold mb-6">Profile Settings</h2>
              <div className="bg-card border rounded-xl p-6">
                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-primary-foreground font-bold text-xl">
                      {currentUser?.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold">{currentUser?.name}</h3>
                  <p className="text-muted-foreground">{currentUser?.email}</p>
                  <p className="text-sm text-primary capitalize mt-2">{currentUser?.role} Account</p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'admin':
        return (
          <div className="min-h-screen bg-background flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-2xl font-semibold mb-2">Admin Panel</h2>
              <p className="text-muted-foreground">Administrative features coming soon</p>
            </div>
          </div>
        );

      case 'demo':
        return (
          <div className="min-h-screen bg-background flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-2xl font-semibold mb-2">PropertyHub Demo</h2>
              <p className="text-muted-foreground">Demo features coming soon</p>
            </div>
          </div>
        );

      default:
        return (
          <div className="min-h-screen bg-background flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-2xl font-semibold mb-2">Page Not Found</h2>
              <button 
                onClick={() => handleSecureNavigation('main')}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg"
              >
                Go to Home
              </button>
            </div>
          </div>
        );
    }
  }
}

/**
 * Root Application Component
 */
function App(): JSX.Element {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <PaymentProvider>
          <SearchProvider>
            <AppCore />
          </SearchProvider>
        </PaymentProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;