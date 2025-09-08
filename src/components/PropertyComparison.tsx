import React from 'react';
import { motion } from 'motion/react';

export function PropertyComparison() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-4 text-center text-gray-600 dark:text-gray-300"
    >
      Property comparison component would be implemented here
    </motion.div>
  );
}