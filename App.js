import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { AppProvider } from './src/context/AppContext';
import HomeScreen from './src/screens/HomeScreen';
import SearchFoodScreen from './src/screens/SearchFoodScreen';
import ScanBarcodeScreen from './src/screens/ScanBarcodeScreen';
import FoodDetailScreen from './src/screens/FoodDetailScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import { colors } from './src/constants/theme';

const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();
const SearchStack = createNativeStackNavigator();
const ScanStack = createNativeStackNavigator();
const HistoryStack = createNativeStackNavigator();
const ProfileStack = createNativeStackNavigator();

function HomeStackNav() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="HomeScreen" component={HomeScreen} />
    </HomeStack.Navigator>
  );
}

function SearchStackNav() {
  return (
    <SearchStack.Navigator screenOptions={{ headerShown: false }}>
      <SearchStack.Screen name="SearchFoodScreen" component={SearchFoodScreen} />
      <SearchStack.Screen name="FoodDetailScreen" component={FoodDetailScreen} />
    </SearchStack.Navigator>
  );
}

function ScanStackNav() {
  return (
    <ScanStack.Navigator screenOptions={{ headerShown: false }}>
      <ScanStack.Screen name="ScanBarcodeScreen" component={ScanBarcodeScreen} />
      <ScanStack.Screen name="FoodDetailScreen" component={FoodDetailScreen} />
    </ScanStack.Navigator>
  );
}

function HistoryStackNav() {
  return (
    <HistoryStack.Navigator screenOptions={{ headerShown: false }}>
      <HistoryStack.Screen name="HistoryScreen" component={HistoryScreen} />
    </HistoryStack.Navigator>
  );
}

function ProfileStackNav() {
  return (
    <ProfileStack.Navigator screenOptions={{ headerShown: false }}>
      <ProfileStack.Screen name="ProfileScreen" component={ProfileScreen} />
    </ProfileStack.Navigator>
  );
}

const TAB_ICONS = {
  HomeTab:    ['home', 'home-outline'],
  SearchTab:  ['search', 'search-outline'],
  ScanTab:    ['barcode', 'barcode-outline'],
  HistoryTab: ['calendar', 'calendar-outline'],
  ProfileTab: ['person', 'person-outline'],
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="auto" />
        <NavigationContainer>
          <Tab.Navigator
            screenOptions={({ route }) => ({
              headerShown: false,
              tabBarActiveTintColor: colors.primary,
              tabBarInactiveTintColor: colors.textSecondary,
              tabBarStyle: {
                backgroundColor: '#fff',
                borderTopColor: colors.border,
                paddingBottom: 6,
                paddingTop: 6,
                height: 62,
              },
              tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
              tabBarIcon: ({ focused, color, size }) => {
                const [active, inactive] = TAB_ICONS[route.name] || ['apps', 'apps-outline'];
                return <Ionicons name={focused ? active : inactive} size={size} color={color} />;
              },
            })}
          >
            <Tab.Screen name="HomeTab"    component={HomeStackNav}    options={{ title: 'Today' }} />
            <Tab.Screen name="SearchTab"  component={SearchStackNav}  options={{ title: 'Search' }} />
            <Tab.Screen name="ScanTab"    component={ScanStackNav}    options={{ title: 'Scan' }} />
            <Tab.Screen name="HistoryTab" component={HistoryStackNav} options={{ title: 'History' }} />
            <Tab.Screen name="ProfileTab" component={ProfileStackNav} options={{ title: 'Profile' }} />
          </Tab.Navigator>
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}
