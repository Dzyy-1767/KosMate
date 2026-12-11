# Modul 5 — Native Device Access (KosMate)

Dokumen ini merangkum pemenuhan kriteria **Tugas Pekan Demo Modul 5 — Device Access** pada proyek **KosMate**, beserta lokasi setiap file, fungsi masing-masing file, dan alur logika kodenya.

---

## Ringkasan Pemenuhan Kriteria

| Kriteria Modul 5 | Status | Library Expo yang Digunakan | Fitur di Aplikasi KosMate |
|---|---|---|---|
| **1. Minimal 1 library Expo Device Access yang dibahas di modul** (`location`, `camera`, atau `document-picker`) | ✅ Terpenuhi (2 library) | `expo-camera`, `expo-document-picker` | Foto struk belanja & pilih file bukti transaksi (gambar/PDF) di halaman **Detail Transaksi** |
| **2. Minimal 1 library Expo Device Access lainnya** *(di luar `location`, `camera`, dan `document-picker`)* | ✅ Terpenuhi (3 library) | `expo-haptics`, `expo-device`, `expo-sensors` | Umpan balik getar di interaksi utama, info model/OS perangkat di halaman **Profil**, dan goyang HP (Accelerometer) untuk membuka form pengeluaran cepat |

---

## 1. Kriteria Pertama — Library dari Modul

### 1.1 `expo-camera` (Foto Struk Belanja)
- **Konfigurasi**:
  - `frontend/package.json` — dependency `expo-camera` (`~58.0.14`).
  - `frontend/app.json` — config plugin `expo-camera` dengan pesan izin kamera (`cameraPermission`).
- **Posisi File & Kegunaan**:
  - `frontend/src/app/expenses/camera.tsx` — Layar penuh kamera untuk memotret struk belanja:
    - Meminta & memantau status izin kamera dengan `useCameraPermissions()` (`!permission`, `!permission.granted`, `permission.canAskAgain`).
    - Menampilkan preview kamera menggunakan `<CameraView>` dengan `style={{ flex: 1 }}`, state `facing` (`'back'` / `'front'`) untuk tombol **Ganti Kamera**, serta callback `onCameraReady`.
    - Mengambil foto melalui `cameraRef.current.takePictureAsync({ quality: 0.6 })`, menampilkan preview hasil foto (*Ulangi* / *Gunakan Foto*), lalu menyimpan URI foto ke transaksi melalui `setTransactionReceipt()`.
  - `frontend/src/app/_layout.tsx` — Mendaftarkan route `expenses/camera` pada `<Stack>` dengan `presentation: 'fullScreenModal'`.
  - `frontend/src/components/ReceiptCard.tsx` — Menyediakan tombol **Foto Struk** / **Foto Ulang** yang menavigasi ke `/expenses/camera` dengan parameter `id` transaksi.

**Alur Logika Singkat:**
`Detail Transaksi → Tap "Foto Struk" → Cek useCameraPermissions() → Jika belum granted, minta izin → Jika granted, tampilkan <CameraView> → Tekan shutter (takePictureAsync) → Preview foto → Tap "Gunakan Foto" → Simpan ke transaksi (AsyncStorage) → Kembali ke Detail Transaksi.`

---

### 1.2 `expo-document-picker` (Pilih File Struk / Bukti Transaksi)
- **Konfigurasi**:
  - `frontend/package.json` — dependency `expo-document-picker` (`~58.0.5`).
