/**
 * Minimal Type Definitions for PropertyHub
 * 
 * Essential types only to prevent import issues
 */

// Basic ID type
export type ID = string;

// Application states
export type AppState = 
  | 'landing'
  | 'login'
  | 'main'
  | 'dashboard'
  | 'profile'
  | 'chat'
  | 'payments'
  | 'admin';

// Simple user interface
export interface User {
  id: ID;
  name: string;
  email: string;
  role: 'user' | 'host' | 'manager' | 'admin';
  avatar?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Simple property interface
export interface Property {
  id: ID;
  title: string;
  description: string;
  price: number;
  location: string;
  type: 'apartment' | 'house' | 'land' | 'shop' | 'office';
  images?: string[];
  bedrooms?: number;
  bathrooms?: number;
  area?: number;
  rating?: number;
  available?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// Simple property filters
export interface PropertyFilters {
  type: string[];
  priceRange: [number, number];
  location: string[];
  bedrooms: number[];
  bathrooms: number[];
  areaRange: [number, number];
  amenities: string[];
  availability: string[];
}

// Simple notification interface
export interface Notification {
  id: ID;
  userId: ID;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  timestamp: string;
  priority: 'low' | 'normal' | 'high';
  category: string;
}

// API Response type
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export default {
  // Export all types as default for easier importing
};