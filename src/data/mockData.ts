import { User, Property } from '../types';

// Chat-related interfaces for enhanced messaging
interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  content: string;
  timestamp: string;
  type: 'text' | 'image' | 'file' | 'system' | 'property-inquiry';
  status: 'sending' | 'sent' | 'delivered' | 'read';
  attachments?: {
    type: string;
    url: string;
    name: string;
  }[];
  propertyContext?: {
    propertyId: string;
    propertyTitle: string;
    propertyImage?: string;
  };
}

interface ChatRoom {
  id: string;
  type: 'direct' | 'property-inquiry' | 'support' | 'group';
  participants: any[];
  property?: any;
  lastMessage?: ChatMessage;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
  archived: boolean;
  muted: boolean;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  tags: string[];
  assignedTo?: string;
}

// Additional interfaces for mock data
interface Transaction {
  id: string;
  propertyId: string;
  propertyTitle: string;
  userId: string;
  userName: string;
  type: 'rent' | 'buy' | 'lease';
  amount: number;
  date: string;
  status: 'completed' | 'pending' | 'cancelled';
  paymentMethod: string;
  duration?: string;
  startDate?: string;
  endDate?: string;
}

interface UserPreferences {
  theme: 'light' | 'dark' | 'blue' | 'green' | 'purple' | 'orange';
  notifications: boolean;
  emailUpdates: boolean;
  currency: 'USD' | 'GHS' | 'EUR';
  language: 'en' | 'fr' | 'tw' | 'ga';
  privacy: PrivacySettings;
}

interface PrivacySettings {
  profileVisibility: 'public' | 'private';
  showEmail: boolean;
  showPhone: boolean;
  allowDataCollection: boolean;
  allowMarketing: boolean;
  allowAnalytics: boolean;
  twoFactorEnabled: boolean;
}

interface UserSubscription {
  plan: 'free' | 'basic' | 'premium' | 'enterprise';
  status: 'active' | 'inactive' | 'cancelled';
  startDate: string;
  endDate?: string;
  autoRenew: boolean;
  features: string[];
}

interface PropertyFilters {
  type: string[];
  priceRange: [number, number];
  location: string[];
  bedrooms: number[];
  bathrooms: number[];
  areaRange: [number, number];
  amenities: string[];
  availability: string[];
}

// Extend User interface for mock data
interface MockUser extends User {
  joinDate: string;
  assignedProperties?: string[];
  preferences: UserPreferences;
  subscription?: UserSubscription;
}

// Extend Property interface for mock data
interface MockProperty extends Property {
  owner: string;
  ownerId: string;
  available: boolean;
  featured: boolean;
  rating: number;
  reviews: number;
  coordinates: [number, number];
  assignedManager?: string;
  bedrooms?: number;
  bathrooms?: number;
  images?: string[];
  performance?: {
    conversionRate: number;
    responseRate: number;
    averageStay: number;
    revenue: number;
  };
  ratings?: {
    overall: number;
    reviews: number;
  };
  views?: number;
  likes?: number;
  saved?: number;
  bookings?: number;
  verified?: boolean;
  instantBook?: boolean;
  status?: 'draft' | 'active' | 'inactive' | 'pending';
  createdAt?: string;
  updatedAt?: string;
  features?: string[];
}

const getDefaultPrivacySettings = (): PrivacySettings => ({
  profileVisibility: 'public',
  showEmail: false,
  showPhone: false,
  allowDataCollection: true,
  allowMarketing: false,
  allowAnalytics: true,
  twoFactorEnabled: false
});

