const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Enable support for React Native Web
config.resolver.platforms = ['ios', 'android', 'native', 'web'];

// Add support for TypeScript and JSX files
config.resolver.sourceExts.push('jsx', 'tsx', 'ts', 'js');

// Support for absolute imports
config.resolver.alias = {
  '@': './src',
  '@/components': './src/components',
  '@/services': './src/services',
  '@/utils': './src/utils',
  '@/types': './src/types',
  '@/providers': './src/providers',
  '@/theme': './src/theme',
};

// Optimize for development and production
config.transformer.minifierConfig = {
  mangle: {
    keep_fnames: true,
  },
  output: {
    ascii_only: true,
    quote_style: 3,
    wrap_iife: true,
  },
  sourceMap: {
    includeSources: false,
  },
  toplevel: false,
  compress: {
    reduce_funcs: false,
  },
};

// Enable hermes for better performance
config.transformer.hermesCommand = 'hermes';

module.exports = config;