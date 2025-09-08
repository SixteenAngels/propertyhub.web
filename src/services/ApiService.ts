/**
 * API Service with Network Error Handling
 * 
 * Provides robust API calls with fallback data for network errors
 */

import { toast } from 'sonner@2.0.3';

interface ApiConfig {
  baseUrl?: string;
  timeout?: number;
  retries?: number;
  fallbackData?: any;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  isOffline?: boolean;
}

class ApiService {
  private baseUrl: string;
  private timeout: number;
  private retries: number;

  constructor(config: ApiConfig = {}) {
    this.baseUrl = config.baseUrl || '';
    this.timeout = config.timeout || 10000;
    this.retries = config.retries || 2;
  }

  /**
   * Make an API request with network error handling
   */
  async request<T>(
    endpoint: string,
    options: RequestInit = {},
    fallbackData?: T
  ): Promise<ApiResponse<T>> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= this.retries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        const response = await fetch(`${this.baseUrl}${endpoint}`, {
          ...options,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();
        return { success: true, data };

      } catch (error) {
        lastError = error as Error;
        
        // Check if it's a network-related error
        if (this.isNetworkError(error as Error)) {
          console.warn(`🌐 Network error (attempt ${attempt + 1}/${this.retries + 1}):`, error);
          
          if (attempt === this.retries) {
            // Final attempt failed, use fallback data if available
            if (fallbackData !== undefined) {
              console.log('📦 Using fallback data due to network error');
              return { 
                success: true, 
                data: fallbackData, 
                isOffline: true,
                error: 'Network unavailable - using offline data'
              };
            }
            
            return {
              success: false,
              error: 'Network connection failed. Please check your internet connection.',
              isOffline: true
            };
          } else {
            // Wait before retrying
            await this.delay(1000 * (attempt + 1));
          }
        } else {
          // Non-network error, don't retry
          return {
            success: false,
            error: error.message || 'An unexpected error occurred'
          };
        }
      }
    }

    return {
      success: false,
      error: lastError?.message || 'Request failed after multiple attempts',
      isOffline: true
    };
  }

  /**
   * GET request with error handling
   */
  async get<T>(endpoint: string, fallbackData?: T): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' }, fallbackData);
  }

  /**
   * POST request with error handling
   */
  async post<T>(endpoint: string, data: any, fallbackData?: T): Promise<ApiResponse<T>> {
    return this.request<T>(
      endpoint,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      },
      fallbackData
    );
  }

  /**
   * PUT request with error handling
   */
  async put<T>(endpoint: string, data: any, fallbackData?: T): Promise<ApiResponse<T>> {
    return this.request<T>(
      endpoint,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      },
      fallbackData
    );
  }

  /**
   * DELETE request with error handling
   */
  async delete<T>(endpoint: string, fallbackData?: T): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' }, fallbackData);
  }

  /**
   * Check if error is network-related
   */
  private isNetworkError(error: Error): boolean {
    return (
      error.name === 'TypeError' ||
      error.message.includes('NetworkError') ||
      error.message.includes('Failed to fetch') ||
      error.message.includes('fetch') ||
      error.message.includes('AbortError') ||
      error.message.includes('timeout')
    );
  }

  /**
   * Delay utility for retries
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Health check with fallback
   */
  async healthCheck(): Promise<{ status: 'online' | 'offline' | 'error'; message: string }> {
    try {
      const response = await this.request('/health', { method: 'GET' });
      
      if (response.success) {
        return { status: 'online', message: 'Server is responding' };
      } else if (response.isOffline) {
        return { status: 'offline', message: 'Server is offline - using demo data' };
      } else {
        return { status: 'error', message: response.error || 'Health check failed' };
      }
    } catch (error) {
      return { status: 'offline', message: 'Server unreachable' };
    }
  }
}

// Create default instance
export const apiService = new ApiService();

// Mock data for fallbacks
export const mockData = {
  users: [
    {
      id: '1',
      name: 'John Doe',
      email: 'john@example.com',
      role: 'user',
      status: 'active',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face',
      joinedAt: '2024-01-01T00:00:00Z',
      lastLogin: '2024-01-20T12:00:00Z',
      verified: true,
      stats: {
        propertiesViewed: 25,
        propertiesLiked: 8,
        propertiesSaved: 5,
        reviewsGiven: 3,
        totalMessages: 12,
        totalBookings: 2
      }
    },
    {
      id: '2',
      name: 'Jane Smith',
      email: 'jane@example.com',
      role: 'host',
      status: 'active',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=32&h=32&fit=crop&crop=face',
      joinedAt: '2023-12-15T00:00:00Z',
      lastLogin: '2024-01-20T15:30:00Z',
      verified: true,
      stats: {
        propertiesViewed: 45,
        propertiesLiked: 12,
        propertiesSaved: 8,
        reviewsGiven: 15,
        totalMessages: 34,
        totalBookings: 8
      }
    },
    {
      id: '3',
      name: 'Admin User',
      email: 'admin@propertyhub.com',
      role: 'admin',
      status: 'active',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face',
      joinedAt: '2023-10-01T00:00:00Z',
      lastLogin: '2024-01-20T16:00:00Z',
      verified: true,
      stats: {
        propertiesViewed: 125,
        propertiesLiked: 0,
        propertiesSaved: 0,
        reviewsGiven: 0,
        totalMessages: 89,
        totalBookings: 0
      }
    }
  ],
  stats: {
    totalUsers: 3,
    activeUsers: 3,
    newUsersThisMonth: 1,
    suspendedUsers: 0,
    totalAdmins: 1,
    totalHosts: 1,
    totalManagers: 0
  },
  properties: [
    {
      id: '1',
      title: 'Modern Downtown Apartment',
      description: 'Beautiful 2-bedroom apartment in the city center',
      price: 2500,
      currency: 'GHS',
      location: 'Downtown, Accra',
      type: 'apartment',
      category: 'rent',
      status: 'available',
      ownerId: '2',
      images: ['https://images.unsplash.com/photo-1594736797933-d0cc2351d50d?w=400'],
      bedrooms: 2,
      bathrooms: 1,
      area: 95,
      amenities: ['WiFi', 'Parking', 'Security'],
      featured: true,
      verified: true,
      createdAt: '2024-01-10T00:00:00Z',
      updatedAt: '2024-01-15T00:00:00Z',
    }
  ]
};

/**
 * Specific API methods with fallbacks
 */
export const userApi = {
  getAllUsers: async () => {
    const result = await apiService.get('/admin/users', {
      users: mockData.users,
      stats: mockData.stats
    });
    
    if (result.isOffline) {
      toast.info('Demo Mode', {
        description: 'Showing sample user data - server offline',
        duration: 2000,
      });
    }
    
    return result;
  },

  updateUserRole: async (userId: string, role: string) => {
    const result = await apiService.put(`/admin/users/${userId}/role`, { role }, {
      success: true,
      message: `Role updated to ${role} (demo mode)`
    });
    
    if (result.isOffline) {
      toast.info('Demo Mode', {
        description: 'Role change simulated - server offline',
        duration: 2000,
      });
    }
    
    return result;
  },

  updateUserStatus: async (userId: string, status: string) => {
    const result = await apiService.put(`/admin/users/${userId}/status`, { status }, {
      success: true,
      message: `Status updated to ${status} (demo mode)`
    });
    
    if (result.isOffline) {
      toast.info('Demo Mode', {
        description: 'Status change simulated - server offline',
        duration: 2000,
      });
    }
    
    return result;
  }
};

export default ApiService;