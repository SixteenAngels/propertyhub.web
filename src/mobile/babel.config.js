module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // Required for expo-router
      'expo-router/babel',
      
      // React Native Reanimated plugin (must be last)
      'react-native-reanimated/plugin',
      
      // Support for absolute imports
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@': './src',
            '@/components': './src/components',
            '@/services': './src/services',
            '@/utils': './src/utils',
            '@/types': './src/types',
            '@/providers': './src/providers',
            '@/theme': './src/theme',
          },
        },
      ],
    ],
  };
};