export const mockUsers: MockUser[] = [
  {
    id: '1',
    name: 'Bob Smith',
    email: 'bob@example.com',
    role: 'user',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face',
    joinDate: '2024-01-15',
    preferences: {
      theme: 'light',
      notifications: true,
      emailUpdates: true,
      currency: 'GHS',
      language: 'en',
      privacy: getDefaultPrivacySettings()
    },
    subscription: {
      plan: 'free',
      status: 'active',
      startDate: '2024-01-15',
      autoRenew: false,
      features: ['Browse properties', 'Basic search filters', 'Contact property owners', 'Up to 3 bookings per month']
    }
  },
  {
    id: '2',
    name: 'Alice Johnson',
    email: 'alice@example.com',
    role: 'host',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?ixlib=rb-4.0.3&w=32&h=32&fit=crop&crop=face',
    joinDate: '2023-11-20',
    preferences: {
      theme: 'blue',
      notifications: true,
      emailUpdates: false,
      currency: 'USD',
      language: 'en',
      privacy: getDefaultPrivacySettings()
    },
    subscription: {
      plan: 'premium',
      status: 'active',
      startDate: '2023-11-20',
      endDate: '2024-11-20',
      autoRenew: true,
      features: ['Everything in Basic', 'Early access to new properties', 'Exclusive deals and discounts', 'Property alerts and notifications', 'Virtual property tours', 'Dedicated account manager']
    }
  },
  {
    id: '3',
    name: 'John Davis',
    email: 'john@example.com',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face',
    joinDate: '2023-06-10',
    preferences: {
      theme: 'dark',
      notifications: true,
      emailUpdates: true,
      currency: 'USD',
      language: 'en',
      privacy: {
        ...getDefaultPrivacySettings(),
        twoFactorEnabled: true,
        profileVisibility: 'private'
      }
    },
    subscription: {
      plan: 'enterprise',
      status: 'active',
      startDate: '2023-06-10',
      autoRenew: true,
      features: ['Everything in Premium', 'Custom branding', 'API access', 'Advanced analytics', 'Multi-user management', 'SLA guarantee', '24/7 phone support']
    }
  },
  {
    id: '4',
    name: 'Sarah Wilson',
    email: 'sarah@example.com',
    role: 'manager',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=face',
    joinDate: '2024-02-01',
    assignedProperties: ['1', '3', '5'],
    preferences: {
      theme: 'purple',
      notifications: true,
      emailUpdates: true,
      currency: 'USD',
      language: 'en',
      privacy: {
        ...getDefaultPrivacySettings(),
        twoFactorEnabled: true
      }
    },
    subscription: {
      plan: 'basic',
      status: 'active',
      startDate: '2024-02-01',
      endDate: '2024-12-01',
      autoRenew: true,
      features: ['Everything in Free', 'Advanced search filters', 'Unlimited bookings', 'Priority customer support', 'Booking history export']
    }
  },
  {
    id: '5',
    name: 'Mike Rodriguez',
    email: 'mike@example.com',
    role: 'manager',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=32&h=32&fit=crop&crop=face',
    joinDate: '2024-01-20',
    assignedProperties: ['2', '4', '6'],
    preferences: {
      theme: 'green',
      notifications: true,
      emailUpdates: true,
      currency: 'USD',
      language: 'en',
      privacy: getDefaultPrivacySettings()
    },
    subscription: {
      plan: 'basic',
      status: 'active',
      startDate: '2024-01-20',
      endDate: '2024-12-20',
      autoRenew: true,
      features: ['Everything in Free', 'Advanced search filters', 'Unlimited bookings', 'Priority customer support', 'Booking history export']
    }
  },
  {
    id: '6',
    name: 'Emily Chen',
    email: 'emily@example.com',
    role: 'host',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=32&h=32&fit=crop&crop=face',
    joinDate: '2023-12-05',
    preferences: {
      theme: 'orange',
      notifications: false,
      emailUpdates: true,
      currency: 'USD',
      language: 'en',
      privacy: getDefaultPrivacySettings()
    },
    subscription: {
      plan: 'premium',
      status: 'active',
      startDate: '2023-12-05',
      endDate: '2024-12-05',
      autoRenew: false,
      features: ['Everything in Basic', 'Early access to new properties', 'Exclusive deals and discounts', 'Property alerts and notifications', 'Virtual property tours', 'Dedicated account manager']
    }
  }
];

