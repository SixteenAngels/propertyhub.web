/**
 * Subscription Manager Component
 * 
 * Main component that integrates subscription functionality into the existing
 * simplified PropertyHub app structure. Handles all subscription-related operations.
 */

import React from 'react';
import SubscriptionPlans from './SubscriptionPlans';
import SubscriptionDashboard from './SubscriptionDashboard';
import PaystackSubscriptionPayment from './PaystackSubscriptionPayment';
import type { 
  Subscription, 
  SubscriptionPlan, 
  BillingHistory, 
  PaymentMethod, 
  SubscriptionUsage,
  HostMetrics 
} from '../../types/subscription';
import { SUBSCRIPTION_PLANS, isSubscriptionActive } from '../../types/subscription';

interface SimpleUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface SubscriptionManagerProps {
  currentUser: SimpleUser;
  onClose?: () => void;
  className?: string;
}

// Mock data for demonstration - in production, this would come from your backend
const mockSubscription: Subscription = {
  id: 'sub_1',
  userId: '1',
  planId: 'professional',
  status: 'active',
  currentPeriodStart: new Date('2024-01-01'),
  currentPeriodEnd: new Date('2024-02-01'),
  cancelAtPeriodEnd: false,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  paystackSubscriptionCode: 'SUB_mock123',
  paystackCustomerCode: 'CUS_mock123'
};

const mockUsage: SubscriptionUsage = {
  subscriptionId: 'sub_1',
  currentProperties: 8,
  maxProperties: 15,
  currentPhotos: 120,
  maxPhotos: 200,
  featuresUsed: ['analytics', 'marketing_tools', 'priority_support'],
  lastUpdated: new Date()
};

const mockBillingHistory: BillingHistory[] = [
  {
    id: 'bill_1',
    subscriptionId: 'sub_1',
    amount: 15000,
    currency: 'NGN',
    status: 'paid',
    paidAt: new Date('2024-01-01'),
    paystackReference: 'ref_mock123',
    invoiceUrl: 'https://paystack.com/invoice/mock123',
    createdAt: new Date('2024-01-01')
  },
  {
    id: 'bill_2',
    subscriptionId: 'sub_1',
    amount: 15000,
    currency: 'NGN',
    status: 'paid',
    paidAt: new Date('2023-12-01'),
    paystackReference: 'ref_mock124',
    invoiceUrl: 'https://paystack.com/invoice/mock124',
    createdAt: new Date('2023-12-01')
  }
];

const mockPaymentMethods: PaymentMethod[] = [
  {
    id: 'pm_1',
    userId: '1',
    type: 'card',
    cardBrand: 'Visa',
    last4: '4242',
    isDefault: true,
    paystackAuthCode: 'AUTH_mock123',
    createdAt: new Date('2024-01-01')
  }
];

const mockHostMetrics: HostMetrics = {
  userId: '1',
  totalProperties: 8,
  activeBookings: 12,
  monthlyRevenue: 450000,
  rating: 4.7,
  totalReviews: 89,
  joinDate: new Date('2023-06-15'),
  subscriptionStatus: 'active'
};

