// app/index.tsx
import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useAuthStore } from '@/store/authStore';

export default function Index() {
  const router = useRouter();
  const checkAuth = useAuthStore((state) => state.checkAuth);

  useEffect(() => {
    let isMounted = true;
    const run = async () => {
      await checkAuth();
      if (!isMounted) {
        return;
      }

      const { isAuthenticated, userType } = useAuthStore.getState();

      if (isAuthenticated && userType === 'store') {
        router.replace('/(store)/coupons');
      } else if (isAuthenticated && userType === 'user') {
        router.replace('/(user)/stores');
      } else {
        router.replace('/(auth)/welcome');
      }
    };

    run();

    return () => {
      isMounted = false;
    };
  }, [checkAuth, router]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#667eea" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
});
