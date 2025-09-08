/**
 * PropertyHub - Enhanced Real Estate Marketplace
 * 
 * Features:
 * - Advanced search and filtering
 * - Property details with contact owner
 * - Integrated payment system  
 * - Real-time chat
 * - Mobile-optimized interface
 * 
 * @author PropertyHub Team
 * @version 3.0.0
 */

import React from 'react';

// Core UI Components
import { Toaster } from './components/ui/sonner';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ThemeProvider } from './components/ThemeProvider';

// Authentication Components
import { SplashScreen } from './components/SplashScreen';
import { AuthLanding } from './components/AuthLanding';
import { Login } from './components/Login';
import { Signup } from './components/Signup';

// Enhanced Components
import { SearchProvider } from './components/SearchProvider';
import { PaymentProvider } from './components/PaymentProvider';
import { EnhancedPropertyDetailsView } from './components/EnhancedPropertyDetailsView';
import { PaystackPayment } from './components/PaystackPayment';
import { ProfileSettings } from './components/ProfileSettings';
import { AdminDashboard } from './components/AdminDashboard';
import { PropertyUploadManager } from './components/PropertyUploadManager';
import { EnhancedPropertyManagement } from './components/EnhancedPropertyManagement';
import { PropertyChatIntegration } from './components/PropertyChatIntegration';

// Lazy load heavy components with fallbacks
const EnhancedSearch = React.lazy(() => 
  import('./components/EnhancedSearch').catch(() => 
    import('./components/SimpleEnhancedSearch')
  )
);
const EnhancedSearchFilters = React.lazy(() => import('./components/EnhancedSearchFilters'));

// Hooks
import { useSimpleAppCore } from './hooks/useSimpleAppCore';
import { useMobile } from './hooks/useMobile';
import { usePayment } from './components/PaymentProvider';

// Toast notifications
import { toast } from 'sonner@2.0.3';

// Icons
import { 
  Building2, 
  MessageCircle, 
  BarChart3, 
  Home,
  Shield,
  Search,
  Filter,
  MapPin,
  Star,
  Heart,
  Share,
  Phone,
  Mail,
  CreditCard,
  Calendar,
  Users,
  Bed,
  Bath,
  Square,
  CheckCircle,
  Clock,
  Settings,
  User as UserIcon
} from 'lucide-react';

// Enhanced Types
interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'host' | 'manager' | 'admin';
  avatar?: string;
  phone?: string;
  verified?: boolean;
  location?: string;
  bio?: string;
  joinedAt?: string;
  preferences?: {
    notifications?: boolean;
    emailUpdates?: boolean;
    theme?: string;
    language?: string;
    timezone?: string;
    currency?: string;
  };
  stats?: {
    propertiesViewed?: number;
    propertiesLiked?: number;
    propertiesSaved?: number;
    reviewsGiven?: number;
    responseRate?: number;
  };
  security?: {
    twoFactorEnabled?: boolean;
    lastLogin?: string;
    loginAttempts?: number;
    accountLocked?: boolean;
  };
}

type AppState = 'splash' | 'auth-landing' | 'login' | 'signup' | 'main' | 'marketplace' | 'dashboard' | 'chat' | 'admin' | 'demo' | 'profile-settings' | 'property-management' | 'property-upload';

interface Property {
  id: string;
  title: string;
  description: string;
  price?: number;
  originalPrice?: number;
  currency?: string;
  images?: string[];
  location?: string;
  coordinates?: { lat: number; lng: number };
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
    avatar?: string;
    verified: boolean;
    rating: number;
    responseTime: number;
    joinedAt: string;
    languages: string[];
    totalProperties: number;
    phone?: string;
    email?: string;
  };
  status: string;
  createdAt: string;
  updatedAt: string;
  views: number;
  likes: number;
  saved: number;
  bookings: number;
  featured: boolean;
  verified: boolean;
  instantBook: boolean;
  selfCheckIn: boolean;
  petFriendly: boolean;
  smokingAllowed: boolean;
  partiesAllowed: boolean;
  virtualTour?: string;
  videoTour?: string;
  availability: {
    calendar: { [key: string]: boolean };
    checkInTime: string;
    checkOutTime: string;
    minimumStay: number;
    maximumStay: number;
  };
  pricing: {
    basePrice: number;
    weeklyDiscount?: number;
    monthlyDiscount?: number;
    cleaningFee?: number;
    securityDeposit?: number;
    extraGuestFee?: number;
    maxGuests: number;
  };
  policies: {
    cancellation: 'flexible' | 'moderate' | 'strict';
    houseRules: string[];
    safetyFeatures: string[];
  };
  nearby: {
    schools: number;
    hospitals: number;
    shopping: number;
    transport: number;
    restaurants: number;
    attractions: number;
  };
  ratings: {
    overall: number;
    cleanliness: number;
    accuracy: number;
    checkIn: number;
    communication: number;
    location: number;
    value: number;
    reviews: number;
  };
}

