import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './src/screens/HomeScreen';
import DailyLogsScreen from './src/screens/DailyLogsScreen';
import ProjectSnapshotScreen from './src/screens/ProjectSnapshotScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#FFFFFF' },
          headerTintColor: '#212529',
          headerTitleStyle: { fontWeight: '600' },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'REMan' }}
        />
        <Stack.Screen
          name="DailyLogs"
          component={DailyLogsScreen}
          options={{ title: 'Daily Logs' }}
        />
        <Stack.Screen
          name="ProjectSnapshot"
          component={ProjectSnapshotScreen}
          options={{ title: 'Snapshot' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
