/**
 * PropertyHub Demo Component
 * 
 * Comprehensive demonstration of all PropertyHub features:
 * - Real estate marketplace
 * - Security features
 * - Mobile backend integration
 * - Chat system
 * - Payment processing
 * - Analytics dashboard
 * - Admin capabilities
 * 
 * @author PropertyHub Team
 * @version 1.0.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  Shield, 
  Smartphone, 
  MessageCircle, 
  CreditCard, 
  BarChart3,
  Settings,
  Users,
  Map,
  Star,
  Heart,
  Share2,
  Play,
  Pause,
  RotateCcw,
  CheckCircle,
  AlertTriangle,
  Info
} from 'lucide-react';

// Components
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';

// Hooks
import { useSecurity } from './security/SecurityMiddleware';
import { useSecureBackend } from './backend/SecureBackendIntegration';
import { useMobileBackend } from '../services/MobileBackendService';
import { toast } from 'sonner@2.0.3';

// Types
interface DemoStep {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  color: string;
  action: () => Promise<void>;
  status: 'pending' | 'running' | 'completed' | 'error';
}

interface FeatureShowcase {
  title: string;
  description: string;
  icon: React.ElementType;
  features: string[];
  demo: () => void;
}

// Demo Component
export function PropertyHubDemo() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [demoProgress, setDemoProgress] = useState(0);

  // Hooks
  const { validateInput, logSecurityEvent } = useSecurity();
  const { apiCall } = useSecureBackend();
  const { service: mobileService } = useMobileBackend();

  // Demo Steps
  const [demoSteps, setDemoSteps] = useState<DemoStep[]>([
    {
      id: 'security',
      title: 'Security System',
      description: 'Demonstrate input validation and security features',
      icon: Shield,
      color: 'bg-red-500',
      action: async () => {
        // Test input validation
        const testInputs = [
          '<script>alert("xss")</script>',
          'user@example.com',
          'SELECT * FROM users;',
          'Normal text input'
        ];
        
        for (const input of testInputs) {
          const validated = validateInput(input, 'text');
          console.log(`Input: "${input}" → Validated: "${validated}"`);
          await new Promise(resolve => setTimeout(resolve, 500));
        }
        
        logSecurityEvent({
          type: 'xss_attempt',
          severity: 'medium',
          message: 'Demo security test completed'
        });
        
        toast.success('Security validation demo completed');
      },
      status: 'pending'
    },
    {
      id: 'backend',
      title: 'Backend Integration',
      description: 'Test secure API communication',
      icon: Building2,
      color: 'bg-blue-500',
      action: async () => {
        try {
          const response = await apiCall('/demo/test', {
            method: 'POST',
            body: JSON.stringify({ message: 'Demo test' })
          });
          
          if (response.success) {
            toast.success('Backend integration working');
          } else {
            toast.warning('Backend test completed with fallback');
          }
        } catch (error) {
          toast.info('Backend demo completed (offline mode)');
        }
      },
      status: 'pending'
    },
    {
      id: 'mobile',
      title: 'Mobile Service',
      description: 'Test mobile backend synchronization',
      icon: Smartphone,
      color: 'bg-green-500',
      action: async () => {
        try {
          await mobileService.syncData();
          
          // Send test message to React Native
          mobileService.sendToReactNative({
            type: 'demo_message',
            data: { message: 'Demo from web app' }
          });
          
          toast.success('Mobile sync demo completed');
        } catch (error) {
          toast.info('Mobile service demo completed');
        }
      },
      status: 'pending'
    },
    {
      id: 'realtime',
      title: 'Real-time Features',
      description: 'Demonstrate live updates and notifications',
      icon: MessageCircle,
      color: 'bg-purple-500',
      action: async () => {
        // Simulate real-time notifications
        const notifications = [
          'New property listing available',
          'Message from property owner',
          'Payment processed successfully',
          'Property tour scheduled'
        ];
        
        for (const message of notifications) {
          toast.info(message);
          await new Promise(resolve => setTimeout(resolve, 800));
        }
      },
      status: 'pending'
    },
    {
      id: 'analytics',
      title: 'Analytics & Reporting',
      description: 'Generate sample analytics data',
      icon: BarChart3,
      color: 'bg-orange-500',
      action: async () => {
        // Simulate analytics processing
        const metrics = [
          'Processing property views...',
          'Calculating market trends...',
          'Generating user insights...',
          'Creating performance reports...'
        ];
        
        for (const metric of metrics) {
          toast.info(metric);
          await new Promise(resolve => setTimeout(resolve, 600));
        }
        
        toast.success('Analytics demo completed');
      },
      status: 'pending'
    }
  ]);

  // Feature Showcases
  const featureShowcases: FeatureShowcase[] = [
    {
      title: 'Property Marketplace',
      description: 'Advanced property search and filtering system',
      icon: Building2,
      features: [
        'Smart search with autocomplete',
        'Advanced filtering options',
        'Interactive map integration',
        'Virtual property tours',
        'Price comparison tools'
      ],
      demo: () => toast.info('Navigate to Marketplace to see these features!')
    },
    {
      title: 'Security & Privacy',
      description: 'Enterprise-grade security features',
      icon: Shield,
      features: [
        'Input validation & sanitization',
        'XSS & CSRF protection',
        'Rate limiting',
        'Audit logging',
        'Session management'
      ],
      demo: () => {
        const testInput = '<script>alert("test")</script>';
        const sanitized = validateInput(testInput);
        toast.success(`Security demo: "${testInput}" → "${sanitized}"`);
      }
    },
    {
      title: 'Mobile Integration',
      description: 'Cross-platform mobile backend support',
      icon: Smartphone,
      features: [
        'React Native compatibility',
        'Offline data synchronization',
        'Push notifications',
        'Cross-platform messaging',
        'Mobile-optimized UI'
      ],
      demo: () => {
        const status = mobileService.getStatus();
        toast.info(`Mobile Service: ${status.platform} platform, ${status.initialized ? 'Initialized' : 'Loading'}`);
      }
    },
    {
      title: 'Real-time Communication',
      description: 'Live chat and notification system',
      icon: MessageCircle,
      features: [
        'End-to-end encryption',
        'Voice & file messaging',
        'Real-time notifications',
        'Multi-user chat rooms',
        'Message status tracking'
      ],
      demo: () => toast.success('Real-time demo: Message sent with encryption!')
    },
    {
      title: 'Payment Processing',
      description: 'Secure payment integration with Paystack',
      icon: CreditCard,
      features: [
        'Multiple payment methods',
        'Secure transaction processing',
        'Automated invoicing',
        'Payment analytics',
        'Fraud detection'
      ],
      demo: () => toast.info('Payment demo: Secure checkout process initiated')
    },
    {
      title: 'Analytics Dashboard',
      description: 'Comprehensive business intelligence',
      icon: BarChart3,
      features: [
        'Property performance metrics',
        'Market trend analysis',
        'User behavior insights',
        'Revenue tracking',
        'Automated reporting'
      ],
      demo: () => toast.success('Analytics demo: Generating sample report...')
    }
  ];

  // Run demo
  const runDemo = async () => {
    setIsRunning(true);
    setDemoProgress(0);
    
    const totalSteps = demoSteps.length;
    
    for (let i = 0; i < totalSteps; i++) {
      setCurrentStep(i);
      
      // Update step status to running
      setDemoSteps(prev => prev.map((step, index) => 
        index === i ? { ...step, status: 'running' } : step
      ));
      
      try {
        await demoSteps[i].action();
        
        // Update step status to completed
        setDemoSteps(prev => prev.map((step, index) => 
          index === i ? { ...step, status: 'completed' } : step
        ));
        
        setDemoProgress(((i + 1) / totalSteps) * 100);
        
        // Wait between steps
        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (error) {
        console.error(`Demo step ${i} failed:`, error);
        
        // Update step status to error
        setDemoSteps(prev => prev.map((step, index) => 
          index === i ? { ...step, status: 'error' } : step
        ));
      }
    }
    
    setIsRunning(false);
    setCurrentStep(-1);
    toast.success('🎉 PropertyHub demo completed successfully!');
  };

  // Reset demo
  const resetDemo = () => {
    setDemoSteps(prev => prev.map(step => ({ ...step, status: 'pending' })));
    setCurrentStep(0);
    setDemoProgress(0);
    setIsRunning(false);
  };

  const getStatusIcon = (status: DemoStep['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'running':
        return <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />;
      case 'error':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default:
        return <div className="w-4 h-4 border-2 border-muted rounded-full" />;
    }
  };

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <h1 className="text-4xl md:text-6xl font-bold gradient-text">
            PropertyHub Demo
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Experience Ghana's most advanced real estate platform with comprehensive 
            security, mobile integration, and modern web technologies.
          </p>
        </motion.div>

        {/* Demo Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Play className="w-5 h-5" />
                Interactive Demo
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <Button 
                  onClick={runDemo} 
                  disabled={isRunning}
                  className="flex items-center gap-2"
                >
                  {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {isRunning ? 'Running Demo...' : 'Start Demo'}
                </Button>
                
                <Button 
                  variant="outline" 
                  onClick={resetDemo}
                  disabled={isRunning}
                  className="flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset
                </Button>
                
                <div className="flex-1">
                  <Progress value={demoProgress} className="w-full" />
                </div>
              </div>

              {/* Demo Steps */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {demoSteps.map((step, index) => (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 * index }}
                    className={`p-4 rounded-lg border transition-all ${
                      currentStep === index ? 'border-primary bg-primary/5' : 'border-border'
                    }`}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-8 h-8 ${step.color} rounded-lg flex items-center justify-center`}>
                        <step.icon className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">{step.title}</h4>
                      </div>
                      {getStatusIcon(step.status)}
                    </div>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Feature Showcases */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-6"
        >
          <h2 className="text-3xl font-bold text-center">Feature Highlights</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featureShowcases.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
              >
                <Card className="h-full hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <feature.icon className="w-5 h-5 text-primary" />
                      </div>
                      <CardTitle className="text-lg">{feature.title}</CardTitle>
                    </div>
                    <p className="text-muted-foreground text-sm">{feature.description}</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      {feature.features.map((item, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          <CheckCircle className="w-3 h-3 text-green-500" />
                          {item}
                        </div>
                      ))}
                    </div>
                    
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={feature.demo}
                      className="w-full"
                    >
                      Try Demo
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Platform Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">50+</div>
                  <div className="text-sm text-muted-foreground">Components</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">99.9%</div>
                  <div className="text-sm text-muted-foreground">Uptime</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">1000+</div>
                  <div className="text-sm text-muted-foreground">Properties</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">24/7</div>
                  <div className="text-sm text-muted-foreground">Support</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

export default PropertyHubDemo;