const SubscriptionManager: React.FC<SubscriptionManagerProps> = ({
  currentUser,
  onClose,
  className = ''
}) => {
  const [currentView, setCurrentView] = React.useState<'plans' | 'dashboard' | 'payment'>('plans');
  const [selectedPlan, setSelectedPlan] = React.useState<SubscriptionPlan | null>(null);
  const [subscription, setSubscription] = React.useState<Subscription | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [showPayment, setShowPayment] = React.useState(false);

  // Initialize subscription data
  React.useEffect(() => {
    // In production, fetch user's subscription data from your backend
    const initializeSubscriptionData = async () => {
      try {
        setLoading(true);
        
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Check if user is a host and has subscription
        if (currentUser.role === 'host' || currentUser.role === 'admin') {
          setSubscription(mockSubscription);
          setCurrentView('dashboard');
        } else {
          setCurrentView('plans');
        }
      } catch (error) {
        console.error('Error loading subscription data:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeSubscriptionData();
  }, [currentUser]);

  const handleSelectPlan = (planId: string) => {
    const plan = SUBSCRIPTION_PLANS.find(p => p.id === planId);
    if (plan) {
      setSelectedPlan(plan);
      setShowPayment(true);
    }
  };

  const handlePaymentSuccess = (paymentData: any) => {
    console.log('Payment successful:', paymentData);
    
    // In production, this would update your backend and refresh subscription data
    const newSubscription: Subscription = {
      id: `sub_${Date.now()}`,
      userId: currentUser.id,
      planId: selectedPlan!.id,
      status: 'active',
      currentPeriodStart: new Date(),
      currentPeriodEnd: new Date(Date.now() + (selectedPlan!.interval === 'yearly' ? 365 : 30) * 24 * 60 * 60 * 1000),
      cancelAtPeriodEnd: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      paystackSubscriptionCode: paymentData.subscriptionCode,
      paystackCustomerCode: paymentData.customerCode
    };

    setSubscription(newSubscription);
    setShowPayment(false);
    setCurrentView('dashboard');
    
    // Show success message
    alert(`Successfully subscribed to ${selectedPlan!.name} plan!`);
  };

  const handlePaymentError = (error: string) => {
    console.error('Payment error:', error);
    alert(`Payment failed: ${error}`);
  };

  const handleUpgradePlan = () => {
    setCurrentView('plans');
  };

  const handleCancelSubscription = async () => {
    if (!subscription) return;
    
    const confirmCancel = window.confirm(
      'Are you sure you want to cancel your subscription? You will continue to have access until the end of your current billing period.'
    );
    
    if (confirmCancel) {
      try {
        setLoading(true);
        
        // In production, make API call to cancel subscription
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setSubscription({
          ...subscription,
          cancelAtPeriodEnd: true,
          updatedAt: new Date()
        });
        
        alert('Your subscription has been scheduled for cancellation.');
      } catch (error) {
        console.error('Error canceling subscription:', error);
        alert('Failed to cancel subscription. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleUpdatePaymentMethod = () => {
    alert('Payment method update feature would be implemented here');
  };

  const handleDownloadInvoice = (billingId: string) => {
    alert(`Download invoice for billing ID: ${billingId}`);
  };

  const handleRetryPayment = (billingId: string) => {
    alert(`Retry payment for billing ID: ${billingId}`);
  };

  if (loading && !subscription) {
    return (
      <div className={`flex items-center justify-center min-h-[400px] ${className}`}>
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading subscription data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-background ${className}`}>
      {/* Header */}
      <div className="bg-card border-b px-4 py-4">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              ← Back
            </button>
            <div>
              <h1 className="text-xl font-bold">Subscription Management</h1>
              <p className="text-sm text-muted-foreground">
                Manage your PropertyHub hosting subscription
              </p>
            </div>
          </div>

          {subscription && (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="font-medium">
                  {SUBSCRIPTION_PLANS.find(p => p.id === subscription.planId)?.name || 'Unknown Plan'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {isSubscriptionActive(subscription) ? 'Active' : 'Inactive'}
                </p>
              </div>
              
              {!isSubscriptionActive(subscription) && (
                <button
                  onClick={() => setCurrentView('plans')}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                  Subscribe
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        {/* Payment Modal */}
        {showPayment && selectedPlan && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-background rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
              <PaystackSubscriptionPayment
                plan={selectedPlan}
                userEmail={currentUser.email}
                userName={currentUser.name}
                onSuccess={handlePaymentSuccess}
                onError={handlePaymentError}
                onClose={() => setShowPayment(false)}
                existingPaymentMethod={mockPaymentMethods[0]}
                isUpgrade={!!subscription}
              />
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        {subscription && (
          <div className="flex gap-4 mb-6 border-b">
            <button
              onClick={() => setCurrentView('dashboard')}
              className={`pb-2 px-1 border-b-2 transition-colors ${
                currentView === 'dashboard'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setCurrentView('plans')}
              className={`pb-2 px-1 border-b-2 transition-colors ${
                currentView === 'plans'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              Plans & Pricing
            </button>
          </div>
        )}

        {/* Content Views */}
        {currentView === 'dashboard' && subscription ? (
          <SubscriptionDashboard
            subscription={subscription}
            usage={mockUsage}
            billingHistory={mockBillingHistory}
            paymentMethods={mockPaymentMethods}
            onUpgrade={handleUpgradePlan}
            onCancel={handleCancelSubscription}
            onUpdatePayment={handleUpdatePaymentMethod}
            onDownloadInvoice={handleDownloadInvoice}
            onRetryPayment={handleRetryPayment}
            loading={loading}
          />
        ) : (
          <SubscriptionPlans
            currentSubscription={subscription}
            onSelectPlan={handleSelectPlan}
            loading={loading}
          />
        )}

        {/* Host Metrics (if user has subscription) */}
        {subscription && isSubscriptionActive(subscription) && (
          <div className="mt-8 bg-card rounded-lg border p-6">
            <h3 className="text-lg font-semibold mb-4">Your Host Performance</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-primary">{mockHostMetrics.totalProperties}</div>
                <div className="text-sm text-muted-foreground">Properties Listed</div>
              </div>
              
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-green-600">{mockHostMetrics.activeBookings}</div>
                <div className="text-sm text-muted-foreground">Active Bookings</div>
              </div>
              
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-blue-600">₦{mockHostMetrics.monthlyRevenue.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Monthly Revenue</div>
              </div>
              
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">{mockHostMetrics.rating}⭐</div>
                <div className="text-sm text-muted-foreground">{mockHostMetrics.totalReviews} Reviews</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubscriptionManager;