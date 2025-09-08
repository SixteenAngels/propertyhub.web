/**
 * PropertyHub Mobile - React Native with Expo SDK 53
 * 
 * Features:
 * - Native mobile interface
 * - Real-time chat with WebSocket
 * - Property marketplace with search
 * - Paystack payment integration
 * - Push notifications
 * - Offline support
 * 
 * @author PropertyHub Team
 * @version 3.0.0
 */

import 'react-native-url-polyfill/auto';
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Platform,
  Alert,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
  Dimensions,
  Image,
  TouchableOpacity,
  TextInput,
  Modal,
  FlatList,
  Pressable,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Ionicons, MaterialIcons, Feather } from '@expo/vector-icons';

// Types
interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'host' | 'manager' | 'admin';
  avatar?: string;
  phone?: string;
  verified?: boolean;
  location?: string;
}

interface Property {
  id: string;
  title: string;
  description: string;
  price?: number;
  originalPrice?: number;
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
    avatar?: string;
    verified: boolean;
    rating: number;
    responseTime: number;
    phone?: string;
    email?: string;
  };
  featured: boolean;
  verified: boolean;
  instantBook: boolean;
  petFriendly: boolean;
  ratings: {
    overall: number;
    reviews: number;
  };
}

interface ChatRoom {
  id: string;
  type: 'property-inquiry' | 'direct';
  participants: User[];
  property?: Property;
  lastMessage?: {
    id: string;
    content: string;
    timestamp: string;
    senderId: string;
    senderName: string;
  };
  unreadCount: number;
}

type AppState = 'splash' | 'auth' | 'main';

// Mock Data
const mockProperties: Property[] = [
  {
    id: '1',
    title: 'Modern 3-Bedroom Apartment in East Legon',
    description: 'Beautiful modern apartment with amazing city views, fully furnished with contemporary amenities.',
    price: 2500,
    originalPrice: 3000,
    currency: 'GHS',
    images: ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400'],
    location: 'East Legon, Accra',
    type: 'Apartment',
    category: 'Rental',
    bedrooms: 3,
    bathrooms: 2,
    area: 120,
    amenities: ['WiFi', 'Parking', 'Pool', 'Gym'],
    features: ['Air Conditioning', 'Security', 'Furnished'],
    owner: {
      id: 'owner1',
      name: 'John Doe',
      verified: true,
      rating: 4.8,
      responseTime: 15,
      phone: '+233501234567',
      email: 'john@example.com'
    },
    featured: true,
    verified: true,
    instantBook: true,
    petFriendly: false,
    ratings: {
      overall: 4.8,
      reviews: 23
    }
  },
  {
    id: '2',
    title: 'Cozy 2-Bedroom House in Tema',
    description: 'Perfect family home with garden, close to schools and shopping centers.',
    price: 1800,
    currency: 'GHS',
    images: ['https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=400'],
    location: 'Tema, Greater Accra',
    type: 'House',
    category: 'Rental',
    bedrooms: 2,
    bathrooms: 1,
    area: 90,
    amenities: ['Garden', 'Parking', 'Security'],
    features: ['Furnished', 'Pet Friendly'],
    owner: {
      id: 'owner2',
      name: 'Sarah Wilson',
      verified: true,
      rating: 4.6,
      responseTime: 30,
      phone: '+233507654321',
      email: 'sarah@example.com'
    },
    featured: false,
    verified: true,
    instantBook: false,
    petFriendly: true,
    ratings: {
      overall: 4.6,
      reviews: 15
    }
  }
];

const mockUser: User = {
  id: 'user1',
  name: 'Mobile User',
  email: 'mobile@propertyhub.com',
  role: 'user',
  verified: true
};

// Notification Configuration
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Theme
const theme = {
  colors: {
    primary: '#030213',
    primaryLight: '#1e40af',
    background: '#ffffff',
    surface: '#f8fafc',
    text: '#0f172a',
    textSecondary: '#64748b',
    border: '#e2e8f0',
    success: '#22c55e',
    warning: '#f59e0b',
    error: '#ef4444',
    white: '#ffffff',
    black: '#000000',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
  },
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
  },
};

