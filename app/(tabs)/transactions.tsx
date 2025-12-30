import { useState } from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, View, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useTransactions, TransactionType, TransactionStatus } from '@/contexts/TransactionContext';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Colors } from '@/constants/theme';

export default function TransactionsScreen() {
  const { transactions, getTransactions } = useTransactions();
  const [selectedType, setSelectedType] = useState<TransactionType | 'all'>('all');
  const [selectedStatus, setSelectedStatus] = useState<TransactionStatus | 'all'>('all');
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
  };

  const filteredTransactions = getTransactions({
    type: selectedType !== 'all' ? selectedType : undefined,
    status: selectedStatus !== 'all' ? selectedStatus : undefined,
  });

  const typeFilters: { label: string; value: TransactionType | 'all' }[] = [
    { label: 'All', value: 'all' },
    { label: 'Sent', value: 'sent' },
    { label: 'Received', value: 'received' },
    { label: 'Payments', value: 'payment' },
    { label: 'Deposits', value: 'deposit' },
  ];

  const statusFilters: { label: string; value: TransactionStatus | 'all' }[] = [
    { label: 'All', value: 'all' },
    { label: 'Completed', value: 'completed' },
    { label: 'Pending', value: 'pending' },
    { label: 'Failed', value: 'failed' },
  ];

  const getTransactionIcon = (type: TransactionType) => {
    switch (type) {
      case 'sent':
        return 'arrow.up.circle.fill';
      case 'received':
        return 'arrow.down.circle.fill';
      case 'payment':
        return 'qrcode';
      case 'deposit':
        return 'plus.circle.fill';
      default:
        return 'circle.fill';
    }
  };

  const getTransactionColor = (type: TransactionType) => {
    switch (type) {
      case 'sent':
      case 'payment':
        return '#FF3B30';
      case 'received':
      case 'deposit':
        return '#34C759';
      default:
        return colors.tint;
    }
  };

  const renderTransaction = ({ item }: { item: typeof transactions[0] }) => {
    const iconColor = getTransactionColor(item.type);
    const isDebit = item.type === 'sent' || item.type === 'payment';

    return (
      <View style={styles.transactionCard}>
        <View style={[styles.transactionIcon, { backgroundColor: iconColor + '20' }]}>
          <IconSymbol name={getTransactionIcon(item.type) as any} size={24} color={iconColor} />
        </View>
        <View style={styles.transactionInfo}>
          <ThemedText style={styles.transactionDescription}>{item.description}</ThemedText>
          <View style={styles.transactionMeta}>
            <ThemedText style={styles.transactionDate}>{formatDate(item.date)}</ThemedText>
            {item.recipient && (
              <>
                <ThemedText style={styles.metaSeparator}>•</ThemedText>
                <ThemedText style={styles.transactionRecipient}>{item.recipient}</ThemedText>
              </>
            )}
          </View>
          <View style={styles.transactionReference}>
            <ThemedText style={styles.referenceText}>Ref: {item.reference}</ThemedText>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor:
                    item.status === 'completed'
                      ? '#34C759' + '20'
                      : item.status === 'pending'
                      ? '#FF9500' + '20'
                      : '#FF3B30' + '20',
                },
              ]}>
              <ThemedText
                style={[
                  styles.statusText,
                  {
                    color:
                      item.status === 'completed'
                        ? '#34C759'
                        : item.status === 'pending'
                        ? '#FF9500'
                        : '#FF3B30',
                  },
                ]}>
                {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
              </ThemedText>
            </View>
          </View>
        </View>
        <ThemedText
          style={[
            styles.transactionAmount,
            {
              color: isDebit ? '#FF3B30' : '#34C759',
            },
          ]}>
          {isDebit ? '-' : '+'}
          {formatCurrency(item.amount)}
        </ThemedText>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        {/* Filters */}
        <ThemedView style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
          {typeFilters.map((filter) => (
            <TouchableOpacity
              key={filter.value}
              style={[
                styles.filterButton,
                selectedType === filter.value && {
                  backgroundColor: colors.tint,
                },
              ]}
              onPress={() => setSelectedType(filter.value)}>
              <ThemedText
                style={[
                  styles.filterText,
                  selectedType === filter.value && styles.filterTextActive,
                ]}>
                {filter.label}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filters}>
          {statusFilters.map((filter) => (
            <TouchableOpacity
              key={filter.value}
              style={[
                styles.filterButton,
                selectedStatus === filter.value && {
                  backgroundColor: colors.tint,
                },
              ]}
              onPress={() => setSelectedStatus(filter.value)}>
              <ThemedText
                style={[
                  styles.filterText,
                  selectedStatus === filter.value && styles.filterTextActive,
                ]}>
                {filter.label}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </ThemedView>

      {/* Transactions List */}
      {filteredTransactions.length === 0 ? (
        <ThemedView style={styles.emptyContainer}>
          <IconSymbol name="tray" size={64} color={colors.tint} style={{ opacity: 0.3 }} />
          <ThemedText style={styles.emptyText}>No transactions found</ThemedText>
          <ThemedText style={styles.emptySubtext}>
            Try adjusting your filters or make your first transaction
          </ThemedText>
        </ThemedView>
      ) : (
        <FlatList
          data={filteredTransactions}
          renderItem={renderTransaction}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
      </View>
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
  filtersContainer: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  filters: {
    marginBottom: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: '#F0F0F0',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#fff',
  },
  listContent: {
    padding: 16,
  },
  transactionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  transactionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  transactionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  transactionDate: {
    fontSize: 12,
    opacity: 0.6,
  },
  metaSeparator: {
    marginHorizontal: 6,
    opacity: 0.4,
  },
  transactionRecipient: {
    fontSize: 12,
    opacity: 0.6,
  },
  transactionReference: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  referenceText: {
    fontSize: 11,
    opacity: 0.5,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
  },
  transactionAmount: {
    fontSize: 18,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    opacity: 0.6,
    textAlign: 'center',
  },
});

