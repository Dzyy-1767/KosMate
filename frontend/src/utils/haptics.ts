/*
==========================================================
TABLE OF CONTENTS
1.1 IMPORTS SECTION
1.2 SAFE RUNNER
1.3 HAPTIC PRESETS
==========================================================
*/

// 1.1 IMPORTS SECTION
// expo-haptics mengakses motor getar (Android), Taptic Engine (iOS),
// dan Web Vibration API (web). Semua function-nya async (Promise<void>).
import * as Haptics from 'expo-haptics';

// 1.2 SAFE RUNNER
// Getaran hanya umpan balik tambahan. Kalau perangkat tidak mendukung
// (misal browser tanpa motor getar atau iOS Low Power Mode),
// aplikasi tidak boleh crash, jadi error-nya cukup diabaikan.
async function run(action: () => Promise<void>) {
  try {
    await action();
  } catch {
    // Perangkat tidak mendukung haptics: abaikan.
  }
}

// 1.3 HAPTIC PRESETS
export const haptic = {
  // Ketukan ringan saat memilih/mencentang sesuatu.
  selection: () => run(() => Haptics.selectionAsync()),

  // Benturan sedang, misal saat menekan tombol shutter kamera.
  impact: (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Medium) =>
    run(() => Haptics.impactAsync(style)),

  // Pola getar "berhasil", misal transaksi tersimpan.
  success: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),

  // Pola getar "peringatan", misal sebelum menghapus data.
  warning: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),

  // Pola getar "gagal", misal validasi form tidak lolos.
  error: () => run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};
