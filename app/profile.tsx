import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Colors } from "@/constants/theme";
import { useAuth } from "@/contexts/AuthContext";
import { useWallet } from "@/contexts/WalletContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import {
  Alert,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { wallet } = useWallet();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          logout();
          router.replace("/login");
        },
      },
    ]);
  };

  const menuItems = [
    {
      id: "account",
      title: "Account Details",
      icon: "person.fill",
      onPress: () =>
        Alert.alert(
          "Account Details",
          `Email: ${user?.email}\nPhone: ${user?.phone}`
        ),
    },
    {
      id: "security",
      title: "Security",
      icon: "lock.fill",
      onPress: () => Alert.alert("Security", "Security settings coming soon"),
    },
    {
      id: "notifications",
      title: "Notifications",
      icon: "bell.fill",
      onPress: () =>
        Alert.alert("Notifications", "Notification settings coming soon"),
    },
    {
      id: "help",
      title: "Help & Support",
      icon: "questionmark.circle.fill",
      onPress: () =>
        Alert.alert("Help", "Contact support at support@interswitch.com"),
    },
    {
      id: "about",
      title: "About",
      icon: "info.circle.fill",
      onPress: () =>
        Alert.alert("About", "Interswitch Pay v1.0.0\nDemo App for Interview"),
    },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ThemedView style={styles.profileSection}>
        <View style={[styles.avatar, { backgroundColor: colors.tint + "20" }]}>
          <IconSymbol name="person.fill" size={48} color={colors.tint} />
        </View>
        <ThemedText type="title" style={styles.name}>
          {user?.name || "User"}
        </ThemedText>
        <ThemedText style={styles.email}>{user?.email}</ThemedText>
        <ThemedText style={styles.phone}>{user?.phone}</ThemedText>
      </ThemedView>

      {/* Wallet Info */}
      <ThemedView style={styles.walletCard}>
        <View style={styles.walletRow}>
          <ThemedText style={styles.walletLabel}>Account Number</ThemedText>
          <ThemedText style={styles.walletValue}>
            {wallet.accountNumber}
          </ThemedText>
        </View>
        <View style={styles.walletRow}>
          <ThemedText style={styles.walletLabel}>Bank</ThemedText>
          <ThemedText style={styles.walletValue}>{wallet.bankName}</ThemedText>
        </View>
        <View style={[styles.walletRow, styles.walletRowLast]}>
          <ThemedText style={styles.walletLabel}>Balance</ThemedText>
          <ThemedText style={[styles.walletValue, styles.balanceValue]}>
            {formatCurrency(wallet.balance)}
          </ThemedText>
        </View>
      </ThemedView>

      {/* Menu Items */}
      <ThemedView style={styles.menuSection}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.menuItem,
              index === menuItems.length - 1 && styles.menuItemLast,
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              item.onPress();
            }}
          >
            <View style={styles.menuItemLeft}>
              <View
                style={[
                  styles.menuIcon,
                  { backgroundColor: colors.tint + "20" },
                ]}
              >
                <IconSymbol
                  name={item.icon as any}
                  size={20}
                  color={colors.tint}
                />
              </View>
              <ThemedText style={styles.menuItemText}>{item.title}</ThemedText>
            </View>
            <IconSymbol name="chevron.right" size={20} color="#999" />
          </TouchableOpacity>
        ))}
      </ThemedView>

      {/* Logout Button */}
      <TouchableOpacity
        style={[styles.logoutButton, { borderColor: "#FF3B30" }]}
        onPress={handleLogout}
      >
        <IconSymbol name="arrow.right.square.fill" size={20} color="#FF3B30" />
        <ThemedText style={[styles.logoutText, { color: "#FF3B30" }]}>
          Sign Out
        </ThemedText>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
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
  profileSection: {
    alignItems: "center",
    marginBottom: 24,
    padding: 12,
    borderRadius: 10,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 4,
  },
  email: {
    fontSize: 16,
    opacity: 0.7,
    marginBottom: 4,
  },
  phone: {
    fontSize: 14,
    opacity: 0.6,
  },
  walletCard: {
    backgroundColor: "#F9F9F9",
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
  },
  walletRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },
  walletRowLast: {
    borderBottomWidth: 0,
  },
  walletLabel: {
    fontSize: 14,
    opacity: 0.7,
  },
  walletValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  balanceValue: {
    fontSize: 18,
    fontWeight: "700",
  },
  menuSection: {
    backgroundColor: "#F9F9F9",
    borderRadius: 12,
    marginBottom: 24,
    overflow: "hidden",
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5E5",
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  menuItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: "500",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    gap: 8,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
