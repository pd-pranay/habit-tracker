import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    FlatList,
    ActivityIndicator
} from 'react-native';
import { useRouter } from 'expo-router';
import { useHabits } from '../context/HabitContext';
import { Colors, Spacing, Typography } from '../constants/Theme';
import { Plus, CheckCircle2, Flame } from 'lucide-react-native';
import { format } from 'date-fns';
import { calculateStreak, getGraphData, getMonthlyData } from '../utils/habitUtils';
import LineGraph from '../components/LineGraph';
import MonthlyStreak from '../components/MonthlyStreak';
import ProgressCircle from '../components/ProgressCircle';
import MonthlyProgressHeatmap from '../components/MonthlyProgressHeatmap';

export default function Dashboard() {
    const router = useRouter();
    const { habits, completions, toggleCompletion, loading } = useHabits();
    const today = format(new Date(), 'yyyy-MM-dd');

    const totalHabits = habits.length;
    const completedToday = totalHabits > 0 ? habits.filter(h => completions[today]?.includes(h.id)).length : 0;
    const completionPercentage = totalHabits > 0 ? (completedToday / totalHabits) * 100 : 0;

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    const renderHabit = ({ item }) => {
        if (!item) return null;

        const isCompletedToday = completions && completions[today] && completions[today].includes(item.id);
        const streak = calculateStreak(item.id, completions || {});
        const graphData = getGraphData(item.id, completions || {}, 14);
        const monthlyData = getMonthlyData(item.id, completions || {});

        return (
            <TouchableOpacity
                style={styles.habitCard}
                onPress={() => router.push(`/habit/${item.id}`)}
            >
                <View style={styles.cardHeader}>
                    <View style={styles.leftSection}>
                        <View style={[styles.colorIndicator, { backgroundColor: item.color }]} />
                        <View style={styles.habitTextContent}>
                            <Text style={styles.habitTitle}>{item.name}</Text>
                            <View style={styles.streakInfo}>
                                <Flame size={14} color={streak > 0 ? Colors.orange : Colors.textSecondary} />
                                <Text style={[
                                    styles.streakText,
                                    { color: streak > 0 ? Colors.orange : Colors.textSecondary }
                                ]}>
                                    {streak} day streak
                                </Text>
                            </View>
                        </View>
                    </View>

                    <TouchableOpacity
                        onPress={() => toggleCompletion(today, item.id)}
                        style={[
                            styles.checkButton,
                            isCompletedToday && { backgroundColor: item.color + '30' }
                        ]}
                    >
                        <CheckCircle2
                            size={36}
                            color={isCompletedToday ? item.color : Colors.textSecondary}
                        />
                    </TouchableOpacity>
                </View>

                <View style={styles.analyticsSection}>
                    <Text style={styles.sectionLabel}>Monthly Progress</Text>
                    <MonthlyStreak data={monthlyData} activeColor={item.color} />

                    <View style={styles.graphFooter}>
                        <LineGraph data={graphData} color={item.color} width={200} height={40} />
                        <Text style={styles.graphLabel}>14-day trend</Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <FlatList
                data={habits}
                keyExtractor={(item) => item.id}
                renderItem={renderHabit}
                contentContainerStyle={styles.listContent}
                ListHeaderComponent={
                    totalHabits > 0 ? (
                        <View>
                            <View style={styles.chartHeader}>
                                <Text style={styles.chartTitle}>Daily Progress</Text>
                                <ProgressCircle percentage={completionPercentage} />
                            </View>
                            <MonthlyProgressHeatmap habits={habits} completions={completions} />
                        </View>
                    ) : null
                }
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyText}>No habits yet. Let's build some!</Text>
                        <TouchableOpacity
                            style={styles.emptyButton}
                            onPress={() => router.push('/add-habit')}
                        >
                            <Text style={styles.emptyButtonText}>Add Your First Habit</Text>
                        </TouchableOpacity>
                    </View>
                }
            />

            <TouchableOpacity
                style={styles.fab}
                onPress={() => router.push('/add-habit')}
            >
                <Plus color={Colors.black} size={32} />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.background,
    },
    listContent: {
        padding: Spacing.md,
        paddingBottom: 100, // Space for FAB
    },
    habitCard: {
        backgroundColor: Colors.surface,
        borderRadius: 24,
        padding: Spacing.lg,
        marginBottom: Spacing.md,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: Spacing.lg,
    },
    leftSection: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    habitTextContent: {
        marginLeft: Spacing.md,
    },
    colorIndicator: {
        width: 6,
        height: 44,
        borderRadius: 3,
    },
    habitTitle: {
        ...Typography.h2,
        fontSize: 20,
    },
    streakInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
    },
    streakText: {
        ...Typography.caption,
        marginLeft: 4,
        fontWeight: '600',
    },
    checkButton: {
        padding: Spacing.xs,
        borderRadius: 12,
    },
    analyticsSection: {
        marginTop: Spacing.sm,
        paddingTop: Spacing.md,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    sectionLabel: {
        ...Typography.caption,
        color: Colors.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 1,
        fontSize: 10,
        fontWeight: '700',
    },
    graphFooter: {
        marginTop: Spacing.lg,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    graphLabel: {
        ...Typography.caption,
        color: Colors.textSecondary,
        fontSize: 10,
    },
    fab: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        backgroundColor: Colors.primary,
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 10,
        elevation: 8,
    },
    emptyState: {
        marginTop: 100,
        alignItems: 'center',
    },
    emptyText: {
        ...Typography.body,
        color: Colors.textSecondary,
        marginBottom: Spacing.lg,
    },
    emptyButton: {
        backgroundColor: Colors.surfaceLight,
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderRadius: 12,
    },
    emptyButtonText: {
        ...Typography.body,
        fontWeight: '600',
        color: Colors.primary,
    },
    chartHeader: {
        alignItems: 'center',
        paddingVertical: Spacing.xl,
        backgroundColor: Colors.surface,
        borderRadius: 32,
        marginBottom: Spacing.lg,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    chartTitle: {
        ...Typography.h2,
        marginBottom: Spacing.md,
    },
});