export const mockProperties: MockProperty[] = [
  {
    id: '1',
    title: 'Modern Downtown Apartment',
    type: 'house',
    price: 15000, // GHS 15,000 per month
    location: 'Accra Central',
    bedrooms: 2,
    bathrooms: 2,
    area: 1200,
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?ixlib=rb-4.0.3'
    ],
    description: 'Beautiful modern apartment in the heart of Accra with stunning city views.',
    amenities: ['WiFi', 'Air Conditioning', 'Parking', 'Gym', 'Pool'],
    features: ['Modern Kitchen', 'City View', 'High-Speed Internet'],
    owner: 'Alice Johnson',
    ownerId: '2',
    available: true,
    featured: true,
    rating: 4.8,
    reviews: 124,
    coordinates: [5.6037, -0.1870],
    assignedManager: '4',
    status: 'active',
    verified: true,
    instantBook: true,
    views: 1250,
    likes: 89,
    saved: 45,
    bookings: 23,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
    ratings: {
      overall: 4.8,
      reviews: 124
    },
    performance: {
      conversionRate: 8.5,
      responseRate: 95,
      averageStay: 7,
      revenue: 345000
    }
  },
  {
    id: '2',
    title: 'Commercial Shop Space',
    type: 'shop',
    price: 25000, // GHS 25,000 per month
    location: 'Osu Business District',
    area: 800,
    images: [
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3',
      'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?ixlib=rb-4.0.3'
    ],
    description: 'Prime commercial space perfect for retail business in busy Osu area.',
    amenities: ['High Foot Traffic', 'Parking', 'Security', 'Storage'],
    features: ['Prime Location', 'Street-facing', 'Modern Facilities'],
    owner: 'Alice Johnson',
    ownerId: '2',
    available: true,
    featured: false,
    rating: 4.5,
    reviews: 67,
    coordinates: [5.5502, -0.1819],
    assignedManager: '5',
    status: 'active',
    verified: true,
    instantBook: false,
    views: 850,
    likes: 34,
    saved: 18,
    bookings: 12,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
    ratings: {
      overall: 4.5,
      reviews: 67
    },
    performance: {
      conversionRate: 6.2,
      responseRate: 88,
      averageStay: 365,
      revenue: 300000
    }
  },
  {
    id: '3',
    title: 'Luxury Villa with Pool',
    type: 'house',
    price: 45000, // GHS 45,000 per month
    location: 'East Legon',
    bedrooms: 4,
    bathrooms: 3,
    area: 2800,
    images: [
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?ixlib=rb-4.0.3',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3'
    ],
    description: 'Stunning luxury villa with private pool and garden in exclusive East Legon.',
    amenities: ['Pool', 'Garden', 'Garage', 'Security System', 'Smart Home'],
    features: ['Private Pool', 'Luxury Finishes', 'Prime Location', 'Smart Technology'],
    owner: 'Emily Chen',
    ownerId: '6',
    available: true,
    featured: true,
    rating: 4.9,
    reviews: 89,
    coordinates: [5.6108, -0.1663],
    assignedManager: '4',
    status: 'active',
    verified: true,
    instantBook: true,
    views: 2100,
    likes: 156,
    saved: 89,
    bookings: 18,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
    ratings: {
      overall: 4.9,
      reviews: 89
    },
    performance: {
      conversionRate: 12.3,
      responseRate: 98,
      averageStay: 14,
      revenue: 810000
    }
  },
  {
    id: '4',
    title: 'Prime Development Land',
    type: 'land',
    price: 850000, // GHS 850,000 for purchase
    location: 'Tema Industrial Area',
    area: 5000,
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3',
      'https://images.unsplash.com/photo-1574263867128-2b17be5be84e?ixlib=rb-4.0.3'
    ],
    description: 'Excellent development opportunity with approved building permits in Tema.',
    amenities: ['Utilities Available', 'Road Access', 'Building Permits'],
    features: ['Development Ready', 'Industrial Zone', 'Strategic Location'],
    owner: 'Emily Chen',
    ownerId: '6',
    available: true,
    featured: false,
    rating: 4.2,
    reviews: 23,
    coordinates: [5.6698, -0.0166],
    assignedManager: '5',
    status: 'active',
    verified: true,
    instantBook: false,
    views: 450,
    likes: 28,
    saved: 15,
    bookings: 3,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
    ratings: {
      overall: 4.2,
      reviews: 23
    },
    performance: {
      conversionRate: 3.8,
      responseRate: 92,
      averageStay: 1,
      revenue: 850000
    }
  },
  {
    id: '5',
    title: 'Cozy Studio Apartment',
    type: 'house',
    price: 8500, // GHS 8,500 per month
    location: 'Adenta',
    bedrooms: 1,
    bathrooms: 1,
    area: 650,
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?ixlib=rb-4.0.3',
      'https://images.unsplash.com/photo-1493809842364-78817add7ffb?ixlib=rb-4.0.3'
    ],
    description: 'Perfect studio apartment for young professionals in peaceful Adenta.',
    amenities: ['WiFi', 'Laundry', 'Pet Friendly', 'Near Transit'],
    features: ['Compact Design', 'Efficient Layout', 'Transit Access'],
    owner: 'Alice Johnson',
    ownerId: '2',
    available: true,
    featured: false,
    rating: 4.3,
    reviews: 156,
    coordinates: [5.7009, -0.1681],
    assignedManager: '4',
    status: 'active',
    verified: true,
    instantBook: true,
    views: 980,
    likes: 67,
    saved: 34,
    bookings: 45,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
    ratings: {
      overall: 4.3,
      reviews: 156
    },
    performance: {
      conversionRate: 15.2,
      responseRate: 89,
      averageStay: 5,
      revenue: 382500
    }
  },
  {
    id: '6',
    title: 'Boutique Retail Space',
    type: 'shop',
    price: 18000, // GHS 18,000 per month
    location: 'Labone',
    area: 600,
    images: [
      'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?ixlib=rb-4.0.3',
      'https://images.unsplash.com/photo-1567521464027-f127ff144326?ixlib=rb-4.0.3'
    ],
    description: 'Charming boutique space in trendy Labone with high visibility.',
    amenities: ['Street Parking', 'High Visibility', 'Foot Traffic', 'Creative Community'],
    features: ['Boutique Space', 'High Visibility', 'Trendy Location'],
    owner: 'Emily Chen',
    ownerId: '6',
    available: false,
    featured: true,
    rating: 4.6,
    reviews: 94,
    coordinates: [5.5717, -0.1728],
    assignedManager: '5',
    status: 'inactive',
    verified: true,
    instantBook: false,
    views: 720,
    likes: 52,
    saved: 29,
    bookings: 8,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
    ratings: {
      overall: 4.6,
      reviews: 94
    },
    performance: {
      conversionRate: 4.8,
      responseRate: 85,
      averageStay: 365,
      revenue: 144000
    }
  }
];

