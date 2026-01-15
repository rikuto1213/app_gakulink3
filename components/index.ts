// components/index.ts

/**
 * 全てのコンポーネントをエクスポート
 */

// UI Components
export { default as Button } from './ui/Button';
export { default as Input } from './ui/Input';
export { default as Card } from './ui/Card';

// Feature Components
export { default as CouponCard } from './CouponCard';
export { default as StoreCard } from './StoreCard';
export { default as StoreAccountSidebar } from './StoreAccountSidebar';

/**
 * 使用例:
 * 
 * import { Button, Input, Card, CouponCard, StoreCard } from '@/components';
 * 
 * <Button
 *   title="ログイン"
 *   onPress={handleLogin}
 *   variant="primary"
 *   loading={isLoading}
 * />
 * 
 * <Input
 *   label="メールアドレス"
 *   value={email}
 *   onChangeText={setEmail}
 *   keyboardType="email-address"
 * />
 * 
 * <CouponCard
 *   coupon={coupon}
 *   onPress={() => navigate(`/coupon/${coupon.id}`)}
 *   onUse={handleUseCoupon}
 * />
 */