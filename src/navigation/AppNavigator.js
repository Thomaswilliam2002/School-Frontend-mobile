import React, { useRef, useEffect } from 'react';
import {
  Dimensions,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from '../screens/LoginScreen';
import DrawerNavigator from './drawerNavigator';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const Stack = createNativeStackNavigator();

const COLORS = {
  dark: '#0B1929',
};
// ---------------------------------------------------------------------------
//  MAIN NAVIGATOR
// ---------------------------------------------------------------------------
function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.dark },
          animation: 'fade_from_bottom',
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        {/* <Stack.Screen name="MainApp" component={MainTabs} /> */}
        <Stack.Screen name="MainApp" component={DrawerNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export {AppNavigator};