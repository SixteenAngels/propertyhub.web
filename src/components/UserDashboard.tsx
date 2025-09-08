import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Home, 
  CreditCard, 
  Calendar, 
  Clock, 
  MapPin, 
  TrendingUp, 
  Star,
  Building2,
  DollarSign,
  Crown,
  Settings,
  BarChart3
} from 'lucide-react';
import { User, Property } from '../types';

interface UserDashboardProps {
  currentUser: User;
  properties: Property[];
  onPropertySelect: (property: Property) => void;
}

export function UserDashboard({ currentUser, properties, onPropertySelect }: UserDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [showSubscriptionManager, setShowSubscriptionManager] = useState(false);
  const [SubscriptionManager, setSubscriptionManager] = useState<React.ComponentType<any> | null>(null);
  
  // Check if user is a host
  const isHost = currentUser.role === 'host' || currentUser.role === 'admin';

  // Mock bookings for now - would come from props in real app
  const mockBookings = [
    {
      id: '1',
      propertyTitle: 'Modern Downtown Apartment',
      propertyImage: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&w=300',
      type: 'rent',
      amount: 2500,
      startDate: '2024-01-15',
      endDate: '2024-07-15',
      status: 'active' as const,
      duration: '6 months'
    },
    {
      id: '2',
      propertyTitle: 'Luxury Villa with Pool',
      propertyImage: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?ixlib=rb-4.0.3&w=300',
      type: 'buy',
      amount: 150000,
      startDate: '2024-02-01',
      status: 'completed' as const,
      duration: 'Purchased'
    }
  ];

  const stats = [
    {
      title: 'Active Bookings',
      value: mockBookings.filter(b => b.status === 'active').length.toString(),
      icon: Home,
      color: 'text-blue-600'
    },
    {
      title: 'Total Spent',
      value: `GHS ${mockBookings.reduce((sum, b) => sum + b.amount, 0).toLocaleString()}`,
      icon: DollarSign,
      color: 'text-green-600'
    },
    {
      title: 'Properties Viewed',
      value: '24',
      icon: Building2,
      color: 'text-purple-600'
    },
    {
      title: 'Member Since',
      value: currentUser.joinDate ? new Date(currentUser.joinDate).getFullYear().toString() : '2024',
      icon: Calendar,
      color: 'text-orange-600'
    }
  ];

  const recentBookings = mockBookings.slice(0, 3);
  const favoriteProperties = properties.filter(p => p.featured).slice(0, 3);

  // Host-specific handlers
  const handleManageSubscription = async () => {
    try {
      if (!SubscriptionManager) {
        const { default: SubscriptionManagerComponent } = await import('./subscription/SubscriptionManager');
        setSubscriptionManager(() => SubscriptionManagerComponent);
      }
      setShowSubscriptionManager(true);
    } catch (error) {
      console.error('Error loading subscription manager:', error);
    }
  };

  const handleCloseSubscription = () => {
    setShowSubscriptionManager(false);
  };

  // Render subscription manager if showing
  if (showSubscriptionManager && SubscriptionManager) {
    return (
      <SubscriptionManager
        currentUser={currentUser}
        onClose={handleCloseSubscription}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Welcome back, {currentUser.name}!</h1>
              <p className="text-muted-foreground">Here's what's happening with your properties</p>
            </div>
            <Badge variant="outline" className="text-sm">
              {currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)}
            </Badge>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          {stats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + index * 0.1 }}
              whileHover={{ scale: 1.05, rotateY: 5 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                      <p className="text-2xl font-bold">{stat.value}</p>
                    </div>
                    <stat.icon className={`h-8 w-8 ${stat.color}`} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className={`grid w-full ${isHost ? 'grid-cols-4' : 'grid-cols-3'}`}>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="bookings">My Bookings</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
              {isHost && (
                <TabsTrigger value="hosting">
                  <Crown className="h-4 w-4 mr-1" />
                  Hosting
                </TabsTrigger>
              )}
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Recent Bookings */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Bookings</CardTitle>
                  <CardDescription>Your latest property bookings</CardDescription>
                </CardHeader>
                <CardContent>
                  {recentBookings.length > 0 ? (
                    <div className="space-y-4">
                      {recentBookings.map((booking, index) => (
                        <motion.div
                          key={booking.id}
                          className="flex items-center justify-between p-4 border rounded-lg"
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 * index }}
                          whileHover={{ scale: 1.02 }}
                        >
                          <div className="flex items-center space-x-4">
                            <img
                              src={booking.propertyImage}
                              alt={booking.propertyTitle}
                              className="w-12 h-12 rounded-lg object-cover"
                            />
                            <div>
                              <h4 className="font-medium">{booking.propertyTitle}</h4>
                              <p className="text-sm text-muted-foreground">
                                {booking.type.charAt(0).toUpperCase() + booking.type.slice(1)} • 
                                {booking.startDate}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">GHS {booking.amount.toLocaleString()}</p>
                            <Badge 
                              variant={booking.status === 'active' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {booking.status}
                            </Badge>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Home className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-medium">No bookings yet</h3>
                      <p className="text-muted-foreground mb-4">Start exploring properties to make your first booking</p>
                      <Button onClick={() => favoriteProperties.length > 0 && onPropertySelect(favoriteProperties[0])}>
                        Browse Properties
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Featured Properties */}
              <Card>
                <CardHeader>
                  <CardTitle>Featured Properties</CardTitle>
                  <CardDescription>Handpicked properties you might like</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {favoriteProperties.map((property, index) => (
                      <motion.div
                        key={property.id}
                        className="cursor-pointer"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 * index }}
                        whileHover={{ scale: 1.02 }}
                        onClick={() => onPropertySelect(property)}
                      >
                        <Card>
                          <CardContent className="p-4">
                            <img
                              src={property.images[0]}
                              alt={property.title}
                              className="w-full h-32 object-cover rounded-lg mb-3"
                            />
                            <h4 className="font-medium line-clamp-1">{property.title}</h4>
                            <p className="text-sm text-muted-foreground line-clamp-1">{property.location}</p>
                            <p className="font-semibold mt-2">GHS {property.price.toLocaleString()}</p>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="bookings" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>All Bookings</CardTitle>
                  <CardDescription>Complete history of your property bookings</CardDescription>
                </CardHeader>
                <CardContent>
                  {mockBookings.length > 0 ? (
                    <div className="space-y-4">
                      {mockBookings.map((booking, index) => (
                        <motion.div
                          key={booking.id}
                          className="flex items-center justify-between p-4 border rounded-lg"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 * index }}
                          whileHover={{ scale: 1.01 }}
                        >
                          <div className="flex items-center space-x-4">
                            <img
                              src={booking.propertyImage}
                              alt={booking.propertyTitle}
                              className="w-16 h-16 rounded-lg object-cover"
                            />
                            <div>
                              <h4 className="font-medium">{booking.propertyTitle}</h4>
                              <div className="flex items-center text-sm text-muted-foreground mt-1">
                                <Calendar className="h-4 w-4 mr-1" />
                                {booking.startDate} {booking.endDate && `- ${booking.endDate}`}
                              </div>
                              <div className="flex items-center text-sm text-muted-foreground mt-1">
                                <Clock className="h-4 w-4 mr-1" />
                                {booking.duration || 'Ongoing'}
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-lg">GHS {booking.amount.toLocaleString()}</p>
                            <Badge 
                              variant={
                                booking.status === 'active' ? 'default' : 
                                booking.status === 'completed' ? 'secondary' : 'destructive'
                              }
                              className="text-xs mt-1"
                            >
                              {booking.status}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1">
                              {booking.type.charAt(0).toUpperCase() + booking.type.slice(1)}
                            </p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <Building2 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-xl font-medium">No bookings found</h3>
                      <p className="text-muted-foreground mb-6">You haven't made any bookings yet</p>
                      <Button onClick={() => favoriteProperties.length > 0 && onPropertySelect(favoriteProperties[0])}>
                        Start Browsing Properties
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="activity" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Your latest actions on PropertyHub</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { action: 'Viewed property details', property: 'Modern Downtown Apartment', time: '2 hours ago' },
                      { action: 'Updated profile settings', property: null, time: '1 day ago' },
                      { action: 'Made a booking', property: 'Luxury Villa with Pool', time: '3 days ago' },
                      { action: 'Searched for properties', property: 'Downtown area', time: '1 week ago' }
                    ].map((activity, index) => (
                      <motion.div
                        key={index}
                        className="flex items-center justify-between p-3 border rounded-lg"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * index }}
                      >
                        <div>
                          <p className="font-medium">{activity.action}</p>
                          {activity.property && (
                            <p className="text-sm text-muted-foreground">{activity.property}</p>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{activity.time}</p>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Host Tab Content */}
            {isHost && (
              <TabsContent value="hosting" className="space-y-6">
                {/* Host Overview Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-muted-foreground">Properties Listed</p>
                            <p className="text-2xl font-bold">8</p>
                          </div>
                          <Building2 className="h-8 w-8 text-blue-600" />
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-muted-foreground">Monthly Revenue</p>
                            <p className="text-2xl font-bold">₦450K</p>
                          </div>
                          <TrendingUp className="h-8 w-8 text-green-600" />
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-muted-foreground">Active Bookings</p>
                            <p className="text-2xl font-bold">12</p>
                          </div>
                          <Calendar className="h-8 w-8 text-purple-600" />
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.4 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-muted-foreground">Rating</p>
                            <p className="text-2xl font-bold">4.7⭐</p>
                          </div>
                          <Star className="h-8 w-8 text-yellow-600" />
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </div>

                {/* Subscription Management Section */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Crown className="h-5 w-5 text-primary" />
                        Host Subscription
                      </CardTitle>
                      <CardDescription>
                        Manage your hosting subscription and billing
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="text-lg font-semibold">Professional Plan</h3>
                            <p className="text-muted-foreground">₦15,000/month • Renews Jan 15, 2025</p>
                          </div>
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            Active
                          </Badge>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                          <div className="text-center p-4 bg-background/80 rounded-lg">
                            <div className="text-2xl font-bold text-primary">8/15</div>
                            <div className="text-sm text-muted-foreground">Properties Used</div>
                          </div>
                          <div className="text-center p-4 bg-background/80 rounded-lg">
                            <div className="text-2xl font-bold text-green-600">120/200</div>
                            <div className="text-sm text-muted-foreground">Photos Used</div>
                          </div>
                          <div className="text-center p-4 bg-background/80 rounded-lg">
                            <div className="text-2xl font-bold text-blue-600">✓</div>
                            <div className="text-sm text-muted-foreground">Premium Features</div>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                          <Button 
                            onClick={handleManageSubscription}
                            className="flex-1"
                          >
                            <Settings className="h-4 w-4 mr-2" />
                            Manage Subscription
                          </Button>
                          <Button variant="outline" className="flex-1">
                            <BarChart3 className="h-4 w-4 mr-2" />
                            View Analytics
                          </Button>
                          <Button variant="outline" className="flex-1">
                            <CreditCard className="h-4 w-4 mr-2" />
                            Billing History
                          </Button>
                        </div>
                      </div>

                      {/* Quick Actions for Hosts */}
                      <div className="mt-6">
                        <h4 className="font-medium mb-3">Quick Actions</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <Button variant="outline" className="h-auto p-4 justify-start">
                            <div className="text-left">
                              <div className="font-medium">Add New Property</div>
                              <div className="text-sm text-muted-foreground">List a new property for rent or sale</div>
                            </div>
                          </Button>
                          <Button variant="outline" className="h-auto p-4 justify-start">
                            <div className="text-left">
                              <div className="font-medium">Upgrade Plan</div>
                              <div className="text-sm text-muted-foreground">Get more properties and features</div>
                            </div>
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Host Performance Card */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <Card>
                    <CardHeader>
                      <CardTitle>Host Performance</CardTitle>
                      <CardDescription>Your hosting metrics and achievements</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <Star className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-medium">Superhost Status</p>
                              <p className="text-sm text-muted-foreground">Achieved in December 2024</p>
                            </div>
                          </div>
                          <Badge variant="secondary">Earned</Badge>
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                              <TrendingUp className="h-5 w-5 text-green-600" />
                            </div>
                            <div>
                              <p className="font-medium">Revenue Milestone</p>
                              <p className="text-sm text-muted-foreground">₦1M+ total earnings</p>
                            </div>
                          </div>
                          <Badge variant="secondary">Achieved</Badge>
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                              <Building2 className="h-5 w-5 text-purple-600" />
                            </div>
                            <div>
                              <p className="font-medium">Property Portfolio</p>
                              <p className="text-sm text-muted-foreground">8 active listings</p>
                            </div>
                          </div>
                          <Badge variant="outline">Growing</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </TabsContent>
            )}
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}

export default UserDashboard;