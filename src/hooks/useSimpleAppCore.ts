/**
 * Simple App Core Hook
 * 
 * Simplified version without complex dependencies
 */

import { useState, useCallback } from 'react';
import { toast } from 'sonner@2.0.3';

// Simple local types
interface SimpleUser {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'host' | 'manager' | 'admin';
}

interface SimpleProperty {
  id: string;
  title: string;
  description: string;
  price?: number;
  currency?: string;
  images?: string[];
  location?: string;
}

type SimpleAppState = 'splash' | 'auth-landing' | 'login' | 'signup' | 'main' | 'marketplace' | 'dashboard' | 'chat' | 'admin' | 'demo';

// Enhanced mock data
const mockProperties: any[] = [
  {
    id: '1',
    title: 'Modern Downtown Apartment',
    description: 'Luxurious 3-bedroom apartment in the heart of the city with stunning views and modern amenities. Perfect for professionals and small families.',
    price: 2500,
    originalPrice: 2800,
    currency: 'GHS',
    location: 'Downtown, Accra',
    coordinates: { lat: 5.6037, lng: -0.1870 },
    type: 'apartment',
    category: 'rent',
    bedrooms: 3,
    bathrooms: 2,
    area: 120,
    images: [
      'https://images.unsplash.com/photo-1594873604892-b599f847e859?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBhcGFydG1lbnQlMjBpbnRlcmlvcnxlbnwxfHx8fDE3NTYzNzMzNzV8MA&ixlib=rb-4.1.0&q=80&w=1080',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?ixlib=rb-4.0.3&w=800',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?ixlib=rb-4.0.3&w=800'
    ],
    amenities: ['WiFi', 'Parking', 'Security', 'Generator', 'Swimming Pool', 'Gym'],
    features: ['Balcony', 'City View', 'Modern Kitchen', 'Air Conditioning'],
    owner: {
      id: 'owner-1',
      name: 'Samuel Owusu',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&w=100',
      verified: true,
      rating: 4.8,
      responseTime: 15,
      joinedAt: '2020-03-15',
      languages: ['English', 'Twi'],
      totalProperties: 12,
      phone: '+233241234567',
      email: 'samuel.owusu@example.com'
    },
    status: 'available',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-20',
    views: 284,
    likes: 42,
    saved: 18,
    bookings: 8,
    featured: true,
    verified: true,
    instantBook: true,
    selfCheckIn: true,
    petFriendly: false,
    smokingAllowed: false,
    partiesAllowed: false,
    virtualTour: 'https://example.com/tour-1',
    availability: {
      calendar: {},
      checkInTime: '3:00 PM',
      checkOutTime: '11:00 AM',
      minimumStay: 1,
      maximumStay: 365
    },
    pricing: {
      basePrice: 2500,
      weeklyDiscount: 10,
      monthlyDiscount: 20,
      cleaningFee: 100,
      securityDeposit: 500,
      extraGuestFee: 50,
      maxGuests: 6
    },
    policies: {
      cancellation: 'flexible',
      houseRules: ['No smoking', 'No parties', 'Quiet hours after 10 PM'],
      safetyFeatures: ['Smoke detector', 'Fire extinguisher', 'Security cameras']
    },
    nearby: {
      schools: 3,
      hospitals: 2,
      shopping: 5,
      transport: 4,
      restaurants: 8,
      attractions: 3
    },
    ratings: {
      overall: 4.8,
      cleanliness: 4.9,
      accuracy: 4.7,
      checkIn: 4.8,
      communication: 4.9,
      location: 4.6,
      value: 4.5,
      reviews: 24
    },
    performance: {
      conversionRate: 12.5,
      responseRate: 95,
      averageStay: 7,
      revenue: 300000
    }
  },
  {
    id: '2',
    title: 'Spacious Family Home',
    description: 'Beautiful 4-bedroom house with garden and parking. Ideal for families looking for a comfortable living space in a quiet neighborhood.',
    price: 4500,
    originalPrice: 5000,
    currency: 'GHS',
    location: 'East Legon, Accra',
    coordinates: { lat: 5.6500, lng: -0.1300 },
    type: 'house',
    category: 'rent',
    bedrooms: 4,
    bathrooms: 3,
    area: 220,
    images: [
      'https://images.unsplash.com/photo-1712806375405-c666c772ea75?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBob3VzZSUyMGV4dGVyaW9yfGVufDF8fHx8MTc1NjM2Mjk0NHww&ixlib=rb-4.1.0&q=80&w=1080',
      'https://images.unsplash.com/photo-1505843513577-22bb7d21e455?ixlib=rb-4.0.3&w=800',
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?ixlib=rb-4.0.3&w=800'
    ],
    amenities: ['WiFi', 'Parking', 'Security', 'Garden', 'Kitchen'],
    features: ['Private Garden', 'Garage', 'Master Suite', 'Study Room'],
    owner: {
      id: 'owner-2',
      name: 'Grace Mensah',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b47c?ixlib=rb-4.0.3&w=100',
      verified: true,
      rating: 4.9,
      responseTime: 8,
      joinedAt: '2019-08-22',
      languages: ['English', 'Ga'],
      totalProperties: 6,
      phone: '+233209876543',
      email: 'grace.mensah@example.com'
    },
    status: 'available',
    createdAt: '2024-01-10',
    updatedAt: '2024-01-18',
    views: 156,
    likes: 28,
    saved: 15,
    bookings: 3,
    featured: false,
    verified: true,
    instantBook: false,
    selfCheckIn: false,
    petFriendly: true,
    smokingAllowed: false,
    partiesAllowed: true,
    availability: {
      calendar: {},
      checkInTime: '2:00 PM',
      checkOutTime: '12:00 PM',
      minimumStay: 30,
      maximumStay: 365
    },
    pricing: {
      basePrice: 4500,
      weeklyDiscount: 5,
      monthlyDiscount: 15,
      cleaningFee: 150,
      securityDeposit: 1000,
      extraGuestFee: 75,
      maxGuests: 8
    },
    policies: {
      cancellation: 'moderate',
      houseRules: ['No smoking indoors', 'Pets allowed with deposit', 'Keep garden tidy'],
      safetyFeatures: ['Smoke detector', 'Security system', 'First aid kit']
    },
    nearby: {
      schools: 5,
      hospitals: 1,
      shopping: 3,
      transport: 2,
      restaurants: 6,
      attractions: 2
    },
    ratings: {
      overall: 4.9,
      cleanliness: 5.0,
      accuracy: 4.8,
      checkIn: 4.9,
      communication: 5.0,
      location: 4.7,
      value: 4.8,
      reviews: 16
    },
    performance: {
      conversionRate: 8.2,
      responseRate: 98,
      averageStay: 45,
      revenue: 540000
    }
  },
  {
    id: '3',
    title: 'Commercial Office Space',
    description: 'Prime office location in business district with modern facilities and excellent connectivity. Perfect for startups and established businesses.',
    price: 3200,
    currency: 'GHS',
    location: 'Osu, Accra',
    coordinates: { lat: 5.5500, lng: -0.1800 },
    type: 'office',
    category: 'lease',
    bedrooms: 0,
    bathrooms: 2,
    area: 180,
    images: [
      'https://images.unsplash.com/photo-1675434301763-594b4d0c5819?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvZmZpY2UlMjBzcGFjZSUyMGJ1c2luZXNzfGVufDF8fHx8MTc1NjQ1MTE4NXww&ixlib=rb-4.1.0&q=80&w=1080',
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?ixlib=rb-4.0.3&w=800',
      'https://images.unsplash.com/photo-1541746972996-4e0b0f93e586?ixlib=rb-4.0.3&w=800'
    ],
    amenities: ['WiFi', 'Parking', 'Security', 'Generator', 'Elevator'],
    features: ['Conference Room', 'Reception Area', 'Kitchen', 'Storage'],
    owner: {
      id: 'owner-3',
      name: 'Kwame Asante',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&w=100',
      verified: true,
      rating: 4.6,
      responseTime: 20,
      joinedAt: '2021-01-10',
      languages: ['English'],
      totalProperties: 8,
      phone: '+233246789012',
      email: 'kwame.asante@example.com'
    },
    status: 'available',
    createdAt: '2024-01-05',
    updatedAt: '2024-01-15',
    views: 98,
    likes: 12,
    saved: 8,
    bookings: 2,
    featured: false,
    verified: true,
    instantBook: true,
    selfCheckIn: true,
    petFriendly: false,
    smokingAllowed: false,
    partiesAllowed: false,
    availability: {
      calendar: {},
      checkInTime: '8:00 AM',
      checkOutTime: '6:00 PM',
      minimumStay: 180,
      maximumStay: 1095
    },
    pricing: {
      basePrice: 3200,
      weeklyDiscount: 0,
      monthlyDiscount: 10,
      cleaningFee: 200,
      securityDeposit: 3200,
      extraGuestFee: 0,
      maxGuests: 20
    },
    policies: {
      cancellation: 'strict',
      houseRules: ['Business use only', 'No overnight stays', 'Maintain professional environment'],
      safetyFeatures: ['Fire alarm', 'Emergency exits', 'Security cameras']
    },
    nearby: {
      schools: 2,
      hospitals: 3,
      shopping: 8,
      transport: 6,
      restaurants: 12,
      attractions: 5
    },
    ratings: {
      overall: 4.6,
      cleanliness: 4.7,
      accuracy: 4.8,
      checkIn: 4.5,
      communication: 4.6,
      location: 4.9,
      value: 4.3,
      reviews: 8
    },
    performance: {
      conversionRate: 5.8,
      responseRate: 89,
      averageStay: 365,
      revenue: 192000
    }
  }
];

