import React from 'react';
import { motion } from 'motion/react';
import { Home, Search, MessageSquare, User, Settings, CreditCard } from 'lucide-react';

interface MobileNavigationProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
}

export function MobileNavigation({ currentTab, onTabChange }: MobileNavigationProps) {
  const tabs = [
    { id: 'main', label: 'Home', icon: Home },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'dashboard', label: 'Dashboard', icon: User },
    { id: 'profile', label: 'Profile', icon: Settings },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border z-50">
      <div className="flex items-center justify-around py-2 safe-area-pb">
        {tabs.map((tab) => (
          <motion.button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex flex-col items-center justify-center p-2 rounded-lg transition-colors ${
              currentTab === tab.id
                ? 'text-primary bg-primary/10'
                : 'text-muted-foreground hover:text-foreground'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <tab.icon className="w-5 h-5 mb-1" />
            <span className="text-xs font-medium">{tab.label}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}