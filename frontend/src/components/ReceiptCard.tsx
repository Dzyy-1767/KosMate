/*
==========================================================
TABLE OF CONTENTS
1.1 IMPORTS SECTION
1.2 HELPER FUNCTION
1.3 EXPORT FUNCTION (ReceiptCard)
    2.1 STATE SECTION
    2.2 FUNCTION SECTION
        - openCamera()    -> expo-camera (layar /expenses/camera)
        - pickDocument()  -> expo-document-picker
        - removeReceipt()
    2.3 MAIN RENDER SECTION
        3.1 HEADER KARTU
        3.2 BELUM ADA STRUK  -> tombol Foto Struk & Pilih File
        3.3 SUDAH ADA STRUK  -> preview + informasi file
1.4 STYLESHEET SECTION
==========================================================
*/

// 1.1 IMPORTS SECTION
import { Feather } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { Image } from 'expo-image';
import { useRouter, type Href } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS } from '@/constants/colors';
import { useKosMate } from '@/context/KosMateContext';
import type { ReceiptAttachment } from '@/types/expense';
import { haptic } from '@/utils/haptics';

// 1.2 HELPER FUNCTION
function formatBytes(bytes?: number): string {
  if (!bytes) return 'Tidak diketahui';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

type ReceiptCardProps = {
  transactionId: string;
  receipt?: ReceiptAttachment;
};

// 1.3 EXPORT FUNCTION (ReceiptCard)
export function ReceiptCard({ transactionId, receipt }: ReceiptCardProps) {
  const router = useRouter();
  const { setTransactionReceipt } = useKosMate();

  // 2.1 STATE SECTION
  const [isPicking, setIsPicking] = useState(false);

  // 2.2 FUNCTION SECTION
  // Buka layar kamera. Hasil foto akan disimpan langsung dari layar kamera.
  function openCamera() {
    haptic.selection();
    router.push({ pathname: '/expenses/camera', params: { id: transactionId } } as unknown as Href);
  }

  // Pilih file struk (gambar / PDF) dari penyimpanan perangkat.
  async function pickDocument() {
    if (isPicking) return;
    haptic.selection();
    setIsPicking(true);

    try {
      // getDocumentAsync() mengembalikan DocumentPickerResult, yaitu
      // DocumentPickerSuccessResult | DocumentPickerCanceledResult.
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf'],
        copyToCacheDirectory: true,
        multiple: false,
      });

      // Jika user menekan Cancel, result.canceled = true dan assets = null.
      if (result.canceled) return;

      // Jika berhasil, ambil DocumentPickerAsset pertama dari array assets.
      const asset = result.assets[0];
      await setTransactionReceipt(transactionId, {
        uri: asset.uri,
        name: asset.name,
        mimeType: asset.mimeType,
        size: asset.size,
        source: 'document',
        attachedAt: new Date().toISOString(),
      });
      haptic.success();
    } catch (err) {
      console.error('Gagal memilih dokumen', err);
      haptic.error();
    } finally {
      setIsPicking(false);
    }
  }

  async function removeReceipt() {
    haptic.warning();
    await setTransactionReceipt(transactionId, null);
  }

  const isImage = receipt?.mimeType?.startsWith('image/') ?? false;

  // 2.3 MAIN RENDER SECTION
  return (
    <View style={styles.card}>
      {/* 3.1 HEADER KARTU */}
      <View style={styles.header}>
        <Feather name="paperclip" size={16} color={COLORS.textSecondary} />
        <Text style={styles.headerTitle}>Struk / Bukti Transaksi</Text>
      </View>

      {!receipt ? (
        // 3.2 BELUM ADA STRUK
        <>
          <Text style={styles.emptyText}>
            Lampirkan foto struk atau file bukti agar pengeluaranmu lebih mudah dicek ulang.
          </Text>
          <View style={styles.actionRow}>
            <Pressable style={styles.actionButton} onPress={openCamera}>
              <Feather name="camera" size={18} color={COLORS.primary} />
              <Text style={styles.actionText}>Foto Struk</Text>
            </Pressable>
            <Pressable style={styles.actionButton} onPress={pickDocument} disabled={isPicking}>
              {isPicking ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : (
                <Feather name="file-plus" size={18} color={COLORS.primary} />
              )}
              <Text style={styles.actionText}>Pilih File</Text>
            </Pressable>
          </View>
        </>
      ) : (
        // 3.3 SUDAH ADA STRUK
        <>
          {isImage ? (
            <Image source={{ uri: receipt.uri }} style={styles.preview} contentFit="cover" />
          ) : (
            <View style={styles.filePlaceholder}>
              <Feather name="file-text" size={32} color={COLORS.primary} />
              <Text style={styles.filePlaceholderText}>Dokumen terlampir</Text>
            </View>
          )}

          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Nama File</Text>
            <Text style={styles.infoValue}>{receipt.name}</Text>

            <Text style={styles.infoLabel}>Ukuran</Text>
            <Text style={styles.infoValue}>{formatBytes(receipt.size)}</Text>

            <Text style={styles.infoLabel}>MIME Type</Text>
            <Text style={styles.infoValue}>{receipt.mimeType ?? 'Tidak diketahui'}</Text>

            <Text style={styles.infoLabel}>Sumber</Text>
            <Text style={styles.infoValue}>
              {receipt.source === 'camera' ? 'Kamera (expo-camera)' : 'File perangkat (expo-document-picker)'}
            </Text>

            <Text style={styles.infoLabel}>URI</Text>
            <Text style={styles.infoUri} numberOfLines={2}>
              {receipt.uri}
            </Text>
          </View>

          <View style={styles.actionRow}>
            <Pressable style={styles.actionButton} onPress={openCamera}>
              <Feather name="camera" size={16} color={COLORS.primary} />
              <Text style={styles.actionText}>Foto Ulang</Text>
            </Pressable>
            <Pressable style={styles.actionButton} onPress={pickDocument} disabled={isPicking}>
              <Feather name="file-plus" size={16} color={COLORS.primary} />
              <Text style={styles.actionText}>Ganti File</Text>
            </Pressable>
            <Pressable style={[styles.actionButton, styles.removeButton]} onPress={removeReceipt}>
              <Feather name="trash-2" size={16} color={COLORS.error} />
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

// 1.4 STYLESHEET SECTION
const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#ECE8E3',
    marginBottom: 24,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#F4F1F8',
  },
  removeButton: {
    flex: 0,
    paddingHorizontal: 14,
    backgroundColor: '#FFF0ED',
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  preview: {
    width: '100%',
    height: 220,
    borderRadius: 14,
    backgroundColor: '#F3EFEA',
  },
  filePlaceholder: {
    height: 120,
    borderRadius: 14,
    backgroundColor: '#F4F1F8',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  filePlaceholderText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  infoBox: {
    backgroundColor: '#FAF8F5',
    borderRadius: 14,
    padding: 14,
  },
  infoLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 6,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  infoUri: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontFamily: 'monospace',
  },
});
