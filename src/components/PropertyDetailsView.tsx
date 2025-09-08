import React, { useState } from 'react';
import { Property, User, AppState } from '../types';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ArrowLeft, MapPin, Bed, Bath, Square, Star } from 'lucide-react';

// Payment Components
import { CheckoutWrapper } from './payments/CheckoutWrapper';
import { MobileCheckoutButton } from './payments/MobileCheckoutButton';
import type { TransactionType } from './payments/CheckoutWrapper';

// Hooks
import { useMobile } from '../hooks/useMobile';

// Utils
import { formatPrice } from '../utils/propertyFiltering';
import { toast } from 'sonner';

interface PropertyDetailsViewProps {
  selectedProperty: Property;
  currentUser: User;
  onBack: () => void;
  onNavigation: (route: AppState) => void;
}

export function PropertyDetailsView({ 
  selectedProperty, 
  currentUser, 
  onBack, 
  onNavigation 
}: PropertyDetailsViewProps) {
  const isMobile = useMobile();
  
  // ========================================
  // State Management
  // ========================================
  
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedTransactionType, setSelectedTransactionType] = useState<TransactionType>('purchase');
  
  // ========================================
  // Event Handlers
  // ========================================
  
  const handleCheckoutOpen = (transactionType: TransactionType): void => {
    setSelectedTransactionType(transactionType);
    setIsCheckoutOpen(true);
    console.log(`🛒 Opening checkout for ${transactionType}`);
  };
  
  const handleCheckoutClose = (): void => {
    setIsCheckoutOpen(false);
    console.log('❌ Checkout closed');
  };
  
  const handleCheckoutSuccess = (transactionId: string, property: Property): void => {
    setIsCheckoutOpen(false);
    toast.success(`Transaction completed! ID: ${transactionId}`);
    console.log(`✅ Transaction completed: ${transactionId}`);
    
    // Optionally navigate to dashboard or receipts
    onNavigation('dashboard');
  };
  
  const handleLoginRequired = (): void => {
    toast.info('Please log in to continue with payment');
    onNavigation('login');
  };
  
  return (
    <div className="min-h-screen bg-background pt-16">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button variant="outline" size="sm" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h1 className="text-2xl font-bold">Property Details</h1>
        </div>

        {/* Property Images */}
        <div className="aspect-video bg-muted rounded-lg mb-6 overflow-hidden">
          {selectedProperty.images && selectedProperty.images[0] && (
            <img
              src={selectedProperty.images[0]}
              alt={selectedProperty.title}
              className="w-full h-full object-cover"
            />
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>{selectedProperty.title}</CardTitle>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="w-4 h-4" />
                  <span>{selectedProperty.location}</span>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  {selectedProperty.description}
                </p>

                {/* Property Features */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  {selectedProperty.bedrooms && (
                    <div className="flex items-center gap-2">
                      <Bed className="w-4 h-4 text-muted-foreground" />
                      <span>{selectedProperty.bedrooms} Bedrooms</span>
                    </div>
                  )}
                  {selectedProperty.bathrooms && (
                    <div className="flex items-center gap-2">
                      <Bath className="w-4 h-4 text-muted-foreground" />
                      <span>{selectedProperty.bathrooms} Bathrooms</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Square className="w-4 h-4 text-muted-foreground" />
                    <span>{selectedProperty.area} m²</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span>{selectedProperty.rating}/5</span>
                  </div>
                </div>

                {/* Amenities */}
                {selectedProperty.amenities && selectedProperty.amenities.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-3">Amenities</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedProperty.amenities.map((amenity, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-secondary text-secondary-foreground rounded-full text-sm"
                        >
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Price</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-3xl font-bold">
                  ₦{formatPrice(selectedProperty.price) || 'N/A'}
                </div>
                
                {/* Mobile Checkout Button */}
                <MobileCheckoutButton
                  property={selectedProperty}
                  currentUser={currentUser}
                  defaultTransactionType="purchase"
                  onCheckoutOpen={handleCheckoutOpen}
                  onLoginRequired={handleLoginRequired}
                  variant={isMobile ? 'expanded' : 'default'}
                  showPaymentMethods={true}
                />
                
                <Button 
                  variant="outline" 
                  className="w-full"
                >
                  Contact Owner
                </Button>
              </CardContent>
            </Card>

            {/* Owner Info */}
            <Card>
              <CardHeader>
                <CardTitle>Property Owner</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-semibold">
                    {selectedProperty.owner?.charAt(0) || selectedProperty.ownerId?.charAt(0) || 'O'}
                  </div>
                  <div>
                    <p className="font-medium">{selectedProperty.owner || 'Property Owner'}</p>
                    <p className="text-sm text-muted-foreground">Verified Owner</p>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => onNavigation('chat')}
                >
                  Send Message
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      
      {/* Checkout Modal */}
      <CheckoutWrapper
        property={selectedProperty}
        currentUser={currentUser}
        transactionType={selectedTransactionType}
        isOpen={isCheckoutOpen}
        onClose={handleCheckoutClose}
        onSuccess={handleCheckoutSuccess}
        onNavigate={onNavigation}
      />
    </div>
  );
}