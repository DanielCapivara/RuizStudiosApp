// index.js

import {AppRegistry} from 'react-native';
import App from './App'; // O seu app principal
import {name as appName} from './app.json';
import React from 'react';

// 1. Importe o Gesture Handler que acabamos de instalar
import {GestureHandlerRootView} from 'react-native-gesture-handler';

// 2. Crie um novo "App" que está "envolvido" pelo Gesture Handler
const AppWithGestureHandler = () => (
  <GestureHandlerRootView style={{flex: 1}}>
    <App />
  </GestureHandlerRootView>
);

// 3. Registre o novo App "envolvido" (em vez do App puro)
AppRegistry.registerComponent(appName, () => AppWithGestureHandler);