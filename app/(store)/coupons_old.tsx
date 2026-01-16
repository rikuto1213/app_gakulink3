// app/(store)/coupons_old.tsx
// 旧モック画面（店舗側）でしたが、ユーザー向けクーポン一覧画面へ移行しました。
// 店舗側のクーポン管理は app/(store)/coupons.tsx を使ってください。
// 誤ってこのルートを開いた場合は、ユーザー側の画面へ戻します。
import { Redirect } from 'expo-router';

export default function StoreCouponsOldRoute() {
  return <Redirect href="/(user)/coupons_old" />;
}