export const mockTransactions: Transaction[] = [
  {
    id: '1',
    propertyId: '1',
    propertyTitle: 'Modern Downtown Apartment',
    userId: '1',
    userName: 'Bob Smith',
    type: 'rent',
    amount: 2500,
    date: '2024-03-15',
    status: 'completed',
    paymentMethod: 'Card',
    duration: '12 months',
    startDate: '2024-04-01',
    endDate: '2025-03-31'
  },
  {
    id: '2',
    propertyId: '3',
    propertyTitle: 'Luxury Villa with Pool',
    userId: '1',
    userName: 'Bob Smith',
    type: 'rent',
    amount: 5500,
    date: '2024-02-20',
    status: 'completed',
    paymentMethod: 'Mobile Money',
    duration: '6 months',
    startDate: '2024-03-01',
    endDate: '2024-08-31'
  },
  {
    id: '3',
    propertyId: '4',
    propertyTitle: 'Prime Development Land',
    userId: '1',
    userName: 'Bob Smith',
    type: 'buy',
    amount: 150000,
    date: '2024-01-10',
    status: 'completed',
    paymentMethod: 'Card'
  }
];

export const getDefaultFilters = (): PropertyFilters => ({
  type: [],
  priceRange: [0, 1000000], // Updated to GHS 1,000,000 max
  location: [],
  bedrooms: [],
  bathrooms: [],
  areaRange: [0, 10000],
  amenities: [],
  availability: []
});

