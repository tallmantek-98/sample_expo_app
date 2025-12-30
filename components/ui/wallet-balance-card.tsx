import { Colors } from "@/constants/theme";
import React, { useState } from "react";
import {
  StyleSheet,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { ThemedText } from "../themed-text";
import { ThemedView } from "../themed-view";
import { IconSymbol } from "./icon-symbol";

const WalletBalanceCard = ({
  balance,
  accountNumber,
  bankName,
}: {
  balance: number;
  accountNumber: string;
  bankName: string;
}) => {
  const [showBalance, setShowBalance] = useState<boolean>(true);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];
  return (
    <ThemedView style={[styles.balanceCard, { backgroundColor: colors.tint }]}>
      <ThemedText style={styles.balanceLabel}>Available Balance</ThemedText>
      <View style={styles.balanceAmountContainer}>
        <ThemedText style={styles.balanceAmount}>
          {showBalance ? formatCurrency(balance) : "*******"}
        </ThemedText>
        <TouchableOpacity onPress={() => setShowBalance(!showBalance)}>
          <IconSymbol
            name={showBalance ? "eye.slash.fill" : "eye.fill"}
            size={20}
            color="#fff"
          />
        </TouchableOpacity>
      </View>
      <View style={styles.accountInfo}>
        <ThemedText style={styles.accountText}>{accountNumber}</ThemedText>
        <ThemedText style={styles.accountText}>• {bankName}</ThemedText>
      </View>
    </ThemedView>
  );
};

export default WalletBalanceCard;

const styles = StyleSheet.create({
  accountInfo: {
    flexDirection: "row",
    gap: 8,
  },
  accountText: {
    fontSize: 12,
    opacity: 0.8,
    color: "#fff",
  },
  balanceCard: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  balanceLabel: {
    fontSize: 14,
    opacity: 0.9,
    marginBottom: 8,
    color: "#fff",
  },
  balanceAmount: {
    fontSize: 25,
    fontWeight: "800",
    marginBottom: 16,
    color: "#fff",
  },
  balanceAmountContainer: {
    display: "flex",
    flexDirection: "row",
    gap: 12,
  },
});
