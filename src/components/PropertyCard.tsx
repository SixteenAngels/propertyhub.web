import React, { useState } from 'react';
import { Property, User, AppState } from '../types';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { MapPin, Bed, Bath, Square, Star, Eye } from 'lucide-react';

// Payment Components
import { CheckoutWrapper } from './payments/CheckoutWrapper';
import { MobileCheckoutButton } from './payments/MobileCheckoutButton';
import type { TransactionType } from './payments/CheckoutWrapper';

// Hooks
import { useMobile } from '../hooks/useMobile';

// Utils
import { formatPrice } from '../utils/propertyFiltering';
import { toast } from 'sonner';

interface PropertyCardProps {
  property: Property;
  currentUser?: User | null;
  onSelect: (property: Property) => void;
  onNavigate?: (state: AppState) => void;
  showQuickActions?: boolean;
}

export function PropertyCard({ 
  property, 
  currentUser, 
  onSelect, 
  onNavigate,
  showQuickActions = false 
}: PropertyCardProps) {
  const isMobile = useMobile();
  
  // ========================================
  // State Management
  // ========================================
  
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedTransactionType, setSelectedTransactionType] = useState<TransactionType>('purchase');
  
  // ========================================
  // Event Handlers
  // ========================================
  
  const handleCardClick = (e: React.MouseEvent): void => {
    // Don't trigger card click if clicking on action buttons
    if ((e.target as HTMLElement).closest('button')) {
      return;
    }
    onSelect(property);
  };
  
  const handleCheckoutOpen = (transactionType: TransactionType): void => {
    setSelectedTransactionType(transactionType);
    setIsCheckoutOpen(true);
    console.log(`🛒 Opening checkout for ${transactionType} from property card`);
  };
  
  const handleCheckoutClose = (): void => {
    setIsCheckoutOpen(false);
  };
  
  const handleCheckoutSuccess = (transactionId: string, property: Property): void => {
    setIsCheckoutOpen(false);
    toast.success(`Transaction completed! ID: ${transactionId}`);
    onNavigate?.('dashboard');
  };
  
  const handleLoginRequired = (): void => {
    toast.info('Please log in to continue with payment');
    onNavigate?.('login');
  };
  
  return (
    <>
      <Card 
        className="group cursor-pointer hover:shadow-lg transition-all duration-300 overflow-hidden"
        onClick={handleCardClick}
      >
        {/* Property Image with Overlay Actions */}
        <div className="relative aspect-video bg-muted overflow-hidden">
          {property.images && property.images[0] && (
            <img
              src={property.images[0]}
              alt={property.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          )}
          
          {/* Availability Badge */}
          <div className="absolute top-3 left-3">
            <Badge variant={property.available ? 'default' : 'secondary'}>
              {property.available ? 'Available' : 'Not Available'}
            </Badge>
          </div>
          
          {/* Quick Actions Overlay */}
          {showQuickActions && (
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(property);
                  }}
                >
                  <Eye className="w-4 h-4 mr-1" />
                  View
                </Button>
                {currentUser && property.available && (
                  <MobileCheckoutButton
                    property={property}
                    currentUser={currentUser}
                    defaultTransactionType="purchase"
                    onCheckoutOpen={handleCheckoutOpen}
                    onLoginRequired={handleLoginRequired}
                    variant="compact"
                    showPaymentMethods={false}
                  />
                )}
              </div>
            </div>
          )}
        </div>
        
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <h3 className="font-semibold text-lg mb-1 line-clamp-1">{property.title}</h3>
              <div className="flex items-center text-muted-foreground text-sm mb-2">
                <MapPin className="w-3 h-3 mr-1" />
                <span className="line-clamp-1">{property.location}</span>
              </div>
            </div>
            
            <div className="flex items-center">
              <Star className="w-4 h-4 text-yellow-500 mr-1" />
              <span className="text-sm">{property.rating || 'N/A'}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 mb-3 text-sm text-muted-foreground">
            {property.bedrooms && (
              <div className="flex items-center">
                <Bed className="w-3 h-3 mr-1" />
                <span>{property.bedrooms}</span>
              </div>
            )}
            {property.bathrooms && (
              <div className="flex items-center">
                <Bath className="w-3 h-3 mr-1" />
                <span>{property.bathrooms}</span>
              </div>
            )}
            <div className="flex items-center">
              <Square className="w-3 h-3 mr-1" />
              <span>{property.area}m²</span>
            </div>
          </div>

          <div className="flex items-center justify-between mb-3">
            <div className="text-lg font-bold">
              ₦{formatPrice(property.price) || 'N/A'}
            </div>
            
            <Badge variant="outline" className="capitalize">
              {property.type}
            </Badge>
          </div>
          
          {/* Mobile Checkout Button (always visible on mobile) */}
          {isMobile && currentUser && property.available && (
            <MobileCheckoutButton
              property={property}
              currentUser={currentUser}
              defaultTransactionType="purchase"
              onCheckoutOpen={handleCheckoutOpen}
              onLoginRequired={handleLoginRequired}
              variant="compact"
              showPaymentMethods={false}
              className="w-full"
            />
          )}
        </CardContent>
      </Card>
      
      {/* Checkout Modal */}
      {isCheckoutOpen && (
        <CheckoutWrapper
          property={property}
          currentUser={currentUser!}
          transactionType={selectedTransactionType}
          isOpen={isCheckoutOpen}
          onClose={handleCheckoutClose}
          onSuccess={handleCheckoutSuccess}
          onNavigate={onNavigate}
        />
      )}
    </>
  );
}