- **Posisi File & Kegunaan**:
  - `frontend/src/components/ReceiptCard.tsx` — Komponen kartu **"Struk / Bukti Transaksi"**:
    - Memanggil `DocumentPicker.getDocumentAsync({ type: ['image/*', 'application/pdf'], copyToCacheDirectory: true, multiple: false })`.
    - Memeriksa union type `DocumentPickerResult`: jika `result.canceled` bernilai `true` (`DocumentPickerCanceledResult`), proses dihentikan tanpa mengubah state; jika berhasil (`DocumentPickerSuccessResult`), mengambil `result.assets[0]` (`DocumentPickerAsset`).
    - Menyimpan dan menampilkan detail file: preview gambar (jika MIME type `image/*`), **Nama File**, **Ukuran** (`formatBytes`), **MIME Type**, **Sumber** (`expo-camera` / `expo-document-picker`), dan **URI**.
  - `frontend/src/app/expenses/[id].tsx` — Menampilkan `<ReceiptCard transactionId={tx.id} receipt={tx.receipt} />` di halaman **Detail Transaksi**.
  - `frontend/src/types/expense.ts` — Mendefinisikan tipe `ReceiptSource` (`'camera' | 'document'`), `ReceiptAttachment`, dan properti opsional `receipt?: ReceiptAttachment` pada `Transaction`.
  - `frontend/src/context/KosMateContext.tsx` — Menyediakan fungsi `setTransactionReceipt(id, receipt)` untuk menyimpan atau menghapus lampiran struk secara persisten di `AsyncStorage`.

**Alur Logika Singkat:**
`Detail Transaksi → Tap "Pilih File" → DocumentPicker.getDocumentAsync() → Jika result.canceled === true, batal dengan aman → Jika false, ambil result.assets[0] → Simpan ke AsyncStorage via setTransactionReceipt() → Tampilkan preview & metadata file.`

---

## 2. Kriteria Kedua — Library Expo Device Access Lainnya

### 2.1 `expo-haptics` (Umpan Balik Getar / Tactile Feedback)
- **Konfigurasi**:
  - `frontend/package.json` — dependency `expo-haptics` (`~58.0.8`).
- **Posisi File & Kegunaan**:
  - `frontend/src/utils/haptics.ts` — Helper terpusat (`haptic`) yang membungkus `Haptics.selectionAsync()`, `Haptics.impactAsync()`, dan `Haptics.notificationAsync()` (`Success`, `Warning`, `Error`) di dalam `try/catch` agar aman di perangkat tanpa motor getar.
  - `frontend/src/app/(tabs)/needs.tsx` — Memicu `haptic.selection()` saat menekan checkbox kebutuhan, `haptic.success()` saat barang ditandai dibeli/ditambahkan, dan `haptic.error()` saat validasi gagal.
  - `frontend/src/components/QuickActionModal.tsx` — Memicu `haptic.error()` saat validasi form transaksi gagal dan `haptic.success()` saat transaksi tersimpan.
  - `frontend/src/app/expenses/camera.tsx` — Memicu `haptic.selection()` saat ganti kamera, `haptic.impact()` saat menekan shutter, `haptic.success()` saat foto dipakai, dan `haptic.error()` saat gagal.
  - `frontend/src/components/ReceiptCard.tsx` — Memicu `haptic.selection()` saat membuka kamera/picker, `haptic.success()` saat file terpilih, dan `haptic.warning()` saat menghapus struk.
  - `frontend/src/app/expenses/[id].tsx` — Memicu `haptic.warning()` saat mengonfirmasi hapus transaksi.
  - `frontend/src/app/(tabs)/profile.tsx` — Memicu `haptic.selection()` saat mengubah saklar fitur goyang HP.

---

### 2.2 `expo-device` (Informasi Perangkat di Halaman Profil)
- **Konfigurasi**:
  - `frontend/package.json` — dependency `expo-device` (`~58.0.5`).
- **Posisi File & Kegunaan**:
  - `frontend/src/app/(tabs)/profile.tsx` — Membaca konstanta `Device.brand`, `Device.manufacturer`, `Device.modelName`, `Device.deviceName`, `Device.osName`, `Device.osVersion`, dan `Device.isDevice`, lalu menampilkannya di section **"Info Perangkat"** (Model Perangkat & Sistem Operasi beserta status Perangkat Fisik / Emulator / Web).

---

### 2.3 `expo-sensors` (Goyang HP untuk Catat Pengeluaran Cepat)
- **Konfigurasi**:
  - `frontend/package.json` — dependency `expo-sensors` (`~58.0.5`).
