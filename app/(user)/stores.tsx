// app/(user)/stores.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Image,
} from 'react-native';

// 仮の店舗データ
const MOCK_STORES = [
  {
    id: '1',
    name: 'カフェ山田',
    category: 'カフェ',
    address: '渋谷区神南1-2-3',
    distance: '0.3km',
    rating: 4.5,
    reviewCount: 128,
    hasStudentDiscount: true,
    activeCoupons: 3,
    image: '☕',
  },
  {
    id: '2',
    name: 'ラーメン太郎',
    category: 'ラーメン',
    address: '渋谷区道玄坂2-3-4',
    distance: '0.5km',
    rating: 4.8,
    reviewCount: 256,
    hasStudentDiscount: true,
    activeCoupons: 2,
    image: '🍜',
  },
  {
    id: '3',
    name: 'ピザハウス',
    category: 'イタリアン',
    address: '渋谷区宇田川町5-6-7',
    distance: '0.8km',
    rating: 4.3,
    reviewCount: 89,
    hasStudentDiscount: false,
    activeCoupons: 1,
    image: '🍕',
  },
  {
    id: '4',
    name: 'ハンバーガーキング',
    category: 'ファストフード',
    address: '渋谷区桜丘町8-9-10',
    distance: '1.2km',
    rating: 4.6,
    reviewCount: 342,
    hasStudentDiscount: true,
    activeCoupons: 5,
    image: '🍔',
  },
  {
    id: '5',
    name: '寿司処 海鮮',
    category: '和食',
    address: '渋谷区円山町11-12-13',
    distance: '1.5km',
    rating: 4.7,
    reviewCount: 176,
    hasStudentDiscount: false,
    activeCoupons: 2,
    image: '🍣',
  },
];

const CATEGORIES = ['すべて', 'カフェ', 'ラーメン', 'イタリアン', 'ファストフード', '和食'];

export default function StoresScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('すべて');
  const [showStudentOnly, setShowStudentOnly] = useState(false);

  const filteredStores = MOCK_STORES.filter((store) => {
    const matchesSearch = store.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         store.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'すべて' || store.category === selectedCategory;
    const matchesStudent = !showStudentOnly || store.hasStudentDiscount;
    
    return matchesSearch && matchesCategory && matchesStudent;
  });

  const renderStoreCard = ({ item }: { item: typeof MOCK_STORES[0] }) => (
    <TouchableOpacity style={styles.storeCard}>
      {/* 店舗画像・アイコン */}
      <View style={styles.storeImageContainer}>
        <Text style={styles.storeImage}>{item.image}</Text>
        {item.hasStudentDiscount && (
          <View style={styles.studentBadge}>
            <Text style={styles.studentBadgeText}>🎓</Text>
          </View>
        )}
      </View>

      {/* 店舗情報 */}
      <View style={styles.storeInfo}>
        <View style={styles.storeHeader}>
          <Text style={styles.storeName}>{item.name}</Text>
          <TouchableOpacity style={styles.favoriteButton}>
            <Text style={styles.favoriteIcon}>♡</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.storeCategory}>{item.category}</Text>
        
        <View style={styles.storeDetails}>
          <View style={styles.ratingContainer}>
            <Text style={styles.ratingStar}>⭐</Text>
            <Text style={styles.ratingText}>{item.rating}</Text>
            <Text style={styles.reviewCount}>({item.reviewCount})</Text>
          </View>
          <Text style={styles.distance}>📍 {item.distance}</Text>
        </View>

        <Text style={styles.address}>{item.address}</Text>

        {/* クーポン情報 */}
        <View style={styles.couponInfo}>
          <View style={styles.couponBadge}>
            <Text style={styles.couponBadgeText}>
              🎫 {item.activeCoupons}件のクーポン
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* ヘッダー */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>店舗を探す</Text>
        <Text style={styles.headerSubtitle}>近くのお得な店舗</Text>
      </View>

      {/* 検索バー */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="店舗名・カテゴリで検索"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* カテゴリフィルター */}
      <View style={styles.categoryContainer}>
        <FlatList
          horizontal
          data={CATEGORIES}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.categoryChip,
                selectedCategory === item && styles.categoryChipActive
              ]}
              onPress={() => setSelectedCategory(item)}
            >
              <Text style={[
                styles.categoryChipText,
                selectedCategory === item && styles.categoryChipTextActive
              ]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* 学割フィルター */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={styles.studentFilter}
          onPress={() => setShowStudentOnly(!showStudentOnly)}
        >
          <View style={[
            styles.checkbox,
            showStudentOnly && styles.checkboxChecked
          ]}>
            {showStudentOnly && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.studentFilterText}>🎓 学割のある店舗のみ表示</Text>
        </TouchableOpacity>
      </View>

      {/* 店舗リスト */}
      <FlatList
        data={filteredStores}
        renderItem={renderStoreCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🔍</Text>
            <Text style={styles.emptyText}>店舗が見つかりませんでした</Text>
            <Text style={styles.emptySubtext}>検索条件を変更してみてください</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#ffffff',
    padding: 20,
    paddingTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a202c',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  searchContainer: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1a202c',
  },
  clearIcon: {
    fontSize: 18,
    color: '#94a3b8',
    padding: 4,
  },
  categoryContainer: {
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  categoryList: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
    marginRight: 8,
  },
  categoryChipActive: {
    backgroundColor: '#667eea',
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  categoryChipTextActive: {
    color: '#ffffff',
  },
  filterContainer: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  studentFilter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#cbd5e0',
    borderRadius: 4,
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#667eea',
    borderColor: '#667eea',
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  studentFilterText: {
    fontSize: 14,
    color: '#334155',
    fontWeight: '500',
  },
  listContent: {
    padding: 16,
  },
  storeCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  storeImageContainer: {
    width: 100,
    backgroundColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  storeImage: {
    fontSize: 48,
  },
  studentBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#fef3c7',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  studentBadgeText: {
    fontSize: 16,
  },
  storeInfo: {
    flex: 1,
    padding: 12,
  },
  storeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  storeName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a202c',
    flex: 1,
  },
  favoriteButton: {
    padding: 4,
  },
  favoriteIcon: {
    fontSize: 20,
    color: '#ef4444',
  },
  storeCategory: {
    fontSize: 13,
    color: '#667eea',
    fontWeight: '600',
    marginBottom: 6,
  },
  storeDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  ratingStar: {
    fontSize: 14,
    marginRight: 2,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1a202c',
    marginRight: 2,
  },
  reviewCount: {
    fontSize: 12,
    color: '#64748b',
  },
  distance: {
    fontSize: 12,
    color: '#64748b',
  },
  address: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 8,
  },
  couponInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  couponBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  couponBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400e',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#334155',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#64748b',
  },
});