// Utility Functions
const formatPrice = (price: number, currency: string = 'GHS') => {
  return `${currency} ${price.toLocaleString()}`;
};

const truncateText = (text: string, maxLength: number) => {
  return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
};

// Components

// Splash Screen Component
const SplashScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  React.useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <View style={styles.splashContainer}>
      <View style={styles.logoContainer}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>PH</Text>
        </View>
        <Text style={styles.appName}>PropertyHub</Text>
        <Text style={styles.tagline}>Find Your Perfect Property</Text>
      </View>
      <ActivityIndicator size="large" color={theme.colors.primary} style={styles.loadingIndicator} />
    </View>
  );
};

// Authentication Screen
const AuthScreen: React.FC<{ onLogin: (user: User) => void }> = ({ onLogin }) => {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [isLogin, setIsLogin] = React.useState(true);
  const [loading, setLoading] = React.useState(false);

  const handleAuth = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock successful authentication
      const user: User = {
        ...mockUser,
        email: email.toLowerCase(),
        name: isLogin ? 'Returning User' : 'New User'
      };
      
      await AsyncStorage.setItem('propertyhub_user', JSON.stringify(user));
      onLogin(user);
    } catch (error) {
      Alert.alert('Error', 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.authContainer}>
      <ScrollView contentContainerStyle={styles.authContent}>
        <View style={styles.authHeader}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>PH</Text>
          </View>
          <Text style={styles.authTitle}>
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </Text>
          <Text style={styles.authSubtitle}>
            {isLogin ? 'Sign in to continue' : 'Join PropertyHub today'}
          </Text>
        </View>

        <View style={styles.authForm}>
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              style={styles.textInput}
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!loading}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Password</Text>
            <TextInput
              style={styles.textInput}
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              secureTextEntry
              editable={!loading}
            />
          </View>

          <TouchableOpacity
            style={[styles.authButton, loading && styles.authButtonDisabled]}
            onPress={handleAuth}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={theme.colors.white} />
            ) : (
              <Text style={styles.authButtonText}>
                {isLogin ? 'Sign In' : 'Create Account'}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchAuthMode}
            onPress={() => setIsLogin(!isLogin)}
            disabled={loading}
          >
            <Text style={styles.switchAuthText}>
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <Text style={styles.switchAuthLink}>
                {isLogin ? 'Sign Up' : 'Sign In'}
              </Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// Property Card Component
