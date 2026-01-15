import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    TextInput
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useHabits } from '../../context/HabitContext';
import { Colors, Spacing, Typography } from '../../constants/Theme';
import Calendar from '../../components/Calendar';
import { Bell, Clock, Trash2 } from 'lucide-react-native';
import { requestPermissions, scheduleReminder, cancelNotification } from '../../utils/notifications';
import { calculateStreak } from '../../utils/habitUtils';

export default function HabitDetail() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { habits, completions, toggleCompletion, updateHabit, loading } = useHabits();

    const habit = habits.find((h) => h.id === id);

    if (loading || !habit) {
        return (
            <View style={styles.center}>
                <Text style={styles.errorText}>Habit not found</Text>
            </View>
        );
    }

    const streak = calculateStreak(id, completions || {});

    const toggleReminder = async () => {
        let newEnabled = !habit.reminderEnabled;
        let newNotificationId = habit.notificationId;

        if (newEnabled) {
            const granted = await requestPermissions();
            if (!granted) {
                alert('Notification permissions are required.');
                return;
            }
            // Use existing time or default to 9:00
            const time = habit.reminderTime || { hours: 9, minutes: 0 };
            const now = new Date();
            const scheduledDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), time.hours, time.minutes);
            newNotificationId = await scheduleReminder(habit.name, scheduledDate);
        } else {
            await cancelNotification(habit.notificationId);
            newNotificationId = null;
        }

        updateHabit({
            ...habit,
            reminderEnabled: newEnabled,
            notificationId: newNotificationId,
        });
    };

    const updateTime = async (type, val) => {
        const h = type === 'hours' ? (parseInt(val) || 0) : habit.reminderTime.hours;
        const m = type === 'minutes' ? (parseInt(val) || 0) : habit.reminderTime.minutes;

        if (h < 0 || h > 23 || m < 0 || m > 59) return;

        const newTime = { hours: h, minutes: m };

        // Reschedule if enabled
        let newNotificationId = habit.notificationId;
        if (habit.reminderEnabled) {
            await cancelNotification(habit.notificationId);
            const now = new Date();
            const scheduledDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
            newNotificationId = await scheduleReminder(habit.name, scheduledDate);
        }

        updateHabit({
            ...habit,
            reminderTime: newTime,
            notificationId: newNotificationId,
        });
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.header}>
                <View style={[styles.colorBadge, { backgroundColor: habit.color }]} />
                <View style={styles.titleContainer}>
                    <Text style={styles.title}>{habit.name}</Text>
                    {habit.description ? (
                        <Text style={styles.description}>{habit.description}</Text>
                    ) : null}
                </View>
            </View>

            <View style={styles.statsRow}>
                <View style={styles.statBox}>
                    <Text style={styles.statValue}>
                        {(completions ? Object.values(completions).filter(c => c && Array.isArray(c) && c.includes(id)).length : 0)}
                    </Text>
                    <Text style={styles.statLabel}>Total Days</Text>
                </View>
                <View style={styles.statBox}>
                    <Text style={styles.statValue}>
                        {streak}
                    </Text>
                    <Text style={styles.statLabel}>Current Streak</Text>
                </View>
            </View>

            <View style={styles.reminderSection}>
                <View style={styles.reminderHeader}>
                    <View style={styles.labelRow}>
                        <Bell size={20} color={Colors.textSecondary} />
                        <Text style={styles.sectionTitleSmall}>Daily Reminder</Text>
                    </View>
                    <TouchableOpacity
                        onPress={toggleReminder}
                        style={[styles.toggle, habit.reminderEnabled && styles.toggleActive]}
                    >
                        <View style={[styles.toggleCircle, habit.reminderEnabled && styles.toggleCircleActive]} />
                    </TouchableOpacity>
                </View>

                {habit.reminderEnabled && (
                    <View style={styles.timePickerContainer}>
                        <Clock size={20} color={Colors.primary} />
                        <View style={styles.timeInputs}>
                            <TextInput
                                style={styles.timeInput}
                                value={(habit.reminderTime?.hours || 0).toString().padStart(2, '0')}
                                keyboardType="number-pad"
                                maxLength={2}
                                onChangeText={(val) => updateTime('hours', val)}
                            />
                            <Text style={styles.timeDivider}>:</Text>
                            <TextInput
                                style={styles.timeInput}
                                value={(habit.reminderTime?.minutes || 0).toString().padStart(2, '0')}
                                keyboardType="number-pad"
                                maxLength={2}
                                onChangeText={(val) => updateTime('minutes', val)}
                            />
                        </View>
                        <Text style={styles.timeCaption}>(24h format)</Text>
                    </View>
                )}
            </View>

            <Text style={styles.sectionTitle}>History</Text>
            <Calendar
                habitId={habit.id}
                habitColor={habit.color}
                completions={completions}
                onToggle={toggleCompletion}
            />

            <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => {
                    // Could add full delete logic here
                    router.back();
                }}
            >
                <Text style={styles.deleteButtonText}>Archive Habit</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    content: {
        padding: Spacing.lg,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: Spacing.xl,
    },
    colorBadge: {
        width: 24,
        height: 60,
        borderRadius: 8,
        marginRight: Spacing.lg,
    },
    titleContainer: {
        flex: 1,
    },
    title: {
        ...Typography.h1,
        fontSize: 28,
    },
    description: {
        ...Typography.body,
        color: Colors.textSecondary,
        marginTop: 4,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: Spacing.xl,
    },
    statBox: {
        backgroundColor: Colors.surface,
        padding: Spacing.lg,
        borderRadius: 20,
        width: '48%',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
    },
    statValue: {
        ...Typography.h1,
        color: Colors.primary,
    },
    statLabel: {
        ...Typography.caption,
        marginTop: 4,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    sectionTitle: {
        ...Typography.h2,
        marginBottom: Spacing.md,
        marginTop: Spacing.xl,
    },
    sectionTitleSmall: {
        ...Typography.body,
        fontWeight: '700',
        marginLeft: 8,
    },
    reminderSection: {
        backgroundColor: Colors.surface,
        padding: Spacing.md,
        borderRadius: 20,
        marginBottom: Spacing.xl,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    reminderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    labelRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    toggle: {
        width: 50,
        height: 28,
        borderRadius: 14,
        backgroundColor: Colors.surfaceLight,
        padding: 2,
    },
    toggleActive: {
        backgroundColor: Colors.primary + '30',
    },
    toggleCircle: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: Colors.textSecondary,
    },
    toggleCircleActive: {
        backgroundColor: Colors.primary,
        transform: [{ translateX: 22 }],
    },
    timePickerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: Spacing.md,
        backgroundColor: Colors.surfaceLight,
        padding: Spacing.sm,
        borderRadius: 12,
    },
    timeInputs: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: Spacing.md,
    },
    timeInput: {
        backgroundColor: Colors.surface,
        borderRadius: 8,
        padding: Spacing.xs,
        width: 44,
        textAlign: 'center',
        color: Colors.text,
        fontSize: 18,
        fontWeight: '700',
    },
    timeDivider: {
        color: Colors.text,
        fontSize: 18,
        marginHorizontal: 4,
    },
    timeCaption: {
        ...Typography.caption,
        marginLeft: Spacing.md,
    },
    deleteButton: {
        marginTop: Spacing.xl,
        padding: Spacing.md,
        alignItems: 'center',
    },
    deleteButtonText: {
        ...Typography.body,
        color: Colors.accent,
    },
    errorText: {
        ...Typography.h2,
        color: Colors.textSecondary,
    }
});
