import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Platform,
  ActivityIndicator, TextInput, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { getProductByBarcode } from '../api/foodApi';
import { colors, spacing, borderRadius } from '../constants/theme';

// expo-camera is native-only; wrap in try/catch for web
let CameraView = null;
let useCameraPermissions = null;
try {
  const cam = require('expo-camera');
  CameraView = cam.CameraView;
  useCameraPermissions = cam.useCameraPermissions;
} catch (_) {}

export default function ScanBarcodeScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const mealType = route.params?.mealType || 'breakfast';

  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const [manualBarcode, setManualBarcode] = useState('');
  const [permission, requestPermission] = useCameraPermissions
    ? useCameraPermissions()
    : [{ granted: false }, async () => {}];

  const isWeb = Platform.OS === 'web';

  const handleBarcode = async (barcode) => {
    if (scanned || loading) return;
    setScanned(true);
    setLoading(true);
    const res = await getProductByBarcode(barcode.trim());
    setLoading(false);

    if (res.success && res.food) {
      navigation.navigate('FoodDetailScreen', { food: res.food, mealType });
    } else {
      Alert.alert(
        'Not found',
        res.error || 'This product was not found in the Open Food Facts database.',
        [{ text: 'Try again', onPress: () => setScanned(false) }]
      );
    }
  };

  const handleManualLookup = () => {
    if (!manualBarcode.trim()) return;
    handleBarcode(manualBarcode.trim());
  };

  if (isWeb || !CameraView) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12, padding: 2 }}>
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Scan Barcode</Text>
        </View>

        <View style={styles.webFallback}>
          <Ionicons name="barcode-outline" size={72} color={colors.primary} />
          <Text style={styles.webTitle}>Barcode Scanner</Text>
          <Text style={styles.webSubtitle}>
            Camera scanning requires the mobile app.{'\n'}Enter a barcode number below to look up a product.
          </Text>
          <View style={styles.manualRow}>
            <TextInput
              style={styles.barcodeInput}
              placeholder="e.g. 5000113557881"
              placeholderTextColor="#94A3B8"
              value={manualBarcode}
              onChangeText={setManualBarcode}
              keyboardType="numeric"
              returnKeyType="search"
              onSubmitEditing={handleManualLookup}
            />
            <TouchableOpacity
              style={[styles.lookupBtn, !manualBarcode.trim() && { opacity: 0.5 }]}
              onPress={handleManualLookup}
              disabled={!manualBarcode.trim() || loading}
            >
              {loading
                ? <ActivityIndicator size="small" color="#fff" />
                : <Ionicons name="search" size={20} color="#fff" />
              }
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (!permission?.granted) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12, padding: 2 }}>
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Scan Barcode</Text>
        </View>
        <View style={styles.permissionBox}>
          <Ionicons name="camera-outline" size={64} color={colors.primary} />
          <Text style={styles.permTitle}>Camera Access Needed</Text>
          <Text style={styles.permSubtitle}>
            Grant camera access to scan barcodes on food packaging.
          </Text>
          <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
            <Text style={styles.permBtnText}>Allow Camera</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        onBarcodeScanned={scanned ? undefined : ({ data }) => handleBarcode(data)}
        barcodeScannerSettings={{
          barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39'],
        }}
      />

      {/* Overlay */}
      <View style={styles.overlay}>
        <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
          {/* Top bar */}
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.overlayTitle}>Scan Barcode</Text>
            <View style={{ width: 44 }} />
          </View>

          {/* Finder box */}
          <View style={styles.finderWrapper}>
            <View style={styles.finder}>
              {/* Corner markers */}
              {['tl','tr','bl','br'].map(c => <Corner key={c} pos={c} />)}
            </View>
            <Text style={styles.hint}>Point at a barcode on food packaging</Text>
          </View>

          {/* Loading / scanned state */}
          {loading && (
            <View style={styles.loadingBanner}>
              <ActivityIndicator color="#fff" />
              <Text style={styles.loadingBannerText}>Looking up product…</Text>
            </View>
          )}

          {scanned && !loading && (
            <TouchableOpacity style={styles.rescanBtn} onPress={() => setScanned(false)}>
              <Ionicons name="refresh" size={18} color="#fff" />
              <Text style={styles.rescanText}>Scan again</Text>
            </TouchableOpacity>
          )}
        </SafeAreaView>
      </View>
    </View>
  );
}

function Corner({ pos }) {
  const isTop = pos.startsWith('t');
  const isLeft = pos.endsWith('l');
  return (
    <View
      style={[
        styles.corner,
        isTop ? { top: 0 } : { bottom: 0 },
        isLeft ? { left: 0 } : { right: 0 },
        {
          borderTopWidth: isTop ? 3 : 0,
          borderBottomWidth: isTop ? 0 : 3,
          borderLeftWidth: isLeft ? 3 : 0,
          borderRightWidth: isLeft ? 0 : 3,
          borderTopLeftRadius: pos === 'tl' ? 6 : 0,
          borderTopRightRadius: pos === 'tr' ? 6 : 0,
          borderBottomLeftRadius: pos === 'bl' ? 6 : 0,
          borderBottomRightRadius: pos === 'br' ? 6 : 0,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'transparent' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayTitle: { fontSize: 17, fontWeight: '700', color: '#fff' },
  finderWrapper: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  finder: {
    width: 260,
    height: 160,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderColor: '#fff',
  },
  hint: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    marginTop: 20,
    textAlign: 'center',
  },
  loadingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
    marginHorizontal: spacing.lg,
    marginBottom: 40,
    borderRadius: borderRadius.round,
    padding: 14,
  },
  loadingBannerText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  rescanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: 12,
    borderRadius: borderRadius.round,
    marginBottom: 40,
  },
  rescanText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  // Permission
  permissionBox: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  permTitle: { fontSize: 20, fontWeight: '700', color: colors.text, marginTop: 16 },
  permSubtitle: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', marginTop: 8, lineHeight: 20 },
  permBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: 14,
    borderRadius: borderRadius.round,
    marginTop: 24,
  },
  permBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  // Web fallback
  webFallback: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  webTitle: { fontSize: 22, fontWeight: '700', color: colors.text, marginTop: 16 },
  webSubtitle: {
    fontSize: 14, color: colors.textSecondary,
    textAlign: 'center', marginTop: 8, lineHeight: 20,
  },
  manualRow: {
    flexDirection: 'row', marginTop: 24, gap: 8,
    width: '100%',
  },
  barcodeInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  lookupBtn: {
    backgroundColor: colors.primary,
    width: 50, height: 50,
    borderRadius: borderRadius.md,
    alignItems: 'center', justifyContent: 'center',
  },
});
