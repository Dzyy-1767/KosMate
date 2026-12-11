/*
==========================================================
TABLE OF CONTENTS
1.1 IMPORTS SECTION
1.2 KONSTANTA DETEKSI GOYANGAN
1.3 HOOK useShakeToAddExpense
    2.1 EFFECT SUBSCRIPTION ACCELEROMETER
==========================================================
*/

// 1.1 IMPORTS SECTION
import { Accelerometer } from 'expo-sensors';
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

import { useKosMate } from '@/context/KosMateContext';
import { haptic } from '@/utils/haptics';

// 1.2 KONSTANTA DETEKSI GOYANGAN
// Saat HP diam, gaya gravitasi total ~1.0g. Goyangan kuat melebihi 2.1g.
const SHAKE_THRESHOLD_G = 2.1;
// Jeda minimum antar goyangan supaya modal tidak terbuka berulang kali.
const SHAKE_COOLDOWN_MS = 1800;
// Interval pembacaan sensor dalam milidetik.
const UPDATE_INTERVAL_MS = 120;

// 1.3 HOOK useShakeToAddExpense
export function useShakeToAddExpense() {
  const { isLoggedIn, profile, quickSheet, openQuickSheet, showToast } = useKosMate();
  const lastShakeRef = useRef(0);
  const enabled = Boolean(isLoggedIn) && (profile.shakeToAddExpense ?? true);

  // 2.1 EFFECT SUBSCRIPTION ACCELEROMETER
  useEffect(() => {
    // Hanya aktif di perangkat mobile (Android / iOS) saat user login dan fitur aktif.
    if (!enabled || Platform.OS === 'web') return;

    let active = true;
    let subscription: ReturnType<typeof Accelerometer.addListener> | null = null;

    async function startListening() {
      try {
        const available = await Accelerometer.isAvailableAsync();
        if (!available || !active) return;

        Accelerometer.setUpdateInterval(UPDATE_INTERVAL_MS);
        subscription = Accelerometer.addListener(({ x, y, z }) => {
          const totalForce = Math.sqrt(x * x + y * y + z * z);
          if (totalForce < SHAKE_THRESHOLD_G) return;

          const now = Date.now();
          if (now - lastShakeRef.current < SHAKE_COOLDOWN_MS) return;
          if (quickSheet !== null) return;

          lastShakeRef.current = now;
          haptic.impact();
          openQuickSheet('expense');
          showToast('Goyangan terdeteksi! Catat pengeluaran cepat');
        });
      } catch (err) {
        console.warn('Accelerometer tidak dapat diakses:', err);
      }
    }

    startListening();

    return () => {
      active = false;
      subscription?.remove();
    };
  }, [enabled, quickSheet, openQuickSheet, showToast]);
}