export const useSimpleAppCore = () => {
  // Initialize state with safe defaults
  const [appState, setAppState] = useState<SimpleAppState>('splash');
  const [currentUser, setCurrentUser] = useState<SimpleUser | null>(null);
  const [properties] = useState<SimpleProperty[]>(mockProperties);
  const [selectedProperty, setSelectedProperty] = useState<SimpleProperty | null>(null);

  const handleLogin = useCallback((userData: { name: string; email: string; role?: string }) => {
    try {
      const user: SimpleUser = {
        id: Date.now().toString(),
        name: userData.name,
        email: userData.email,
        role: (userData.role as SimpleUser['role']) || 'user'
      };
      
      setCurrentUser(user);
      setAppState('main');
      toast.success(`Welcome back, ${user.name}! 🎉`);
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Login failed');
    }
  }, []);

  const handleLogout = useCallback(() => {
    try {
      setCurrentUser(null);
      setAppState('auth-landing');
      setSelectedProperty(null);
      toast.info('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Logout failed');
    }
  }, []);

  const handlePropertySelect = useCallback((property: SimpleProperty) => {
    try {
      setSelectedProperty(property);
    } catch (error) {
      console.error('Property selection error:', error);
      toast.error('Failed to select property');
    }
  }, []);

  const handleNavigation = useCallback((newState: SimpleAppState) => {
    try {
      setAppState(newState);
      setSelectedProperty(null);
    } catch (error) {
      console.error('Navigation error:', error);
      toast.error('Navigation failed');
    }
  }, []);

  return {
    // State
    appState,
    setAppState,
    currentUser,
    properties,
    selectedProperty,
    setSelectedProperty,
    
    // Handlers
    handleLogin,
    handleLogout,
    handlePropertySelect,
    handleNavigation
  };
};

export default useSimpleAppCore;