/**
 * Security Helper Functions
 */
const SecurityHelpers = {
  sanitizeInput: (input: string): string => {
    if (typeof input !== 'string') return '';
    return input.replace(/[<>'"]/g, '').trim().slice(0, 1000);
  },

  validateUserAccess: (user: User | null, requiredRole?: string): boolean => {
    if (!user) return false;
    if (!requiredRole) return true;
    
    const roleHierarchy = { 'user': 1, 'host': 2, 'manager': 3, 'admin': 4 };
    const userLevel = roleHierarchy[user.role] || 0;
    const requiredLevel = roleHierarchy[requiredRole] || 0;
    
    return userLevel >= requiredLevel;
  }
};

/**
 * Simple App Header Component
 */
const AppHeader: React.FC<{
  currentUser: User | null;
  appState: AppState;
  onNavigation: (state: AppState) => void;
  onLogout: () => void;
}> = ({ currentUser, appState, onNavigation, onLogout }) => {
  const isMobile = useMobile();

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">PH</span>
            </div>
            <div>
              <h1 className="font-bold text-lg">PropertyHub</h1>
              <p className="text-xs text-muted-foreground">Real Estate Platform</p>
            </div>
          </div>
          
          {currentUser && (
            <div className="flex items-center gap-4">
              <nav className="hidden md:flex items-center gap-2">
                {[
                  { id: 'main', label: 'Home' },
                  { id: 'marketplace', label: 'Properties' },
                  { id: 'dashboard', label: 'Dashboard' },
                  { id: 'chat', label: 'Chat' },
                  ...(currentUser?.role === 'admin' || currentUser?.role === 'host' ? [{ id: 'property-management', label: 'Manage Properties' }] : []),
                  ...(currentUser?.role === 'admin' ? [{ id: 'admin', label: 'Admin' }] : []),
                  { id: 'demo', label: 'Demo' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => onNavigation(item.id as AppState)}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      appState === item.id
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onNavigation('profile-settings')}
                  className={`p-2 rounded-md transition-colors ${
                    appState === 'profile-settings'
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                  title="Profile Settings"
                >
                  <Settings className="w-4 h-4" />
                </button>
                <div className="text-right hidden sm:block">
                  <p className="font-medium text-sm">{SecurityHelpers.sanitizeInput(currentUser.name)}</p>
                  <p className="text-xs text-muted-foreground capitalize">{currentUser.role}</p>
                </div>
                <button 
                  onClick={onLogout}
                  className="px-3 py-2 bg-primary text-primary-foreground rounded-md text-sm hover:bg-primary/90 transition-colors"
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
 * Enhanced Marketplace Component with Search & Filters
 */
const EnhancedMarketplace: React.FC<{
  properties: Property[];
  onPropertySelect: (property: Property) => void;
  searchFilters: any;
  onFiltersChange: (filters: any) => void;
  onPropertyLike: (id: string) => void;
  onPropertySave: (id: string) => void;
  likedProperties: Set<string>;
  savedProperties: Set<string>;
}> = ({ 
  properties, 
  onPropertySelect,
  searchFilters,
  onFiltersChange,
  onPropertyLike,
  onPropertySave,
  likedProperties,
  savedProperties
}) => {
  const [showFilters, setShowFilters] = React.useState(false);
  const [viewMode, setViewMode] = React.useState<'grid' | 'list' | 'map'>('grid');

  // Filter properties based on search filters
  const filteredProperties = React.useMemo(() => {
    return properties.filter(property => {
      if (searchFilters.query) {
        const query = searchFilters.query.toLowerCase();
        const searchFields = [
          property.title,
          property.description,
          property.location,
          ...property.amenities,
          ...property.features,
          property.type,
          property.category
        ].join(' ').toLowerCase();
        
        if (!searchFields.includes(query)) return false;
      }

      if (searchFilters.type.length > 0 && !searchFilters.type.includes(property.type)) return false;
      if (searchFilters.category.length > 0 && !searchFilters.category.includes(property.category)) return false;
      
      if (property.price) {
        if (property.price < searchFilters.priceRange[0] || property.price > searchFilters.priceRange[1]) {
          return false;
        }
      }

      if (searchFilters.amenities.length > 0) {
        const hasRequiredAmenities = searchFilters.amenities.every((amenity: string) => 
          property.amenities.some(propAmenity => propAmenity.toLowerCase().includes(amenity.toLowerCase()))
        );
        if (!hasRequiredAmenities) return false;
      }

      if (searchFilters.bedrooms.length > 0 && property.bedrooms) {
        if (!searchFilters.bedrooms.includes(property.bedrooms.toString())) return false;
      }

      if (searchFilters.instantBook && !property.instantBook) return false;
      if (searchFilters.petFriendly && !property.petFriendly) return false;

      return true;
    });
  }, [properties, searchFilters]);

  const PropertyCard: React.FC<{ property: Property }> = ({ property }) => (
    <div className="bg-card border rounded-xl overflow-hidden hover:shadow-lg transition-all group">
      <div className="relative">
        {property.images && property.images[0] && (
          <img 
            src={property.images[0]}
            alt={property.title}
            className="w-full h-48 object-cover"
          />
        )}
        
        {/* Property badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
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
          {property.instantBook && (
            <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded-full">
              Instant Book
            </span>
          )}
        </div>

        {/* Action buttons */}
        <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPropertyLike(property.id);
            }}
            className={`p-2 rounded-full bg-white/90 hover:bg-white transition-colors ${
              likedProperties.has(property.id) ? 'text-red-500' : 'text-gray-600'
            }`}
          >
            <Heart className={`w-4 h-4 ${likedProperties.has(property.id) ? 'fill-current' : ''}`} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onPropertySave(property.id);
            }}
            className={`p-2 rounded-full bg-white/90 hover:bg-white transition-colors ${
              savedProperties.has(property.id) ? 'text-blue-500' : 'text-gray-600'
            }`}
          >
            <Building2 className={`w-4 h-4 ${savedProperties.has(property.id) ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-lg line-clamp-1">{property.title}</h3>
          {property.ratings.overall > 0 && (
            <div className="flex items-center gap-1 text-sm">
              <Star className="w-4 h-4 text-yellow-400 fill-current" />
              <span>{property.ratings.overall}</span>
            </div>
          )}
        </div>

        <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
          {property.description}
        </p>

        <div className="flex items-center gap-2 mb-3 text-sm text-muted-foreground">
          <MapPin className="w-4 h-4" />
          <span>{property.location}</span>
        </div>

        {/* Property details */}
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
          <div>
            <span className="text-2xl font-bold text-primary">
              {property.currency || 'GHS'} {property.price?.toLocaleString() || 'N/A'}
            </span>
            {property.originalPrice && property.originalPrice > (property.price || 0) && (
              <span className="text-sm text-muted-foreground line-through ml-2">
                {property.currency || 'GHS'} {property.originalPrice.toLocaleString()}
              </span>
            )}
          </div>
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
    <SearchProvider>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 gradient-text">
              Find Your Perfect Property
            </h2>
            <p className="text-muted-foreground text-lg md:text-xl mb-8 max-w-2xl mx-auto">
              Discover {filteredProperties.length} verified properties across Ghana
            </p>
          </div>

          {/* Search Section */}
          <div className="mb-8">
            <React.Suspense fallback={<div className="h-24 bg-card rounded-2xl animate-pulse" />}>
              <EnhancedSearch 
                properties={properties}
                placeholder="Search for properties, locations, amenities..."
                showQuickFilters={true}
                showSavedSearches={true}
                size="lg"
                onSearchChange={(query) => onFiltersChange({ ...searchFilters, query })}
              />
            </React.Suspense>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowFilters(true)}
                className="flex items-center gap-2 px-4 py-2 bg-card border rounded-lg hover:bg-muted transition-colors"
              >
                <Filter className="w-4 h-4" />
                Filters
                {Object.values(searchFilters).some((value: any) => 
                  Array.isArray(value) ? value.length > 0 : Boolean(value)
                ) && (
                  <span className="w-2 h-2 bg-primary rounded-full" />
                )}
              </button>
              <span className="text-sm text-muted-foreground">
                {filteredProperties.length} properties found
              </span>
            </div>

            <div className="flex items-center gap-2">
              {(['grid', 'list', 'map'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === mode 
                      ? 'bg-primary text-primary-foreground' 
                      : 'hover:bg-muted'
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Properties Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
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
                Try adjusting your search criteria or clear your filters
              </p>
              <button
                onClick={() => onFiltersChange({
                  query: '',
                  type: [],
                  category: [],
                  priceRange: [0, 2000],
                  location: '',
                  amenities: [],
                  bedrooms: [],
                  bathrooms: [],
                  instantBook: false,
                  petFriendly: false
                })}
                className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          )}

          {/* Advanced Filters Modal */}
          {showFilters && (
            <React.Suspense fallback={<div>Loading...</div>}>
              <EnhancedSearchFilters
                filters={searchFilters}
                onFiltersChange={onFiltersChange}
                onClose={() => setShowFilters(false)}
                propertyCount={filteredProperties.length}
              />
            </React.Suspense>
          )}
        </div>
      </div>
    </SearchProvider>
  );
};

/**
 * Simple Dashboard Component
 */
const SimpleDashboard: React.FC<{
  currentUser: User;
  properties: Property[];
}> = ({ currentUser, properties }) => {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold mb-6">Dashboard</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-card border rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-2">Total Properties</h3>
            <p className="text-3xl font-bold text-primary">{properties.length}</p>
          </div>
          <div className="bg-card border rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-2">User Role</h3>
            <p className="text-3xl font-bold text-primary capitalize">{currentUser.role}</p>
          </div>
          <div className="bg-card border rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-2">Status</h3>
            <p className="text-3xl font-bold text-green-500">Active</p>
          </div>
        </div>
        
        <div className="bg-card border rounded-xl p-8">
          <div className="text-center">
            <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-primary-foreground text-2xl font-bold">
                {currentUser.name.charAt(0)}
              </span>
            </div>
            <h3 className="text-xl font-semibold mb-2">Welcome, {currentUser.name}!</h3>
            <p className="text-muted-foreground">{currentUser.email}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Contact Owner Modal Component
 */
const ContactOwnerModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  owner: any;
  currentUser: User;
}> = ({ isOpen, onClose, owner, currentUser }) => {
  const [message, setMessage] = React.useState('');
  const [contactMethod, setContactMethod] = React.useState<'message' | 'phone' | 'email'>('message');
  const [isSending, setIsSending] = React.useState(false);

  const handleSendMessage = async () => {
    if (!message.trim()) {
      toast.error('Please enter a message');
      return;
    }

    setIsSending(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      toast.success('Message sent successfully!');
      setMessage('');
      onClose();
    } catch (error) {
      toast.error('Failed to send message');
    } finally {
      setIsSending(false);
    }
  };

  const handlePhoneCall = () => {
    if (owner.phone) {
      window.open(`tel:${owner.phone}`);
      toast.success('Opening phone dialer...');
    } else {
      toast.error('Phone number not available');
    }
  };

  const handleEmailContact = () => {
    if (owner.email) {
      const subject = encodeURIComponent(`Inquiry about your property`);
      const body = encodeURIComponent(`Hi ${owner.name},\n\nI'm interested in your property and would like to learn more.\n\nBest regards,\n${currentUser.name}`);
      window.open(`mailto:${owner.email}?subject=${subject}&body=${body}`);
      toast.success('Opening email client...');
    } else {
      toast.error('Email address not available');
    }
  };

  if (!isOpen || !owner) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-2xl shadow-2xl w-full max-w-md">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Contact Owner</h2>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-full transition-colors"
            >
              <MessageCircle className="w-5 h-5" />
            </button>
          </div>

          {/* Owner Info */}
          <div className="flex items-center gap-4 mb-6 p-4 bg-muted/50 rounded-xl">
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
              {owner.avatar ? (
                <img src={owner.avatar} alt={owner.name} className="w-12 h-12 rounded-full object-cover" />
              ) : (
                <span className="text-primary-foreground font-semibold">
                  {owner.name.charAt(0)}
                </span>
              )}
            </div>
            <div className="flex-1">
              <h3 className="font-semibold flex items-center gap-2">
                {owner.name}
                {owner.verified && (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                )}
              </h3>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-yellow-400" />
                  <span>{owner.rating || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>~{owner.responseTime || 'N/A'}min response</span>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Method Selection */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setContactMethod('message')}
              className={`flex-1 p-3 rounded-lg border transition-colors ${
                contactMethod === 'message' 
                  ? 'bg-primary text-primary-foreground border-primary' 
                  : 'hover:bg-muted'
              }`}
            >
              <MessageCircle className="w-4 h-4 mx-auto mb-1" />
              <div className="text-xs">Message</div>
            </button>
            <button
              onClick={() => setContactMethod('phone')}
              className={`flex-1 p-3 rounded-lg border transition-colors ${
                contactMethod === 'phone' 
                  ? 'bg-primary text-primary-foreground border-primary' 
                  : 'hover:bg-muted'
              }`}
              disabled={!owner.phone}
            >
              <Phone className="w-4 h-4 mx-auto mb-1" />
              <div className="text-xs">Call</div>
            </button>
            <button
              onClick={() => setContactMethod('email')}
              className={`flex-1 p-3 rounded-lg border transition-colors ${
                contactMethod === 'email' 
                  ? 'bg-primary text-primary-foreground border-primary' 
                  : 'hover:bg-muted'
              }`}
              disabled={!owner.email}
            >
              <Mail className="w-4 h-4 mx-auto mb-1" />
              <div className="text-xs">Email</div>
            </button>
          </div>

          {/* Contact Content */}
          {contactMethod === 'message' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Your Message</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={`Hi ${owner.name}, I'm interested in your property...`}
                  className="w-full p-3 border rounded-lg resize-none h-24 bg-background"
                  maxLength={500}
                />
                <div className="text-xs text-muted-foreground mt-1">
                  {message.length}/500 characters
                </div>
              </div>
              <button
                onClick={handleSendMessage}
                disabled={isSending || !message.trim()}
                className="w-full bg-primary text-primary-foreground py-3 rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSending ? 'Sending...' : 'Send Message'}
              </button>
            </div>
          )}

          {contactMethod === 'phone' && (
            <div className="space-y-4">
              <div className="text-center p-4 bg-muted/50 rounded-xl">
                <Phone className="w-8 h-8 mx-auto mb-2 text-green-600" />
                <p className="text-sm text-muted-foreground mb-4">
                  Call the property owner directly
                </p>
                <div className="text-lg font-mono font-semibold">
                  {owner.phone || 'Phone number not available'}
                </div>
              </div>
              <button
                onClick={handlePhoneCall}
                disabled={!owner.phone}
                className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Phone className="w-4 h-4 inline mr-2" />
                Call Now
              </button>
            </div>
          )}

          {contactMethod === 'email' && (
            <div className="space-y-4">
              <div className="text-center p-4 bg-muted/50 rounded-xl">
                <Mail className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                <p className="text-sm text-muted-foreground mb-4">
                  Send an email to the property owner
                </p>
                <div className="text-lg font-mono font-semibold">
                  {owner.email || 'Email not available'}
                </div>
              </div>
              <button
                onClick={handleEmailContact}
                disabled={!owner.email}
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Mail className="w-4 h-4 inline mr-2" />
                Send Email
              </button>
            </div>
          )}

          <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <div className="flex items-start gap-2">
              <Shield className="w-4 h-4 text-yellow-600 mt-0.5" />
              <div className="text-xs text-yellow-700 dark:text-yellow-300">
                <strong>Safety tip:</strong> Never send money or personal information before viewing the property in person.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Enhanced Chat Component
 */
const SimpleChat: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold mb-6">Chat System</h2>
        <div className="bg-card border rounded-xl p-8 min-h-96">
          <div className="text-center">
            <div className="text-6xl mb-4">💬</div>
            <h3 className="text-xl font-semibold mb-2">Real-time Chat System</h3>
            <p className="text-muted-foreground mb-6">
              Connect with property owners and real estate agents instantly
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>End-to-end encryption</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>Voice messages</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>File sharing</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>Real-time notifications</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Demo Component
 */
const PropertyHubDemo: React.FC = () => {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-6xl font-bold gradient-text">
            PropertyHub Demo
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Experience Ghana's most advanced real estate platform with comprehensive 
            security, mobile integration, and modern web technologies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              title: 'Property Marketplace',
              description: 'Advanced property search and filtering system',
              icon: Building2,
              features: [
                'Smart search with autocomplete',
                'Advanced filtering options',
                'Interactive map integration',
                'Virtual property tours'
              ]
            },
            {
              title: 'Security & Privacy',
              description: 'Enterprise-grade security features',
              icon: Shield,
              features: [
                'Input validation & sanitization',
                'XSS & CSRF protection',
                'Rate limiting',
                'Audit logging'
              ]
            },
            {
              title: 'Real-time Communication',
              description: 'Live chat and notification system',
              icon: MessageCircle,
              features: [
                'End-to-end encryption',
                'Voice & file messaging',
                'Real-time notifications',
                'Multi-user chat rooms'
              ]
            }
          ].map((feature, index) => (
            <div
              key={feature.title}
              className="bg-card border rounded-xl p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-lg font-semibold">{feature.title}</h3>
              </div>
              <p className="text-muted-foreground text-sm mb-4">{feature.description}</p>
              <div className="space-y-2">
                {feature.features.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * Simple Mobile Navigation
 */
const SimpleMobileNav: React.FC<{
  currentTab: AppState;
  onTabChange: (tab: AppState) => void;
  currentUser: User | null;
}> = ({ currentTab, onTabChange, currentUser }) => {
  const tabs = [
    { id: 'main', label: 'Home', icon: Home },
    { id: 'marketplace', label: 'Properties', icon: Building2 },
    { id: 'chat', label: 'Chat', icon: MessageCircle },
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    ...(currentUser?.role === 'admin' || currentUser?.role === 'host' ? [{ id: 'property-management', label: 'Manage', icon: Settings }] : []),
    ...(currentUser?.role === 'admin' ? [{ id: 'admin', label: 'Admin', icon: Shield }] : []),
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-background border-t z-50">
      <div className="flex items-center justify-around py-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id as AppState)}
            className={`flex flex-col items-center justify-center p-2 rounded-lg transition-colors ${
              currentTab === tab.id
                ? 'text-primary bg-primary/10'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <tab.icon className="w-5 h-5 mb-1" />
            <span className="text-xs font-medium">{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

/**
 * Main Application Core Component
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

  // Enhanced state management
  const [searchFilters, setSearchFilters] = React.useState({
    query: '',
    type: [] as string[],
    category: [] as string[],
    priceRange: [0, 2000] as [number, number],
    location: '',
    amenities: [] as string[],
    bedrooms: [] as string[],
    bathrooms: [] as string[],
    instantBook: false,
    petFriendly: false,
    superhost: false
  });

  // Mock chat rooms for demonstration
  const [chatRooms] = React.useState([
    {
      id: 'room1',
      type: 'property-inquiry' as const,
      participants: [
        currentUser,
        { id: 'user1', name: 'John Doe', email: 'john@example.com', role: 'user' as const, verified: true, status: 'online' as const }
      ].filter(Boolean),
      property: properties[0],
      lastMessage: {
        id: 'msg1',
        senderId: 'user1',
        senderName: 'John Doe',
        content: 'Is this property still available?',
        timestamp: '2024-01-15T10:30:00Z',
        type: 'text' as const,
        status: 'read' as const
      },
      unreadCount: 1,
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T10:30:00Z',
      archived: false,
      muted: false,
      priority: 'normal' as const,
      tags: ['inquiry'],
      assignedTo: currentUser?.role === 'manager' ? currentUser.id : undefined
    }
  ]);

  const [likedProperties, setLikedProperties] = React.useState<Set<string>>(new Set());
  const [savedProperties, setSavedProperties] = React.useState<Set<string>>(new Set());
  const [showPayment, setShowPayment] = React.useState(false);
  const [paymentData, setPaymentData] = React.useState<any>(null);
  const [showContactModal, setShowContactModal] = React.useState(false);
  const [selectedOwner, setSelectedOwner] = React.useState<any>(null);

  // Initialize application
  React.useEffect(() => {
    console.log('🚀 PropertyHub Enhanced Version initialized successfully');
    
    // Load saved preferences
    try {
      const savedLikes = localStorage.getItem('propertyhub_liked_properties');
      const savedSaved = localStorage.getItem('propertyhub_saved_properties');
      const savedFilters = localStorage.getItem('propertyhub_search_filters');
      
      if (savedLikes) setLikedProperties(new Set(JSON.parse(savedLikes)));
      if (savedSaved) setSavedProperties(new Set(JSON.parse(savedSaved)));
      if (savedFilters) setSearchFilters(prev => ({ ...prev, ...JSON.parse(savedFilters) }));
    } catch (error) {
      console.warn('Failed to load saved preferences:', error);
    }
  }, []);

  // Property interaction handlers
  const handlePropertyLike = React.useCallback((propertyId: string) => {
    setLikedProperties(prev => {
      const newSet = new Set(prev);
      if (newSet.has(propertyId)) {
        newSet.delete(propertyId);
        toast.success('Removed from favorites');
      } else {
        newSet.add(propertyId);
        toast.success('Added to favorites');
      }
      
      // Save to localStorage
      try {
        localStorage.setItem('propertyhub_liked_properties', JSON.stringify([...newSet]));
      } catch (error) {
        console.warn('Failed to save liked properties:', error);
      }
      
      return newSet;
    });
  }, []);

  const handlePropertySave = React.useCallback((propertyId: string) => {
    setSavedProperties(prev => {
      const newSet = new Set(prev);
      if (newSet.has(propertyId)) {
        newSet.delete(propertyId);
        toast.success('Removed from saved properties');
      } else {
        newSet.add(propertyId);
        toast.success('Property saved for later');
      }
      
      // Save to localStorage
      try {
        localStorage.setItem('propertyhub_saved_properties', JSON.stringify([...newSet]));
      } catch (error) {
        console.warn('Failed to save saved properties:', error);
      }
      
      return newSet;
    });
  }, []);

  const handleFiltersChange = React.useCallback((filters: any) => {
    setSearchFilters(filters);
    
    // Save filters to localStorage
    try {
      localStorage.setItem('propertyhub_search_filters', JSON.stringify(filters));
    } catch (error) {
      console.warn('Failed to save search filters:', error);
    }
  }, []);

  // Contact owner functionality
  const handleContactOwner = React.useCallback((property: Property) => {
    if (!currentUser) {
      toast.error('Please log in to contact property owners');
      setAppState('login');
      return;
    }
    
    setSelectedOwner(property.owner);
    setShowContactModal(true);
  }, [currentUser, setAppState]);

  // Payment functionality
  const handleBookProperty = React.useCallback((property: Property, bookingDetails: any) => {
    if (!currentUser) {
      toast.error('Please log in to book properties');
      setAppState('login');
      return;
    }

    const payment = {
      amount: bookingDetails.totalAmount || property.price || 0,
      email: currentUser.email,
      propertyTitle: property.title,
      bookingId: `book_${Date.now()}`,
      duration: bookingDetails.duration || '1 month',
      dueDate: bookingDetails.dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()
    };

    setPaymentData(payment);
    setShowPayment(true);
  }, [currentUser, setAppState]);

  const handlePaymentSuccess = React.useCallback((reference: string, method: string) => {
    toast.success(`Payment successful! Reference: ${reference}`);
    setShowPayment(false);
    setPaymentData(null);
    
    // Here you would typically send the booking confirmation to your backend
    console.log('Booking confirmed:', { reference, method, paymentData });
  }, [paymentData]);

  // Property management handlers
  const handlePropertyCreate = React.useCallback((newProperty: any) => {
    console.log('Creating property:', newProperty);
    toast.success('Property created successfully!');
    // In a real app, you would add this to your properties state
  }, []);

  const handlePropertyUpdate = React.useCallback((updatedProperty: Property) => {
    console.log('Updating property:', updatedProperty);
    toast.success('Property updated successfully!');
    // In a real app, you would update your properties state
  }, []);

  const handlePropertyDelete = React.useCallback((propertyId: string) => {
    console.log('Deleting property:', propertyId);
    toast.success('Property deleted successfully!');
    // In a real app, you would remove from your properties state
  }, []);

  // Chat handlers
  const handleSendMessage = React.useCallback(async (roomId: string, message: any) => {
    console.log('Sending message:', { roomId, message });
    toast.success('Message sent!');
    // In a real app, you would send this to your backend
  }, []);

  const handleCreateChatRoom = React.useCallback(async (participants: any[], property?: Property, type?: string) => {
    console.log('Creating chat room:', { participants, property, type });
    toast.success('Chat room created!');
    // In a real app, you would create this in your backend and return the room
    return {
      id: `room_${Date.now()}`,
      type: type as any || 'direct',
      participants,
      property,
      unreadCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      archived: false,
      muted: false,
      priority: 'normal' as const,
      tags: []
    };
  }, []);

  const handleArchiveChatRoom = React.useCallback(async (roomId: string) => {
    console.log('Archiving chat room:', roomId);
    toast.success('Chat archived!');
  }, []);

  const handleAssignManager = React.useCallback(async (roomId: string, managerId: string) => {
    console.log('Assigning manager:', { roomId, managerId });
    toast.success('Chat assigned to manager!');
  }, []);

  /**
   * Secure navigation handler with validation
   */
  const handleSecureNavigation = (newState: AppState): void => {
    try {
      if (newState === 'admin' && !SecurityHelpers.validateUserAccess(currentUser, 'manager')) {
        toast.error('Access denied: Insufficient permissions');
        return;
      }

      handleNavigation(newState);
    } catch (error) {
      console.error('❌ Secure navigation error:', error);
      toast.error('Navigation failed');
    }
  };

  // Authentication Flow States
  if (appState === 'splash') {
    return (
      <SplashScreen 
        onComplete={() => {
          setAppState('auth-landing');
          console.log('✨ Splash screen completed');
        }} 
      />
    );
  }

  if (appState === 'auth-landing') {
    return (
      <AuthLanding 
        onNavigate={(state: AppState) => {
          setAppState(state);
          console.log(`🔄 Auth navigation: ${state}`);
        }} 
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
    <div className={`min-h-screen bg-background transition-all duration-500 ${isMobile ? 'mobile-viewport' : ''}`}>
      
      {/* Application Header */}
      <AppHeader 
        currentUser={currentUser}
        appState={appState}
        onNavigation={handleSecureNavigation}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <main className={`transition-all duration-500 min-h-screen ${isMobile ? 'pb-20' : ''}`}>
        {renderMainContent()}
      </main>

      {/* Mobile Navigation (Mobile Only) */}
      {isMobile && currentUser && (
        <SimpleMobileNav 
          currentTab={appState} 
          onTabChange={handleSecureNavigation}
          currentUser={currentUser}
        />
      )}

      {/* Toast Notifications */}
      <Toaster 
        position="bottom-right"
        richColors
        closeButton
      />
    </div>
  );

  /**
   * Renders the main content based on current app state
   */
  function renderMainContent(): JSX.Element {
    // Enhanced Property Details View
    if (selectedProperty) {
      return (
        <React.Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>}>
          <EnhancedPropertyDetailsView
            property={selectedProperty}
            onClose={() => setSelectedProperty(null)}
            onLike={handlePropertyLike}
            onSave={handlePropertySave}
            isLiked={likedProperties.has(selectedProperty.id)}
            isSaved={savedProperties.has(selectedProperty.id)}
            className="z-40"
          />
          
          {/* Enhanced Action Buttons Overlay */}
          <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
            <div className="flex items-center gap-4 bg-white/90 dark:bg-gray-800/90 backdrop-blur-lg rounded-full px-6 py-3 shadow-2xl border">
              <button
                onClick={() => handleContactOwner(selectedProperty)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Contact Owner
              </button>
              
              {selectedProperty.owner.phone && (
                <button
                  onClick={() => window.open(`tel:${selectedProperty.owner.phone}`)}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-full hover:bg-green-700 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  Call
                </button>
              )}

              <button
                onClick={() => handleBookProperty(selectedProperty, {
                  totalAmount: selectedProperty.price || 0,
                  duration: '1 month',
                  dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()
                })}
                className="flex items-center gap-2 px-6 py-2 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors font-semibold"
              >
                <CreditCard className="w-4 h-4" />
                Book Now
              </button>
            </div>
          </div>
        </React.Suspense>
      );
    }

    // Main Application Views
    switch (appState) {
      case 'main':
      case 'marketplace':
        return (
          <>
            <EnhancedMarketplace
              properties={properties}
              onPropertySelect={handlePropertySelect}
              searchFilters={searchFilters}
              onFiltersChange={handleFiltersChange}
              onPropertyLike={handlePropertyLike}
              onPropertySave={handlePropertySave}
              likedProperties={likedProperties}
              savedProperties={savedProperties}
            />
            
            {/* Contact Owner Modal */}
            {showContactModal && selectedOwner && currentUser && (
              <ContactOwnerModal
                isOpen={showContactModal}
                onClose={() => setShowContactModal(false)}
                owner={selectedOwner}
                currentUser={currentUser}
              />
            )}

            {/* Payment Modal */}
            {showPayment && paymentData && (
              <PaystackPayment
                isOpen={showPayment}
                onClose={() => setShowPayment(false)}
                paymentData={paymentData}
                onPaymentSuccess={handlePaymentSuccess}
              />
            )}
          </>
        );

      case 'dashboard':
        if (!currentUser) return <div className="p-8 text-center">Please log in to access dashboard</div>;
        return (
          <SimpleDashboard
            currentUser={currentUser}
            properties={properties}
          />
        );

      case 'admin':
        if (!SecurityHelpers.validateUserAccess(currentUser, 'admin')) {
          return (
            <div className="p-8 text-center">
              <h2 className="text-2xl font-bold text-destructive mb-4">Access Denied</h2>
              <p className="text-muted-foreground mb-6">You don't have permission to access the admin panel.</p>
              <button 
                onClick={() => handleSecureNavigation('main')}
                className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:shadow-lg transition-all"
              >
                Return to Home
              </button>
            </div>
          );
        }
        return <AdminDashboard currentUser={currentUser} />;

      case 'chat':
        if (!currentUser) return <div className="p-8 text-center">Please log in to access chat</div>;
        return (
          <PropertyChatIntegration
            currentUser={currentUser}
            chatRooms={chatRooms}
            onSendMessage={handleSendMessage}
            onCreateRoom={handleCreateChatRoom}
            onArchiveRoom={handleArchiveChatRoom}
            onAssignManager={handleAssignManager}
          />
        );

      case 'property-management':
        if (!SecurityHelpers.validateUserAccess(currentUser, 'host')) {
          return (
            <div className="p-8 text-center">
              <h2 className="text-2xl font-bold text-destructive mb-4">Access Denied</h2>
              <p className="text-muted-foreground mb-6">You don't have permission to manage properties.</p>
              <button 
                onClick={() => handleSecureNavigation('main')}
                className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:shadow-lg transition-all"
              >
                Return to Home
              </button>
            </div>
          );
        }
        return (
          <EnhancedPropertyManagement
            currentUser={currentUser}
            properties={properties.map(property => ({
              ...property,
              status: property.status || 'active',
              views: property.views || 0,
              likes: property.likes || 0,
              saved: property.saved || 0,
              bookings: property.bookings || 0,
              createdAt: property.createdAt || new Date().toISOString(),
              updatedAt: property.updatedAt || new Date().toISOString(),
              ratings: property.ratings || { overall: 0, reviews: 0 },
              performance: property.performance || {
                conversionRate: 0,
                responseRate: 0,
                averageStay: 0,
                revenue: 0
              }
            }))}
            onPropertyCreate={handlePropertyCreate}
            onPropertyUpdate={handlePropertyUpdate}
            onPropertyDelete={handlePropertyDelete}
          />
        );

      case 'property-upload':
        if (!SecurityHelpers.validateUserAccess(currentUser, 'host')) {
          return (
            <div className="p-8 text-center">
              <h2 className="text-2xl font-bold text-destructive mb-4">Access Denied</h2>
              <p className="text-muted-foreground mb-6">You don't have permission to upload properties.</p>
              <button 
                onClick={() => handleSecureNavigation('main')}
                className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:shadow-lg transition-all"
              >
                Return to Home
              </button>
            </div>
          );
        }
        return (
          <div className="min-h-screen bg-background p-4">
            <PropertyUploadManager
              currentUser={currentUser}
              onPropertySaved={(property) => {
                handlePropertyCreate(property);
                handleSecureNavigation('property-management');
              }}
              onClose={() => handleSecureNavigation('property-management')}
            />
          </div>
        );

      case 'demo':
        return <PropertyHubDemo />;

      case 'profile-settings':
        if (!currentUser) return <div className="p-8 text-center">Please log in to access profile settings</div>;
        return (
          <ProfileSettings 
            currentUser={currentUser} 
            onUserUpdate={(updatedUser) => {
              // Update the user state in the app
              console.log('User updated:', updatedUser);
              toast.success('Profile updated successfully');
              // In a real app, you might want to update the currentUser state here
            }} 
          />
        );

      default:
        console.warn('⚠️ Unknown app state:', appState);
        return (
          <div className="min-h-screen bg-background flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-2xl font-semibold mb-2">Unknown State</h2>
              <p className="text-muted-foreground mb-4">
                App state "{appState}" is not recognized
              </p>
              <button 
                onClick={() => handleSecureNavigation('main')}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-md"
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
  React.useEffect(() => {
    console.log('🏠 PropertyHub Enhanced App mounted');
    console.log('📱 User Agent:', navigator.userAgent);
    console.log('🌐 Current URL:', window.location.href);
    console.log('✨ Features: Search, Filters, Contact, Payment');
  }, []);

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