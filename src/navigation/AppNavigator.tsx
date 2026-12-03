import React, { useEffect } from 'react';
import {
  ActivityIndicator,
  AppState,
  AppStateStatus,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { DiamondIcon } from '../components/JewelryLogo';
import { useAuth } from '../contexts/AuthContext';
import { ClientesScreen } from '../screens/ClientesScreen';
import { DetalhesCompraScreen } from '../screens/DetalhesCompraScreen';
import { HistoricoClienteScreen } from '../screens/HistoricoClienteScreen';
import { LixeiraScreen } from '../screens/LixeiraScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { NovaCompraScreen } from '../screens/NovaCompraScreen';
import { LixeiraService } from '../services/LixeiraService';
import { theme } from '../theme/theme';

export type RootStackParamList = {
  Login: undefined;
  MainTabs: undefined;
  HistoricoCliente: { clienteId: number };
  NovaCompra: { clienteId?: number } | undefined;
  DetalhesCompra: { compraId: number };
};

export type MainTabParamList = {
  ClientesTab: undefined;
  LixeiraTab: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabNavigator: React.FC = () => {
  const { signOut } = useAuth();
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 10);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: {
          backgroundColor: theme.colors.background,
        },
        headerShadowVisible: false,
        headerTitleStyle: {
          ...theme.typography.screenTitle,
          color: theme.colors.primary,
        },
        headerTitleAlign: 'center',
        headerLeft: () => (
          <TouchableOpacity
            onPress={signOut}
            style={styles.logoutButton}
            accessibilityLabel="Sair do aplicativo"
          >
            <Ionicons
              name="log-out-outline"
              size={22}
              color={theme.colors.primary}
            />
            <Text style={styles.logoutText}>Sair</Text>
          </TouchableOpacity>
        ),
        headerRight: () => (
          <View style={styles.headerDiamond}>
            <DiamondIcon size={24} color={theme.colors.gold} />
          </View>
        ),
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          height: 58 + bottomInset,
          paddingBottom: bottomInset,
          paddingTop: 6,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        tabBarIcon: ({ color, size, focused }) => {
          if (route.name === 'ClientesTab') {
            return (
              <Ionicons
                name={focused ? 'people' : 'people-outline'}
                size={size}
                color={color}
              />
            );
          }
          return (
            <Ionicons
              name={focused ? 'trash' : 'trash-outline'}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="ClientesTab"
        component={ClientesScreen}
        options={{ title: 'Clientes' }}
      />
      <Tab.Screen
        name="LixeiraTab"
        component={LixeiraScreen}
        options={{ title: 'Lixeira' }}
      />
    </Tab.Navigator>
  );
};

export const AppNavigator: React.FC = () => {
  const { isAuthenticated, isInitializing } = useAuth();

  useEffect(() => {
    if (isInitializing) return;

    const executarLimpezaAutomatica = () => {
      LixeiraService.limparExpirados().catch((error) => {
        console.error('Erro na limpeza automática da lixeira:', error);
      });
    };

    // 1. Executa ao abrir o aplicativo
    executarLimpezaAutomatica();

    // 2. Executa sempre que o aplicativo retornar ao primeiro plano
    const subscription = AppState.addEventListener(
      'change',
      (nextAppState: AppStateStatus) => {
        if (nextAppState === 'active') {
          executarLimpezaAutomatica();
        }
      }
    );

    return () => {
      subscription.remove();
    };
  }, [isInitializing]);

  if (isInitializing) {
    return (
      <View style={styles.loadingScreen}>
        <DiamondIcon size={54} color={theme.colors.gold} />
        <ActivityIndicator
          size="large"
          color={theme.colors.primary}
          style={styles.spinner}
        />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <>
            <Stack.Screen name="MainTabs" component={MainTabNavigator} />
            <Stack.Screen
              name="HistoricoCliente"
              component={HistoricoClienteScreen}
            />
            <Stack.Screen name="NovaCompra" component={NovaCompraScreen} />
            <Stack.Screen
              name="DetalhesCompra"
              component={DetalhesCompraScreen}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinner: {
    marginTop: theme.spacing.md,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: theme.spacing.md,
    gap: 4,
  },
  logoutText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  headerDiamond: {
    marginRight: theme.spacing.md,
  },
});