// app/(user)/store-coupons.tsx
// stores画面内でクーポン表示する方式に変更したため、このルートは使用しません。
// 誤って遷移しても体験が崩れないよう、storesへ戻します。
import { Redirect } from 'expo-router';

export default function StoreCouponsRoute() {
  return <Redirect href="/(user)/stores" />;
}