const PropertyCard: React.FC<{
  property: Property;
  onPress: () => void;
  onLike?: () => void;
  isLiked?: boolean;
}> = ({ property, onPress, onLike, isLiked = false }) => {
  return (
    <TouchableOpacity style={styles.propertyCard} onPress={onPress}>
      <View style={styles.propertyImageContainer}>
        {property.images && property.images[0] ? (
          <Image
            source={{ uri: property.images[0] }}
            style={styles.propertyImage}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.propertyImage, styles.propertyImagePlaceholder]}>
            <Ionicons name="home-outline" size={40} color={theme.colors.textSecondary} />
          </View>
        )}
        
        {/* Property badges */}
        <View style={styles.propertyBadges}>
          {property.featured && (
            <View style={[styles.badge, styles.featuredBadge]}>
              <Text style={styles.badgeText}>Featured</Text>
            </View>
          )}
          {property.verified && (
            <View style={[styles.badge, styles.verifiedBadge]}>
              <Ionicons name="checkmark-circle" size={12} color={theme.colors.white} />
              <Text style={styles.badgeText}>Verified</Text>
            </View>
          )}
        </View>

        {/* Like button */}
        {onLike && (
          <TouchableOpacity
            style={styles.likeButton}
            onPress={onLike}
          >
            <Ionicons
              name={isLiked ? "heart" : "heart-outline"}
              size={20}
              color={isLiked ? theme.colors.error : theme.colors.white}
            />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.propertyContent}>
        <View style={styles.propertyHeader}>
          <Text style={styles.propertyTitle} numberOfLines={2}>
            {property.title}
          </Text>
          {property.ratings.overall > 0 && (
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={14} color="#fbbf24" />
              <Text style={styles.ratingText}>{property.ratings.overall}</Text>
            </View>
          )}
        </View>

        <View style={styles.propertyLocation}>
          <Ionicons name="location-outline" size={14} color={theme.colors.textSecondary} />
          <Text style={styles.locationText} numberOfLines={1}>
            {property.location}
          </Text>
        </View>

        <View style={styles.propertyDetails}>
          {property.bedrooms && (
            <View style={styles.detailItem}>
              <Ionicons name="bed-outline" size={14} color={theme.colors.textSecondary} />
              <Text style={styles.detailText}>{property.bedrooms} bed</Text>
            </View>
          )}
          {property.bathrooms && (
            <View style={styles.detailItem}>
              <MaterialIcons name="bathtub" size={14} color={theme.colors.textSecondary} />
              <Text style={styles.detailText}>{property.bathrooms} bath</Text>
            </View>
          )}
          <View style={styles.detailItem}>
            <MaterialIcons name="square-foot" size={14} color={theme.colors.textSecondary} />
            <Text style={styles.detailText}>{property.area} m²</Text>
          </View>
        </View>

        <View style={styles.propertyPricing}>
          <View style={styles.priceContainer}>
            <Text style={styles.currentPrice}>
              {formatPrice(property.price || 0, property.currency)}
            </Text>
            {property.originalPrice && property.originalPrice > (property.price || 0) && (
              <Text style={styles.originalPrice}>
                {formatPrice(property.originalPrice, property.currency)}
              </Text>
            )}
          </View>
          <Text style={styles.priceLabel}>per month</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

// Property Details Modal
const PropertyDetailsModal: React.FC<{
  property: Property | null;
  visible: boolean;
  onClose: () => void;
  onContact: () => void;
  onBook: () => void;
}> = ({ property, visible, onClose, onContact, onBook }) => {
  if (!property) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose} style={styles.modalCloseButton}>
            <Ionicons name="close" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>Property Details</Text>
          <View style={styles.modalHeaderSpacer} />
        </View>

        <ScrollView style={styles.modalContent}>
          {property.images && property.images[0] && (
            <Image
              source={{ uri: property.images[0] }}
              style={styles.modalImage}
              resizeMode="cover"
            />
          )}

          <View style={styles.modalInfo}>
            <Text style={styles.modalPropertyTitle}>{property.title}</Text>
            
            <View style={styles.modalLocation}>
              <Ionicons name="location-outline" size={16} color={theme.colors.textSecondary} />
              <Text style={styles.modalLocationText}>{property.location}</Text>
              {property.ratings.overall > 0 && (
                <View style={styles.modalRating}>
                  <Ionicons name="star" size={16} color="#fbbf24" />
                  <Text style={styles.modalRatingText}>
                    {property.ratings.overall} ({property.ratings.reviews} reviews)
                  </Text>
                </View>
              )}
            </View>

            <Text style={styles.modalDescription}>{property.description}</Text>

            <View style={styles.modalDetailsGrid}>
              {property.bedrooms && (
                <View style={styles.modalDetailItem}>
                  <Ionicons name="bed-outline" size={20} color={theme.colors.primary} />
                  <Text style={styles.modalDetailText}>{property.bedrooms} Bedrooms</Text>
                </View>
              )}
              {property.bathrooms && (
                <View style={styles.modalDetailItem}>
                  <MaterialIcons name="bathtub" size={20} color={theme.colors.primary} />
                  <Text style={styles.modalDetailText}>{property.bathrooms} Bathrooms</Text>
                </View>
              )}
              <View style={styles.modalDetailItem}>
                <MaterialIcons name="square-foot" size={20} color={theme.colors.primary} />
                <Text style={styles.modalDetailText}>{property.area} m²</Text>
              </View>
            </View>

            {property.amenities.length > 0 && (
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Amenities</Text>
                <View style={styles.amenitiesContainer}>
                  {property.amenities.map((amenity, index) => (
                    <View key={index} style={styles.amenityItem}>
                      <Ionicons name="checkmark-circle" size={16} color={theme.colors.success} />
                      <Text style={styles.amenityText}>{amenity}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            <View style={styles.modalSection}>
              <Text style={styles.modalSectionTitle}>Owner</Text>
              <View style={styles.ownerInfo}>
                <View style={styles.ownerAvatar}>
                  <Text style={styles.ownerAvatarText}>
                    {property.owner.name.charAt(0)}
                  </Text>
                </View>
                <View style={styles.ownerDetails}>
                  <View style={styles.ownerNameContainer}>
                    <Text style={styles.ownerName}>{property.owner.name}</Text>
                    {property.owner.verified && (
                      <Ionicons name="checkmark-circle" size={16} color={theme.colors.success} />
                    )}
                  </View>
                  <View style={styles.ownerStats}>
                    <View style={styles.ownerStat}>
                      <Ionicons name="star" size={14} color="#fbbf24" />
                      <Text style={styles.ownerStatText}>{property.owner.rating}</Text>
                    </View>
                    <View style={styles.ownerStat}>
                      <Ionicons name="time-outline" size={14} color={theme.colors.textSecondary} />
                      <Text style={styles.ownerStatText}>~{property.owner.responseTime}min response</Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.modalPricing}>
              <Text style={styles.modalPrice}>
                {formatPrice(property.price || 0, property.currency)}
                <Text style={styles.modalPricePeriod}> per month</Text>
              </Text>
              {property.originalPrice && property.originalPrice > (property.price || 0) && (
                <Text style={styles.modalOriginalPrice}>
                  {formatPrice(property.originalPrice, property.currency)}
                </Text>
              )}
            </View>
          </View>
        </ScrollView>

        <View style={styles.modalActions}>
          <TouchableOpacity style={styles.contactButton} onPress={onContact}>
            <Ionicons name="chatbubble-outline" size={20} color={theme.colors.white} />
            <Text style={styles.contactButtonText}>Contact Owner</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.bookButton} onPress={onBook}>
            <Ionicons name="card-outline" size={20} color={theme.colors.white} />
            <Text style={styles.bookButtonText}>Book Now</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

// Home Screen
const HomeScreen: React.FC<{
  properties: Property[];
  onPropertySelect: (property: Property) => void;
  likedProperties: Set<string>;
  onPropertyLike: (id: string) => void;
}> = ({ properties, onPropertySelect, likedProperties, onPropertyLike }) => {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [refreshing, setRefreshing] = React.useState(false);

  const filteredProperties = React.useMemo(() => {
    if (!searchQuery.trim()) return properties;
    
    return properties.filter(property =>
      property.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      property.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      property.type.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [properties, searchQuery]);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    // Simulate API refresh
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  const renderProperty = ({ item }: { item: Property }) => (
    <PropertyCard
      property={item}
      onPress={() => onPropertySelect(item)}
      onLike={() => onPropertyLike(item.id)}
      isLiked={likedProperties.has(item.id)}
    />
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.homeHeader}>
        <Text style={styles.homeTitle}>Find Your Perfect Property</Text>
        <Text style={styles.homeSubtitle}>
          Discover {filteredProperties.length} verified properties across Ghana
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search-outline" size={20} color={theme.colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search properties, locations..."
            placeholderTextColor={theme.colors.textSecondary}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={filteredProperties}
        renderItem={renderProperty}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.propertiesList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <Ionicons name="home-outline" size={64} color={theme.colors.textSecondary} />
            <Text style={styles.emptyStateTitle}>No properties found</Text>
            <Text style={styles.emptyStateText}>
              {searchQuery ? 'Try adjusting your search terms' : 'Properties will appear here'}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
};

// Chat Screen
const ChatScreen: React.FC<{ user: User }> = ({ user }) => {
  const [chatRooms] = React.useState<ChatRoom[]>([
    {
      id: 'room1',
      type: 'property-inquiry',
      participants: [
        user,
        { id: 'owner1', name: 'John Doe', email: 'john@example.com', role: 'host' }
      ],
      property: mockProperties[0],
      lastMessage: {
        id: 'msg1',
        content: 'Is this property still available?',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        senderId: user.id,
        senderName: user.name
      },
      unreadCount: 0
    }
  ]);

  const renderChatRoom = ({ item }: { item: ChatRoom }) => (
    <TouchableOpacity style={styles.chatRoomItem}>
      <View style={styles.chatAvatar}>
        <Text style={styles.chatAvatarText}>
          {item.participants.find(p => p.id !== user.id)?.name.charAt(0) || 'U'}
        </Text>
      </View>
      <View style={styles.chatRoomContent}>
        <View style={styles.chatRoomHeader}>
          <Text style={styles.chatRoomName}>
            {item.participants.find(p => p.id !== user.id)?.name || 'Unknown'}
          </Text>
          <Text style={styles.chatRoomTime}>
            {item.lastMessage ? new Date(item.lastMessage.timestamp).toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit'
            }) : ''}
          </Text>
        </View>
        {item.property && (
          <Text style={styles.chatPropertyTitle} numberOfLines={1}>
            Re: {item.property.title}
          </Text>
        )}
        <Text style={styles.chatLastMessage} numberOfLines={2}>
          {item.lastMessage?.content || 'No messages yet'}
        </Text>
      </View>
      {item.unreadCount > 0 && (
        <View style={styles.unreadBadge}>
          <Text style={styles.unreadBadgeText}>{item.unreadCount}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.chatHeader}>
        <Text style={styles.chatHeaderTitle}>Messages</Text>
      </View>
      
      <FlatList
        data={chatRooms}
        renderItem={renderChatRoom}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => (
          <View style={styles.emptyChatState}>
            <Ionicons name="chatbubbles-outline" size={64} color={theme.colors.textSecondary} />
            <Text style={styles.emptyStateTitle}>No conversations yet</Text>
            <Text style={styles.emptyStateText}>
              Start browsing properties to connect with owners
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
};

// Dashboard Screen
const DashboardScreen: React.FC<{ user: User }> = ({ user }) => {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.dashboardContent}>
        <View style={styles.dashboardHeader}>
          <Text style={styles.dashboardTitle}>Dashboard</Text>
          <View style={styles.userProfile}>
            <View style={styles.userAvatar}>
              <Text style={styles.userAvatarText}>{user.name.charAt(0)}</Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user.name}</Text>
              <Text style={styles.userEmail}>{user.email}</Text>
              <Text style={styles.userRole}>{user.role.charAt(0).toUpperCase() + user.role.slice(1)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Properties Viewed</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Saved Properties</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Messages</Text>
          </View>
        </View>

        <View style={styles.quickActions}>
          <Text style={styles.quickActionsTitle}>Quick Actions</Text>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="heart-outline" size={20} color={theme.colors.primary} />
            <Text style={styles.actionButtonText}>View Favorites</Text>
            <Ionicons name="chevron-forward" size={16} color={theme.colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="bookmark-outline" size={20} color={theme.colors.primary} />
            <Text style={styles.actionButtonText}>Saved Searches</Text>
            <Ionicons name="chevron-forward" size={16} color={theme.colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="settings-outline" size={20} color={theme.colors.primary} />
            <Text style={styles.actionButtonText}>Account Settings</Text>
            <Ionicons name="chevron-forward" size={16} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// Bottom Tab Navigator
const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const MainTabNavigator: React.FC<{
  user: User;
  properties: Property[];
  onPropertySelect: (property: Property) => void;
  likedProperties: Set<string>;
  onPropertyLike: (id: string) => void;
}> = ({ user, properties, onPropertySelect, likedProperties, onPropertyLike }) => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: any;

          switch (route.name) {
            case 'Home':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'Chat':
              iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
              break;
            case 'Dashboard':
              iconName = focused ? 'person' : 'person-outline';
              break;
            default:
              iconName = 'home-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.colors.white,
          borderTopWidth: 1,
          borderTopColor: theme.colors.border,
          paddingBottom: Platform.OS === 'ios' ? 20 : 5,
          height: Platform.OS === 'ios' ? 85 : 60,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home">
        {() => (
          <HomeScreen
            properties={properties}
            onPropertySelect={onPropertySelect}
            likedProperties={likedProperties}
            onPropertyLike={onPropertyLike}
          />
        )}
      </Tab.Screen>
      <Tab.Screen name="Chat">
        {() => <ChatScreen user={user} />}
      </Tab.Screen>
      <Tab.Screen name="Dashboard">
        {() => <DashboardScreen user={user} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

// Main App Component
export default function App() {
  const [appState, setAppState] = React.useState<AppState>('splash');
  const [currentUser, setCurrentUser] = React.useState<User | null>(null);
  const [properties] = React.useState<Property[]>(mockProperties);
  const [selectedProperty, setSelectedProperty] = React.useState<Property | null>(null);
  const [likedProperties, setLikedProperties] = React.useState<Set<string>>(new Set());

  // Initialize app and check for stored user
  React.useEffect(() => {
    const initializeApp = async () => {
      try {
        // Check for stored user
        const storedUser = await AsyncStorage.getItem('propertyhub_user');
        if (storedUser) {
          const user = JSON.parse(storedUser);
          setCurrentUser(user);
          setAppState('main');
        } else {
          setAppState('auth');
        }

        // Check for stored liked properties
        const storedLikes = await AsyncStorage.getItem('propertyhub_liked_properties');
        if (storedLikes) {
          setLikedProperties(new Set(JSON.parse(storedLikes)));
        }

        // Configure notifications
        if (Device.isDevice) {
          const { status: existingStatus } = await Notifications.getPermissionsAsync();
          let finalStatus = existingStatus;
          
          if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
          }
          
          if (finalStatus !== 'granted') {
            console.log('Failed to get push token for push notification!');
          }
        }
      } catch (error) {
        console.error('Failed to initialize app:', error);
        setAppState('auth');
      }
    };

    const timer = setTimeout(initializeApp, 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = async (user: User) => {
    try {
      await AsyncStorage.setItem('propertyhub_user', JSON.stringify(user));
      setCurrentUser(user);
      setAppState('main');
    } catch (error) {
      console.error('Failed to save user:', error);
      Alert.alert('Error', 'Failed to save user data');
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('propertyhub_user');
      setCurrentUser(null);
      setAppState('auth');
    } catch (error) {
      console.error('Failed to logout:', error);
    }
  };

  const handlePropertyLike = React.useCallback(async (propertyId: string) => {
    setLikedProperties(prev => {
      const newSet = new Set(prev);
      if (newSet.has(propertyId)) {
        newSet.delete(propertyId);
      } else {
        newSet.add(propertyId);
      }
      
      // Save to AsyncStorage
      AsyncStorage.setItem('propertyhub_liked_properties', JSON.stringify([...newSet]))
        .catch(error => console.error('Failed to save liked properties:', error));
      
      return newSet;
    });
  }, []);

  const handlePropertySelect = (property: Property) => {
    setSelectedProperty(property);
  };

  const handleContactOwner = () => {
    Alert.alert(
      'Contact Owner',
      `Would you like to contact ${selectedProperty?.owner.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Message', onPress: () => console.log('Open chat') },
        { text: 'Call', onPress: () => console.log('Call owner') },
      ]
    );
  };

  const handleBookProperty = () => {
    Alert.alert(
      'Book Property',
      `Book ${selectedProperty?.title} for ${formatPrice(selectedProperty?.price || 0, selectedProperty?.currency)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Book Now', onPress: () => console.log('Process payment') },
      ]
    );
  };

  // Render based on app state
  if (appState === 'splash') {
    return <SplashScreen onComplete={() => {}} />;
  }

  if (appState === 'auth') {
    return <AuthScreen onLogin={handleLogin} />;
  }

  if (!currentUser) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  return (
    <>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={theme.colors.background}
        translucent={false}
      />
      <NavigationContainer>
        <MainTabNavigator
          user={currentUser}
          properties={properties}
          onPropertySelect={handlePropertySelect}
          likedProperties={likedProperties}
          onPropertyLike={handlePropertyLike}
        />
      </NavigationContainer>

      <PropertyDetailsModal
        property={selectedProperty}
        visible={!!selectedProperty}
        onClose={() => setSelectedProperty(null)}
        onContact={handleContactOwner}
        onBook={handleBookProperty}
      />
    </>
  );
}

// Styles
const styles = StyleSheet.create({
  // Splash Screen
  splashContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  logo: {
    width: 80,
    height: 80,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.xl,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  logoText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.xxl,
    fontWeight: 'bold',
  },
  appName: {
    fontSize: theme.fontSize.xxl,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  tagline: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
  },
  loadingIndicator: {
    marginTop: theme.spacing.xl,
  },

  // Auth Screen
  authContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  authContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: theme.spacing.lg,
  },
  authHeader: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  authTitle: {
    fontSize: theme.fontSize.xxl,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  authSubtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
  },
  authForm: {
    width: '100%',
  },
  inputContainer: {
    marginBottom: theme.spacing.lg,
  },
  inputLabel: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  textInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    fontSize: theme.fontSize.md,
    backgroundColor: theme.colors.surface,
  },
  authButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  authButtonDisabled: {
    opacity: 0.7,
  },
  authButtonText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.md,
    fontWeight: '600',
  },
  switchAuthMode: {
    alignItems: 'center',
  },
  switchAuthText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
  },
  switchAuthLink: {
    color: theme.colors.primary,
    fontWeight: '600',
  },

  // Common
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },

  // Home Screen
  homeHeader: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  homeTitle: {
    fontSize: theme.fontSize.xxl,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  homeSubtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
  },

  // Search
  searchContainer: {
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  searchInput: {
    flex: 1,
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    marginLeft: theme.spacing.sm,
  },

  // Property List
  propertiesList: {
    padding: theme.spacing.lg,
    paddingTop: 0,
  },

  // Property Card
  propertyCard: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.lg,
    shadowColor: theme.colors.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  propertyImageContainer: {
    position: 'relative',
    borderTopLeftRadius: theme.borderRadius.lg,
    borderTopRightRadius: theme.borderRadius.lg,
    overflow: 'hidden',
  },
  propertyImage: {
    width: '100%',
    height: 200,
  },
  propertyImagePlaceholder: {
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  propertyBadges: {
    position: 'absolute',
    top: theme.spacing.sm,
    left: theme.spacing.sm,
    flexDirection: 'row',
    gap: theme.spacing.xs,
  },
  badge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  featuredBadge: {
    backgroundColor: '#fbbf24',
  },
  verifiedBadge: {
    backgroundColor: theme.colors.success,
  },
  badgeText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.xs,
    fontWeight: '600',
    marginLeft: 2,
  },
  likeButton: {
    position: 'absolute',
    top: theme.spacing.sm,
    right: theme.spacing.sm,
    width: 36,
    height: 36,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  propertyContent: {
    padding: theme.spacing.md,
  },
  propertyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  propertyTitle: {
    flex: 1,
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: theme.colors.text,
    marginRight: theme.spacing.sm,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.text,
    marginLeft: 2,
  },
  propertyLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  locationText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    marginLeft: 4,
    flex: 1,
  },
  propertyDetails: {
    flexDirection: 'row',
    marginBottom: theme.spacing.md,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  detailText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    marginLeft: 4,
  },
  propertyPricing: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currentPrice: {
    fontSize: theme.fontSize.xl,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  originalPrice: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    textDecorationLine: 'line-through',
    marginLeft: theme.spacing.sm,
  },
  priceLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },

  // Property Details Modal
  modalContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalCloseButton: {
    padding: theme.spacing.xs,
  },
  modalTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: theme.colors.text,
  },
  modalHeaderSpacer: {
    width: 40,
  },
  modalContent: {
    flex: 1,
  },
  modalImage: {
    width: '100%',
    height: 300,
  },
  modalInfo: {
    padding: theme.spacing.lg,
  },
  modalPropertyTitle: {
    fontSize: theme.fontSize.xxl,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  modalLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  modalLocationText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    marginLeft: 4,
    flex: 1,
  },
  modalRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalRatingText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    marginLeft: 4,
  },
  modalDescription: {
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    lineHeight: 24,
    marginBottom: theme.spacing.lg,
  },
  modalDetailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: theme.spacing.lg,
  },
  modalDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '50%',
    marginBottom: theme.spacing.sm,
  },
  modalDetailText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    marginLeft: theme.spacing.sm,
  },
  modalSection: {
    marginBottom: theme.spacing.lg,
  },
  modalSectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  amenitiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  amenityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '50%',
    marginBottom: theme.spacing.sm,
  },
  amenityText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    marginLeft: theme.spacing.sm,
  },
  ownerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ownerAvatar: {
    width: 48,
    height: 48,
    backgroundColor: theme.colors.primary,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  ownerAvatarText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.lg,
    fontWeight: 'bold',
  },
  ownerDetails: {
    flex: 1,
  },
  ownerNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  ownerName: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: theme.colors.text,
    marginRight: theme.spacing.sm,
  },
  ownerStats: {
    flexDirection: 'row',
  },
  ownerStat: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  ownerStatText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    marginLeft: 4,
  },
  modalPricing: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.md,
  },
  modalPrice: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  modalPricePeriod: {
    fontSize: theme.fontSize.md,
    fontWeight: 'normal',
    color: theme.colors.textSecondary,
  },
  modalOriginalPrice: {
    fontSize: theme.fontSize.lg,
    color: theme.colors.textSecondary,
    textDecorationLine: 'line-through',
    marginTop: 4,
  },
  modalActions: {
    flexDirection: 'row',
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  contactButton: {
    flex: 1,
    backgroundColor: theme.colors.primaryLight,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactButtonText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    marginLeft: theme.spacing.sm,
  },
  bookButton: {
    flex: 1,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookButtonText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    marginLeft: theme.spacing.sm,
  },

  // Chat Screen
  chatHeader: {
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  chatHeaderTitle: {
    fontSize: theme.fontSize.xxl,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  chatRoomItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  chatAvatar: {
    width: 48,
    height: 48,
    backgroundColor: theme.colors.primary,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  chatAvatarText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.lg,
    fontWeight: 'bold',
  },
  chatRoomContent: {
    flex: 1,
  },
  chatRoomHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  chatRoomName: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: theme.colors.text,
  },
  chatRoomTime: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  chatPropertyTitle: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.primary,
    marginBottom: 4,
  },
  chatLastMessage: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
  },
  unreadBadge: {
    backgroundColor: theme.colors.error,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  unreadBadgeText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.xs,
    fontWeight: 'bold',
  },

  // Dashboard Screen
  dashboardContent: {
    padding: theme.spacing.lg,
  },
  dashboardHeader: {
    marginBottom: theme.spacing.xl,
  },
  dashboardTitle: {
    fontSize: theme.fontSize.xxl,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.lg,
  },
  userProfile: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: theme.colors.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  userAvatar: {
    width: 60,
    height: 60,
    backgroundColor: theme.colors.primary,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  userAvatarText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.xxl,
    fontWeight: 'bold',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  userRole: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.primary,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  statsContainer: {
    flexDirection: 'row',
    marginBottom: theme.spacing.xl,
    gap: theme.spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    alignItems: 'center',
    shadowColor: theme.colors.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: theme.spacing.xs,
  },
  statLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  quickActions: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    shadowColor: theme.colors.black,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  quickActionsTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  actionButtonText: {
    flex: 1,
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    marginLeft: theme.spacing.md,
  },

  // Empty States
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.xl * 2,
  },
  emptyChatState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.xl * 2,
    paddingHorizontal: theme.spacing.lg,
  },
  emptyStateTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: '600',
    color: theme.colors.text,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.sm,
  },
  emptyStateText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});