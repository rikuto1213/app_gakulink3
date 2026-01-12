# Google Maps API Keyの設定手順

## 1. Google Cloud Consoleでプロジェクトを作成

1. [Google Cloud Console](https://console.cloud.google.com/)にアクセス
2. 新しいプロジェクトを作成（例: "GakuLink"）

## 2. Maps APIを有効化

以下のAPIを有効にしてください：
- **Maps SDK for Android** (Android用)
- **Maps SDK for iOS** (iOS用)

## 3. APIキーを作成

### Androidキー
1. 「認証情報」→「認証情報を作成」→「APIキー」
2. キーを制限：「Androidアプリ」を選択
3. パッケージ名: `com.gakulink.app`
4. SHA-1証明書フィンガープリントを追加（開発用とリリース用）

### iOSキー
1. 「認証情報」→「認証情報を作成」→「APIキー」
2. キーを制限：「iOSアプリ」を選択
3. バンドルID: `com.gakulink.app`

## 4. APIキーを設定

### .envファイルに追加
```env
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_ANDROID=あなたのAndroid APIキー
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY_IOS=あなたのiOS APIキー
```

### app.jsonに追加
```json
"android": {
  "config": {
    "googleMaps": {
      "apiKey": "あなたのAndroid APIキー"
    }
  }
},
"ios": {
  "config": {
    "googleMapsApiKey": "あなたのiOS APIキー"
  }
}
```

## 5. SHA-1フィンガープリントの取得方法

### 開発用（デバッグ）
```bash
# Windowsの場合
cd android
./gradlew signingReport

# 出力からSHA1を探す
# Variant: debug
# SHA1: XX:XX:XX:XX:...
```

### リリース用
Keystoreファイルから取得します

## 6. 請求先アカウントの設定

Google Cloud Consoleで請求先アカウントを有効にする必要があります。
無料枠で月$200分まで無料で利用できます。

## 7. テスト

アプリを起動して地図が表示されることを確認してください。

```bash
npx expo start
```

## トラブルシューティング

### 地図が表示されない場合
- APIキーが正しく設定されているか確認
- Maps APIが有効になっているか確認
- 請求先アカウントが設定されているか確認
- SHA-1フィンガープリントが正しく登録されているか確認（Android）

### エラーメッセージ
- "Authorization failure": APIキーの制限設定を確認
- "Google Play Services not available": エミュレータの設定を確認