export const getDefaultUserPreferences = (): UserPreferences => ({
  theme: 'light',
  notifications: true,
  emailUpdates: true,
  currency: 'USD',
  language: 'en',
  privacy: getDefaultPrivacySettings()
});

// Mock chat rooms for enhanced property communication
export const mockChatRooms: ChatRoom[] = [
  {
    id: 'room_1',
    type: 'property-inquiry',
    participants: [
      {
        id: '1',
        name: 'Bob Smith',
        email: 'bob@example.com',
        role: 'user',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
        verified: false,
        status: 'online'
      },
      {
        id: '2',
        name: 'Alice Johnson',
        email: 'alice@example.com',
        role: 'host',
        avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150',
        verified: true,
        status: 'online'
      }
    ],
    property: {
      id: '1',
      title: 'Modern Downtown Apartment',
      location: 'Accra Central',
      price: 15000,
      currency: 'GHS',
      images: ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3'],
      owner: {
        id: '2',
        name: 'Alice Johnson',
        avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150',
        verified: true,
        rating: 4.8,
        responseTime: 15
      }
    },
    lastMessage: {
      id: 'msg_1',
      senderId: '1',
      senderName: 'Bob Smith',
      content: 'Hi Alice, I\'m very interested in your apartment in Accra Central. Is it still available for rent?',
      timestamp: '2024-01-15T14:30:00Z',
      type: 'property-inquiry',
      status: 'read',
      propertyContext: {
        propertyId: '1',
        propertyTitle: 'Modern Downtown Apartment',
        propertyImage: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400'
      }
    },
    unreadCount: 0,
    createdAt: '2024-01-15T14:00:00Z',
    updatedAt: '2024-01-15T14:30:00Z',
    archived: false,
    muted: false,
    priority: 'normal',
    tags: ['apartment', 'rent'],
    assignedTo: '4'
  },
  {
    id: 'room_2',
    type: 'property-inquiry',
    participants: [
      {
        id: '1',
        name: 'Bob Smith',
        email: 'bob@example.com',
        role: 'user',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
        verified: false,
        status: 'away'
      },
      {
        id: '6',
        name: 'Emily Chen',
        email: 'emily@example.com',
        role: 'host',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
        verified: true,
        status: 'online'
      }
    ],
    property: {
      id: '3',
      title: 'Luxury Villa with Pool',
      location: 'East Legon',
      price: 45000,
      currency: 'GHS',
      images: ['https://images.unsplash.com/photo-1613490493576-7fde63acd811?ixlib=rb-4.0.3'],
      owner: {
        id: '6',
        name: 'Emily Chen',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
        verified: true,
        rating: 4.9,
        responseTime: 8
      }
    },
    lastMessage: {
      id: 'msg_2',
      senderId: '6',
      senderName: 'Emily Chen',
      content: 'The villa is available from March 1st. Would you like to schedule a viewing this weekend?',
      timestamp: '2024-01-15T16:45:00Z',
      type: 'text',
      status: 'delivered'
    },
    unreadCount: 1,
    createdAt: '2024-01-15T15:30:00Z',
    updatedAt: '2024-01-15T16:45:00Z',
    archived: false,
    muted: false,
    priority: 'high',
    tags: ['villa', 'luxury', 'pool'],
    assignedTo: '4'
  },
  {
    id: 'room_3',
    type: 'support',
    participants: [
      {
        id: '1',
        name: 'Bob Smith',
        email: 'bob@example.com',
        role: 'user',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
        verified: false,
        status: 'offline'
      },
      {
        id: '4',
        name: 'Sarah Wilson',
        email: 'sarah@example.com',
        role: 'manager',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
        verified: true,
        status: 'online'
      }
    ],
    lastMessage: {
      id: 'msg_3',
      senderId: '4',
      senderName: 'Sarah Wilson',
      content: 'Hi Bob! I\'m here to help you with any questions about PropertyHub. How can I assist you today?',
      timestamp: '2024-01-15T12:15:00Z',
      type: 'text',
      status: 'sent'
    },
    unreadCount: 1,
    createdAt: '2024-01-15T12:00:00Z',
    updatedAt: '2024-01-15T12:15:00Z',
    archived: false,
    muted: false,
    priority: 'normal',
    tags: ['support', 'general'],
    assignedTo: '4'
  },
  {
    id: 'room_4',
    type: 'property-inquiry',
    participants: [
      {
        id: '7',
        name: 'David Thompson',
        email: 'david@example.com',
        role: 'user',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
        verified: true,
        status: 'online'
      },
      {
        id: '2',
        name: 'Alice Johnson',
        email: 'alice@example.com',
        role: 'host',
        avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150',
        verified: true,
        status: 'away'
      }
    ],
    property: {
      id: '2',
      title: 'Commercial Shop Space',
      location: 'Osu Business District',
      price: 25000,
      currency: 'GHS',
      images: ['https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3'],
      owner: {
        id: '2',
        name: 'Alice Johnson',
        avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150',
        verified: true,
        rating: 4.5,
        responseTime: 12
      }
    },
    lastMessage: {
      id: 'msg_4',
      senderId: '7',
      senderName: 'David Thompson',
      content: 'I\'m looking to open a boutique store. What are the lease terms for this commercial space?',
      timestamp: '2024-01-14T18:20:00Z',
      type: 'property-inquiry',
      status: 'read',
      propertyContext: {
        propertyId: '2',
        propertyTitle: 'Commercial Shop Space',
        propertyImage: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400'
      }
    },
    unreadCount: 0,
    createdAt: '2024-01-14T18:00:00Z',
    updatedAt: '2024-01-14T18:20:00Z',
    archived: false,
    muted: false,
    priority: 'urgent',
    tags: ['commercial', 'shop', 'lease'],
    assignedTo: '5'
  }
];

