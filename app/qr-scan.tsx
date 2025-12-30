import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useTransactions } from "@/contexts/TransactionContext";
import { useWallet } from "@/contexts/WalletContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { ApiService } from "@/services/api";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const { width, height } = Dimensions.get("window");

export default function QRScanScreen() {
  const router = useRouter();
  const { wallet, updateBalance } = useWallet();
  const { addTransaction } = useTransactions();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [amount, setAmount] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [qrData, setQrData] = useState<string | null>(null);

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, [permission]);

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    if (scanned || isProcessing) return;

    setScanned(true);
    setQrData(data);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Parse QR data - in real app, this would be more sophisticated
    // For demo, we'll extract account number if present
    const accountMatch = data.match(/account:(\d+)/);
    if (accountMatch) {
      Alert.alert(
        "QR Code Scanned",
        `Account: ${accountMatch[1]}\n\nEnter amount to proceed`,
        [
          { text: "Cancel", onPress: () => setScanned(false), style: "cancel" },
          { text: "Continue", onPress: () => {} },
        ]
      );
    } else {
      Alert.alert(
        "QR Code Scanned",
        `Data: ${data}\n\nEnter amount to proceed`,
        [
          { text: "Cancel", onPress: () => setScanned(false), style: "cancel" },
          { text: "Continue", onPress: () => {} },
        ]
      );
    }
  };

  const handlePayment = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    const amountNum = parseFloat(amount);
    if (amountNum > wallet.balance) {
      Alert.alert(
        "Insufficient Balance",
        "You do not have enough funds for this transaction"
      );
      return;
    }

    setIsProcessing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const result = await ApiService.processQRPayment(qrData || "", amountNum);

      if (result.success) {
        // Update wallet balance
        updateBalance(-amountNum);

        // Add transaction
        await addTransaction({
          type: "payment",
          amount: amountNum,
          currency: wallet.currency,
          description: "QR Code Payment",
          status: "completed",
        });

        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert(
          "Success",
          `Payment of ₦${amountNum.toLocaleString()} completed successfully`,
          [
            {
              text: "OK",
              onPress: () => {
                router.back();
              },
            },
          ]
        );
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert(
          "Error",
          result.message || "Payment failed. Please try again."
        );
        setScanned(false);
      }
    } catch (error) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "An error occurred. Please try again.");
      setScanned(false);
    } finally {
      setIsProcessing(false);
    }
  };

  const formatCurrency = (value: string) => {
    const numericValue = value.replace(/[^0-9.]/g, "");
    return numericValue;
  };

  if (!permission) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={colors.tint} />
        <ThemedText style={styles.message}>
          Requesting camera permission...
        </ThemedText>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <IconSymbol
          name="camera.fill"
          size={64}
          color={colors.tint}
          style={{ opacity: 0.5 }}
        />
        <ThemedText style={styles.message}>
          Camera permission is required
        </ThemedText>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.tint }]}
          onPress={requestPermission}
        >
          <ThemedText style={styles.buttonText}>Grant Permission</ThemedText>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ["qr"],
        }}
      >
        {/* Overlay */}
        <View style={styles.overlay}>
          {/* Top Bar */}
          <View style={styles.topBar}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.closeButton}
            >
              <IconSymbol name="xmark" size={24} color="#fff" />
            </TouchableOpacity>
            <ThemedText style={styles.title}>Scan QR Code</ThemedText>
            <View style={styles.closeButton} />
          </View>

          {/* Scanning Area */}
          <View style={styles.scanArea}>
            <View style={styles.scanFrame}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>
          </View>

          {/* Bottom Section */}
          {scanned && qrData ? (
            <View style={styles.paymentSection}>
              <ThemedView style={styles.paymentCard}>
                <ThemedText style={styles.paymentTitle}>
                  Enter Amount
                </ThemedText>
                <View style={styles.amountContainer}>
                  <ThemedText style={styles.currencySymbol}>₦</ThemedText>
                  <TextInput
                    style={styles.amountInput}
                    placeholder="0.00"
                    placeholderTextColor="#999"
                    value={amount}
                    onChangeText={(text) => setAmount(formatCurrency(text))}
                    keyboardType="decimal-pad"
                    autoFocus
                  />
                </View>
                <View style={styles.paymentActions}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.cancelButton]}
                    onPress={() => {
                      setScanned(false);
                      setQrData(null);
                      setAmount("");
                    }}
                  >
                    <ThemedText style={styles.cancelButtonText}>
                      Cancel
                    </ThemedText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      styles.payButton,
                      { backgroundColor: colors.tint },
                      (!amount || parseFloat(amount) <= 0) &&
                        styles.payButtonDisabled,
                    ]}
                    onPress={handlePayment}
                    disabled={
                      isProcessing || !amount || parseFloat(amount) <= 0
                    }
                  >
                    {isProcessing ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <ThemedText style={styles.payButtonText}>Pay</ThemedText>
                    )}
                  </TouchableOpacity>
                </View>
              </ThemedView>
            </View>
          ) : (
            <View style={styles.bottomSection}>
              <ThemedText style={styles.instruction}>
                Position the QR code within the frame
              </ThemedText>
              <TouchableOpacity
                style={styles.flashButton}
                onPress={() => setScanned(false)}
              >
                <IconSymbol name="arrow.clockwise" size={24} color="#fff" />
                <ThemedText style={styles.flashButtonText}>
                  Scan Again
                </ThemedText>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
  },
  camera: {
    flex: 1,
    width: "100%",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
  },
  scanArea: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scanFrame: {
    width: width * 0.7,
    height: width * 0.7,
    position: "relative",
  },
  corner: {
    position: "absolute",
    width: 30,
    height: 30,
    borderColor: "#fff",
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  bottomSection: {
    padding: 20,
    alignItems: "center",
  },
  instruction: {
    color: "#fff",
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
  },
  flashButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
  },
  flashButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "500",
  },
  paymentSection: {
    padding: 20,
  },
  paymentCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
  },
  paymentTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
    textAlign: "center",
  },
  amountContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#007AFF",
    borderRadius: 12,
    paddingHorizontal: 16,
    backgroundColor: "#F0F8FF",
    marginBottom: 20,
  },
  currencySymbol: {
    fontSize: 24,
    fontWeight: "bold",
    marginRight: 8,
    color: "#007AFF",
  },
  amountInput: {
    flex: 1,
    fontSize: 32,
    fontWeight: "bold",
    paddingVertical: 16,
    color: "#000",
  },
  paymentActions: {
    flexDirection: "row",
    gap: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButton: {
    backgroundColor: "#F0F0F0",
  },
  cancelButtonText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "600",
  },
  payButton: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  payButtonDisabled: {
    opacity: 0.5,
  },
  payButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  message: {
    marginTop: 16,
    fontSize: 16,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  button: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
