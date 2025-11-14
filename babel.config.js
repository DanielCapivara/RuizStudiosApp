// babel.config.js
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  
  // A MÁGICA ESTÁ AQUI:
  plugins: [
    // ... (outros plugins podem estar aqui, como 'react-native-dotenv')
    
    // ESTA LINHA DEVE SER A ÚLTIMA:
    'react-native-reanimated/plugin', 
  ],
};