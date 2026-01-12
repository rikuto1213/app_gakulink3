// app/index.tsx
import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { View, ActivityIndicator, StyleSheet } from 'react-native';

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    // TODO: 認証状態をチェック
    // const checkAuth = async () => {
    //   const token = await SecureStore.getItemAsync('authToken');
    //   const userType = await SecureStore.getItemAsync('userType');
    //   
    //   if (token) {
    //     if (userType === 'store') {
    //       router.replace('/(store)/coupons');
    //     } else {
    //       router.replace('/(user)/stores');
    //     }
    //   } else {
    //     router.replace('/(auth)/welcome');
    //   }
    // };
    // checkAuth();

    // 仮の処理: ウェルカム画面に遷移
    const timer = setTimeout(() => {
      router.replace('/(auth)/welcome');
    }, 500);

    return () => clearTimeout(timer);
  }, []);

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