- **Posisi File & Kegunaan**:
  - `frontend/src/hooks/use-shake-expense.ts` — Custom hook `useShakeToAddExpense()` menggunakan `Accelerometer` dari `expo-sensors`:
    - Mengecek ketersediaan sensor dengan `Accelerometer.isAvailableAsync()`.
    - Mengatur interval pembacaan `Accelerometer.setUpdateInterval(120)` dan mendaftarkan listener `Accelerometer.addListener(({ x, y, z }) => ...)`.
    - Menghitung total gaya percepatan $\sqrt{x^2 + y^2 + z^2}$ dengan ambang batas `2.1g` dan *cooldown* `1800ms`.
    - Saat goyangan terdeteksi (user sudah login, fitur aktif, dan modal belum terbuka), memicu `haptic.impact()`, membuka modal pengeluaran cepat (`openQuickSheet('expense')`), dan menampilkan toast.
    - Membersihkan listener dengan `subscription.remove()` saat unmount atau fitur dimatikan.
  - `frontend/src/app/_layout.tsx` — Memanggil `useShakeToAddExpense()` di dalam `AuthGuard` sehingga aktif di seluruh halaman setelah login.
  - `frontend/src/context/KosMateContext.tsx` — Menambahkan preferensi `shakeToAddExpense?: boolean` pada `UserProfile` (default `true`).
  - `frontend/src/app/(tabs)/profile.tsx` — Menyediakan saklar **"Goyang HP (Catat Cepat)"** di bagian **Preferensi** untuk mengaktifkan/menonaktifkan deteksi goyangan.

---

## 3. Peta Struktur Folder Terkait Modul 5

```text
KosMate/
├── MODUL_5.md                              # Dokumentasi ringkasan Modul 5 (file ini)
└── frontend/
    ├── package.json                        # Daftar dependency Expo Device Access
    ├── app.json                            # Konfigurasi plugin native (expo-camera)
    └── src/
        ├── app/
        │   ├── _layout.tsx                 # Registrasi route expenses/camera & aktifkan useShakeToAddExpense
        │   ├── (tabs)/
        │   │   ├── needs.tsx               # Haptic feedback pada checklist kebutuhan
        │   │   └── profile.tsx             # Info Perangkat (expo-device) & saklar Goyang HP (expo-sensors)
        │   └── expenses/
        │       ├── [id].tsx                # Halaman Detail Transaksi (memuat ReceiptCard + haptic hapus)
        │       └── camera.tsx              # Layar kamera struk (expo-camera + expo-haptics)
        ├── components/
        │   ├── QuickActionModal.tsx        # Form transaksi cepat (+ haptic feedback)
        │   └── ReceiptCard.tsx             # Kartu struk (expo-document-picker + link ke camera + expo-haptics)
        ├── context/
        │   └── KosMateContext.tsx          # State & penyimpanan AsyncStorage (setTransactionReceipt, shakeToAddExpense)
        ├── hooks/
        │   └── use-shake-expense.ts        # Deteksi goyangan HP via Accelerometer (expo-sensors)
        ├── types/
        │   └── expense.ts                  # Tipe ReceiptSource & ReceiptAttachment pada Transaction
        └── utils/
            └── haptics.ts                  # Helper aman untuk expo-haptics
```

---

## 4. Panduan Singkat Demo di Expo Go

1. Jalankan di folder `frontend`:
   ```bash
   npx expo start --go
   ```
2. **Demo `expo-camera` & `expo-document-picker`**:
   - Buka tab **Keuangan** (atau **Dashboard**) → tap salah satu transaksi → scroll ke kartu **Struk / Bukti Transaksi**.
   - Coba **Foto Struk** (izin kamera, ganti kamera depan/belakang, ambil foto, preview, simpan).
   - Coba **Pilih File** (pilih gambar/PDF dan uji tombol Cancel).
3. **Demo `expo-device`**:
   - Buka tab **Profil** → lihat section **Info Perangkat** (merek, model HP, dan versi OS).
4. **Demo `expo-sensors` & `expo-haptics`**:
   - Pastikan saklar **Goyang HP (Catat Cepat)** di tab **Profil** aktif, lalu goyang HP di layar mana saja → HP bergetar dan modal **Tambah Pengeluaran** langsung terbuka.
   - Rasakan getaran tambahan saat mencentang barang di tab **List** atau menyimpan/menghapus transaksi.
