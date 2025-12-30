import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import WalletBalanceCard from "@/components/ui/wallet-balance-card";
import { Colors } from "@/constants/theme";
import { useAuth } from "@/contexts/AuthContext";
import { useTransactions } from "@/contexts/TransactionContext";
import { useWallet } from "@/contexts/WalletContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useRouter } from "expo-router";
import {
  Alert,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function DashboardScreen() {
  const router = useRouter();
  const { wallet } = useWallet();
  const { user } = useAuth();
  const { transactions } = useTransactions();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const quickActions = [
    {
      id: "send",
      label: "Send Money",
      icon: "arrow.up.circle.fill",
      color: "#007AFF",
      route: "/send",
    },
    {
      id: "qr",
      label: "Scan QR",
      icon: "qrcode.viewfinder",
      color: "#34C759",
      route: "/qr-scan",
    },
    {
      id: "receive",
      label: "Receive",
      icon: "arrow.down.circle.fill",
      color: "#FF9500",
      route: "/receive",
    },
    {
      id: "history",
      label: "History",
      icon: "clock.fill",
      color: "#AF52DE",
      route: "/(tabs)/transactions",
    },
  ];

  const recentTransactions = transactions.slice(0, 3);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        <ThemedView style={styles.header}>
          <View>
            <ThemedText style={styles.greeting}>Hello,</ThemedText>
            <ThemedText type="title" style={styles.name}>
              {user?.name || "User"}
            </ThemedText>
          </View>
          <TouchableOpacity onPress={() => router.push("/profile")}>
            <IconSymbol
              name="person.circle.fill"
              size={40}
              color={colors.tint}
            />
          </TouchableOpacity>
        </ThemedView>
        <WalletBalanceCard
          balance={wallet.balance}
          accountNumber={wallet.accountNumber}
          bankName={wallet.bankName}
        />
        <ThemedView style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Quick Actions
          </ThemedText>
          <View style={styles.quickActions}>
            {quickActions.map((action) => (
              <TouchableOpacity
                key={action.id}
                style={styles.actionButton}
                onPress={() => {
                  if (action.route === "/receive") {
                    Alert.alert(
                      "Receive Money",
                      `Your account number: ${wallet.accountNumber}`
                    );
                  } else {
                    router.push(action.route as any);
                  }
                }}
              >
                <View
                  style={[
                    styles.actionIcon,
                    { backgroundColor: `${action.color}20` },
                  ]}
                >
                  <IconSymbol
                    name={action.icon as any}
                    size={28}
                    color={action.color}
                  />
                </View>
                <ThemedText style={styles.actionLabel}>
                  {action.label}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </ThemedView>

        <ThemedView style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Recent Transactions
            </ThemedText>
            <TouchableOpacity
              onPress={() => router.push("/(tabs)/transactions")}
            >
              <ThemedText style={[styles.seeAll, { color: colors.tint }]}>
                See All
              </ThemedText>
            </TouchableOpacity>
          </View>
          {recentTransactions.length === 0 ? (
            <ThemedText style={styles.emptyText}>
              No transactions yet
            </ThemedText>
          ) : (
            recentTransactions.map((txn) => (
              <View key={txn.id} style={styles.transactionItem}>
                <View
                  style={[
                    styles.transactionIcon,
                    {
                      backgroundColor:
                        txn.type === "sent" || txn.type === "payment"
                          ? "#FF3B30" + "20"
                          : "#34C759" + "20",
                    },
                  ]}
                >
                  <IconSymbol
                    name={
                      txn.type === "sent" || txn.type === "payment"
                        ? "arrow.up"
                        : "arrow.down"
                    }
                    size={20}
                    color={
                      txn.type === "sent" || txn.type === "payment"
                        ? "#FF3B30"
                        : "#34C759"
                    }
                  />
                </View>
                <View style={styles.transactionDetails}>
                  <ThemedText style={styles.transactionDescription}>
                    {txn.description}
                  </ThemedText>
                  <ThemedText style={styles.transactionDate}>
                    {new Date(txn.date).toLocaleDateString()}
                  </ThemedText>
                </View>
                <ThemedText
                  style={[
                    styles.transactionAmount,
                    {
                      color:
                        txn.type === "sent" || txn.type === "payment"
                          ? "#FF3B30"
                          : "#34C759",
                    },
                  ]}
                >
                  {txn.type === "sent" || txn.type === "payment" ? "-" : "+"}
                  {formatCurrency(txn.amount)}
                </ThemedText>
              </View>
            ))
          )}
        </ThemedView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 12,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  greeting: {
    fontSize: 16,
    opacity: 0.7,
    marginBottom: 4,
  },
  name: {
    fontSize: 28,
    fontWeight: "bold",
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
  accountInfo: {
    flexDirection: "row",
    gap: 8,
  },
  accountText: {
    fontSize: 12,
    opacity: 0.8,
    color: "#fff",
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 8,
    paddingVertical: 12,
    borderRadius: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  quickActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 16,
  },
  actionButton: {
    alignItems: "center",
    width: "22%",
  },
  actionIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 12,
    textAlign: "center",
  },
  seeAll: {
    fontSize: 14,
    fontWeight: "600",
  },
  transactionItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
    opacity: 0.6,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: "600",
  },
  emptyText: {
    textAlign: "center",
    opacity: 0.5,
    paddingVertical: 20,
  },
});