// Mock chat messages for demonstration
export const mockChatMessages: ChatMessage[] = [
  {
    id: 'msg_1_1',
    senderId: '1',
    senderName: 'Bob Smith',
    senderAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    content: 'Hi Alice, I saw your apartment listing and I\'m very interested!',
    timestamp: '2024-01-15T14:00:00Z',
    type: 'text',
    status: 'read'
  },
  {
    id: 'msg_1_2',
    senderId: '2',
    senderName: 'Alice Johnson',
    senderAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150',
    content: 'Hello Bob! Thank you for your interest. The apartment is indeed available. What would you like to know?',
    timestamp: '2024-01-15T14:05:00Z',
    type: 'text',
    status: 'read'
  },
  {
    id: 'msg_1_3',
    senderId: '1',
    senderName: 'Bob Smith',
    senderAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    content: 'Could you tell me more about the neighborhood and what amenities are included?',
    timestamp: '2024-01-15T14:10:00Z',
    type: 'text',
    status: 'read'
  },
  {
    id: 'msg_1_4',
    senderId: '2',
    senderName: 'Alice Johnson',
    senderAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150',
    content: 'The apartment is in Accra Central, walking distance to shops and restaurants. It includes WiFi, AC, parking, and access to gym and pool. Would you like to schedule a viewing?',
    timestamp: '2024-01-15T14:15:00Z',
    type: 'text',
    status: 'read'
  },
  {
    id: 'msg_1_5',
    senderId: '1',
    senderName: 'Bob Smith',
    senderAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    content: 'That sounds perfect! Yes, I\'d love to schedule a viewing. When would be convenient for you?',
    timestamp: '2024-01-15T14:30:00Z',
    type: 'text',
    status: 'read'
  }
];