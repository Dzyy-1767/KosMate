/*
==========================================================
TABLE OF CONTENTS
1.1 IMPORTS SECTION
1.2 EXPORT DEFAULT FUNCTION
    2.1 STATE SECTION
    2.2 FUNCTION SECTION
    2.3 CONDITIONAL RENDERING
        3.1 PERMISSION MASIH LOADING
        3.2 PERMISSION BELUM DIBERIKAN
        3.3 PREVIEW FOTO (SETELAH MEMOTRET)
    2.4 MAIN RENDERING (KAMERA AKTIF)
        3.1 CAMERA VIEW
        3.2 TOP BAR (TUTUP + JUDUL)
        3.3 BOTTOM BAR (GANTI KAMERA + SHUTTER)
1.3 STYLESHEET SECTION
==========================================================
*/

// 1.1 IMPORTS SECTION
import { Feather } from '@expo/vector-icons';
import { CameraView, useCameraPermissions, type CameraType } from 'expo-camera';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COLORS } from '@/constants/colors';
import { useKosMate } from '@/context/KosMateContext';
import { haptic } from '@/utils/haptics';

// 1.2 EXPORT DEFAULT FUNCTION
export default function ReceiptCameraScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setTransactionReceipt } = useKosMate();

  // 2.1 STATE SECTION
  // permission: null = masih loading, permission.granted = sudah diizinkan.
  const [permission, requestPermission] = useCameraPermissions();
  // Kamera yang sedang dipakai: 'back' (belakang) atau 'front' (depan).
  const [facing, setFacing] = useState<CameraType>('back');
  // takePictureAsync() baru boleh dipanggil setelah onCameraReady.
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  // URI foto hasil jepretan untuk ditampilkan sebagai preview.
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  // Ref ke component CameraView agar bisa memanggil method takePictureAsync().
  const cameraRef = useRef<CameraView>(null);

  // 2.2 FUNCTION SECTION
  function closeScreen() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  }

  function toggleCameraFacing() {
    haptic.selection();
    setFacing((current) => (current === 'back' ? 'front' : 'back'));
  }

  async function takePicture() {
    if (!cameraRef.current || !isCameraReady || isCapturing) return;

    setIsCapturing(true);
    haptic.impact();
    try {
      // quality 0.6 supaya ukuran file struk tidak terlalu besar.
      const picture = await cameraRef.current.takePictureAsync({ quality: 0.6 });
      setPhotoUri(picture.uri);
    } catch (err) {
      console.error('Gagal mengambil foto', err);
      haptic.error();
    } finally {
      setIsCapturing(false);
    }
  }

  function retakePicture() {
    setPhotoUri(null);
    setIsCameraReady(false);
  }

  async function confirmPicture() {
    if (!id || !photoUri) return;

    await setTransactionReceipt(id, {
      uri: photoUri,
      name: `struk_${Date.now()}.jpg`,
      mimeType: 'image/jpeg',
      source: 'camera',
      attachedAt: new Date().toISOString(),
    });
    haptic.success();
    closeScreen();
  }

  // 2.3 CONDITIONAL RENDERING
  // 3.1 PERMISSION MASIH LOADING
  if (!permission) {
    return (
      <View style={styles.centered}>
        <Stack.Screen options={{ headerShown: false }} />
        <ActivityIndicator color={COLORS.primary} />
        <Text style={styles.infoText}>Memeriksa permission kamera...</Text>
      </View>
    );
  }

  // 3.2 PERMISSION BELUM DIBERIKAN
  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.permissionIcon}>
          <Feather name="camera-off" size={28} color={COLORS.primary} />
        </View>
        <Text style={styles.permissionTitle}>Akses Kamera Dibutuhkan</Text>
        <Text style={styles.infoText}>
          KosMate butuh akses kamera untuk memotret struk belanja kamu.
        </Text>

        {permission.canAskAgain ? (
          <Pressable style={styles.primaryButton} onPress={requestPermission}>
            <Text style={styles.primaryButtonText}>Izinkan Kamera</Text>
          </Pressable>
        ) : (
          <Text style={styles.infoText}>
            Izin kamera ditolak permanen. Aktifkan lewat Pengaturan perangkat.
          </Text>
        )}

        <Pressable style={styles.secondaryButton} onPress={closeScreen}>
          <Text style={styles.secondaryButtonText}>Batal</Text>
        </Pressable>
      </View>
    );
  }

  // 3.3 PREVIEW FOTO (SETELAH MEMOTRET)
  if (photoUri) {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <Image source={{ uri: photoUri }} style={styles.preview} contentFit="contain" />

        <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 24 }]}>
          <Pressable style={styles.previewButton} onPress={retakePicture}>
            <Feather name="rotate-ccw" size={18} color="#FFFFFF" />
            <Text style={styles.previewButtonText}>Ulangi</Text>
          </Pressable>
          <Pressable style={[styles.previewButton, styles.previewButtonPrimary]} onPress={confirmPicture}>
            <Feather name="check" size={18} color={COLORS.primary} />
            <Text style={[styles.previewButtonText, { color: COLORS.primary }]}>Gunakan Foto</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // 2.4 MAIN RENDERING (KAMERA AKTIF)
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* 3.1 CAMERA VIEW — wajib diberi flex: 1 supaya punya ukuran */}
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing={facing}
        onCameraReady={() => setIsCameraReady(true)}
      />

      {/* 3.2 TOP BAR (TUTUP + JUDUL) */}
      <View style={[styles.topBar, { paddingTop: insets.top + 12 }]}>
        <Pressable style={styles.roundButton} onPress={closeScreen} accessibilityLabel="Tutup kamera">
          <Feather name="x" size={22} color="#FFFFFF" />
        </Pressable>
        <Text style={styles.topBarTitle}>Foto Struk</Text>
        <View style={{ width: 44 }} />
      </View>

      {/* 3.3 BOTTOM BAR (GANTI KAMERA + SHUTTER) */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 24 }]}>
        <View style={{ width: 52 }} />

        <Pressable
          style={[styles.shutterOuter, (!isCameraReady || isCapturing) && { opacity: 0.5 }]}
          onPress={takePicture}
          disabled={!isCameraReady || isCapturing}
          accessibilityLabel="Ambil foto"
        >
          <View style={styles.shutterInner} />
        </Pressable>

        <Pressable style={styles.roundButton} onPress={toggleCameraFacing} accessibilityLabel="Ganti kamera">
          <Feather name="refresh-cw" size={22} color="#FFFFFF" />
        </Pressable>
      </View>
    </View>
  );
}

// 1.3 STYLESHEET SECTION
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  camera: {
    flex: 1,
  },
  preview: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
    backgroundColor: '#FAF8F5',
  },
  permissionIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#EFEAF6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  primaryButton: {
    marginTop: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 28,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  secondaryButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  secondaryButtonText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  topBarTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  roundButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 20,
    paddingHorizontal: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  shutterOuter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
  },
  previewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.6)',
  },
  previewButtonPrimary: {
    backgroundColor: '#FFFFFF',
    borderColor: '#FFFFFF',
  },
  previewButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
