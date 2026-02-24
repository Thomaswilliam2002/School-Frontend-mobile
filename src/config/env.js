import Constants from 'expo-constants';

export const API_URL = Constants.expoConfig?.extra?.API_URL;
export const ENV = Constants.expoConfig?.extra?.ENV;

// console.log("Config extra :", Constants.expoConfig.extra);

// export const API_URL = process.env.EXPO_PUBLIC_API_URL;