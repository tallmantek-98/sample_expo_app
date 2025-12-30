import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useTransactions } from "@/contexts/TransactionContext";
import { useWallet } from "@/contexts/WalletContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { ApiService } from "@/services/api";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function SendMoneyScreen() {
  const router = useRouter();
  const { wallet, updateBalance } = useWallet();
  const { addTransaction } = useTransactions();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  const [accountNumber, setAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const validateAccount = async () => {
      if (accountNumber.length === 10) {
        setIsValidating(true);
        try {
          const result = await ApiService.validateAccount(accountNumber);
          if (result.valid && result.name) {
            setRecipientName(result.name);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          } else {
            setRecipientName("");
          }
        } catch (error) {
          setRecipientName("");
        } finally {
          setIsValidating(false);
        }
      } else {
        setRecipientName("");
      }
    };

    const timeoutId = setTimeout(validateAccount, 500);
    return () => clearTimeout(timeoutId);
  }, [accountNumber]);

  const formatCurrency = (value: string) => {
    const numericValue = value.replace(/[^0-9.]/g, "");
    return numericValue;
  };

  const handleAmountChange = (value: string) => {
    const formatted = formatCurrency(value);
    setAmount(formatted);
  };

  const quickAmounts = [1000, 5000, 10000, 50000];

  const handleSend = async () => {
    if (!accountNumber || accountNumber.length !== 10) {
      Alert.alert("Error", "Please enter a valid 10-digit account number");
      return;
    }

    const amountNum = parseFloat(amount);
    if (!amountNum || amountNum <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    if (amountNum > wallet.balance) {
      Alert.alert(
        "Insufficient Balance",
        "You do not have enough funds for this transaction"
      );
      return;
    }

    if (!recipientName) {
      Alert.alert("Error", "Please verify the account number");
      return;
    }

    setIsSubmitting(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const result = await ApiService.transferMoney({
        recipientAccount: accountNumber,
        amount: amountNum,
        description: description || "Transfer",
      });

      if (result.success) {
        updateBalance(-amountNum);

        await addTransaction({
          type: "sent",
          amount: amountNum,
          currency: wallet.currency,
          recipient: recipientName,
          description: description || "Transfer",
          status: "completed",
        });

        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert(
          "Success",
          `Transfer of ${formatCurrencyDisplay(
            amountNum
          )} completed successfully`,
          [
            {
              text: "OK",
              onPress: () => router.back(),
            },
          ]
        );
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert(
          "Error",
          result.message || "Transfer failed. Please try again."
        );
      }
    } catch (error) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatCurrencyDisplay = (value: number | string) => {
    const num = typeof value === "string" ? parseFloat(value) : value;
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
    }).format(num);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
      >
        <ThemedView style={styles.section}>
          <ThemedText style={styles.label}>Account Number</ThemedText>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Enter 10-digit account number"
              placeholderTextColor="#999"
              value={accountNumber}
              onChangeText={setAccountNumber}
              keyboardType="number-pad"
              maxLength={10}
              editable={!isSubmitting}
            />
            {isValidating && (
              <ActivityIndicator
                size="small"
                color={colors.tint}
                style={styles.validator}
              />
            )}
            {!isValidating && recipientName && (
              <IconSymbol
                name="checkmark.circle.fill"
                size={20}
                color="#34C759"
                style={styles.validator}
              />
            )}
          </View>
          {recipientName && (
            <ThemedText style={styles.recipientName}>
              <IconSymbol name="person.fill" size={14} color={colors.tint} />{" "}
              {recipientName}
            </ThemedText>
          )}
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText style={styles.label}>Amount</ThemedText>
          <View style={styles.amountContainer}>
            <ThemedText style={styles.currencySymbol}>₦</ThemedText>
            <TextInput
              style={styles.amountInput}
              placeholder="0.00"
              placeholderTextColor="#999"
              value={amount}
              onChangeText={handleAmountChange}
              keyboardType="decimal-pad"
              editable={!isSubmitting}
            />
          </View>
          {amount && (
            <ThemedText style={styles.amountText}>
              {formatCurrencyDisplay(amount)}
            </ThemedText>
          )}

          <View style={styles.quickAmounts}>
            {quickAmounts.map((quickAmount) => (
              <TouchableOpacity
                key={quickAmount}
                style={[
                  styles.quickAmountButton,
                  { borderColor: colors.tint },
                  amount === quickAmount.toString() && {
                    backgroundColor: colors.tint + "20",
                  },
                ]}
                onPress={() => {
                  setAmount(quickAmount.toString());
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                disabled={isSubmitting}
              >
                <ThemedText
                  style={[
                    styles.quickAmountText,
                    { color: colors.tint },
                    amount === quickAmount.toString() &&
                      styles.quickAmountTextActive,
                  ]}
                >
                  {formatCurrencyDisplay(quickAmount)}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText style={styles.label}>Description (Optional)</ThemedText>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Add a note for this transaction"
            placeholderTextColor="#999"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            editable={!isSubmitting}
          />
        </ThemedView>

        <ThemedView style={styles.balanceInfo}>
          <ThemedText style={styles.balanceLabel}>Available Balance</ThemedText>
          <ThemedText style={styles.balanceAmount}>
            {formatCurrencyDisplay(wallet.balance)}
          </ThemedText>
        </ThemedView>

        {/* Send Button */}
        <TouchableOpacity
          style={[
            styles.sendButton,
            { backgroundColor: colors.tint },
            (isSubmitting || !accountNumber || !amount || !recipientName) &&
              styles.sendButtonDisabled,
          ]}
          onPress={handleSend}
          // disabled={isSubmitting || !accountNumber || !amount || !recipientName}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <ThemedText style={styles.sendButtonText}>Send Money</ThemedText>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 32,
  },
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
  },
  section: {
    marginBottom: 24,
    padding: 10,
    borderRadius: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
    opacity: 0.7,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 12,
    paddingHorizontal: 16,
    backgroundColor: "#F9F9F9",
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 14,
    color: "#000",
  },
  validator: {
    marginLeft: 8,
  },
  recipientName: {
    marginTop: 8,
    fontSize: 14,
    color: "#34C759",
    fontWeight: "500",
  },
  amountContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#007AFF",
    borderRadius: 12,
    paddingHorizontal: 16,
    backgroundColor: "#F0F8FF",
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
  amountText: {
    marginTop: 8,
    fontSize: 14,
    opacity: 0.6,
  },
  quickAmounts: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 16,
  },
  quickAmountButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  quickAmountText: {
    fontSize: 14,
    fontWeight: "500",
  },
  quickAmountTextActive: {
    color: "#007AFF",
    fontWeight: "600",
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
    paddingTop: 14,
  },
  balanceInfo: {
    backgroundColor: "#F9F9F9",
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  balanceLabel: {
    fontSize: 14,
    opacity: 0.7,
  },
  balanceAmount: {
    fontSize: 18,
    fontWeight: "700",
  },
  sendButton: {
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
});
