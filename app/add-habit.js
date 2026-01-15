import { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { useHabits } from '../context/HabitContext';
import { Colors, Spacing, Typography } from '../constants/Theme';
import { PlusCircle, Info } from 'lucide-react-native';

const COLOR_OPTIONS = [
    Colors.purple,
    Colors.blue,
    Colors.secondary,
    Colors.pink,
    Colors.orange,
    Colors.accent
];

import { Bell, Clock } from 'lucide-react-native';
import { requestPermissions, scheduleReminder } from '../utils/notifications';

export default function AddHabit() {
    const router = useRouter();
    const { addHabit } = useHabits();
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[0]);

    // Notification state
    const [reminderEnabled, setReminderEnabled] = useState(false);
    const [reminderTime, setReminderTime] = useState({ hours: 9, minutes: 0 });

    const toggleReminder = async () => {
        if (!reminderEnabled) {
            const granted = await requestPermissions();
            if (!granted) {
                alert('Notification permissions are required to set reminders.');
                return;
            }
        }
        setReminderEnabled(!reminderEnabled);
    };

    const handleAdd = async () => {
        if (name.trim()) {
            let notificationId = null;

            if (reminderEnabled) {
                const now = new Date();
                const scheduledDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), reminderTime.hours, reminderTime.minutes);
                notificationId = await scheduleReminder(name, scheduledDate);
            }

            addHabit({
                name,
                description,
                color: selectedColor,
                createdAt: new Date().toISOString(),
                reminderEnabled,
                reminderTime: reminderEnabled ? reminderTime : null,
                notificationId,
            });
            router.back();
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.section}>
                    <Text style={styles.label}>Habit Name</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g. Morning Yoga"
                        placeholderTextColor={Colors.textSecondary}
                        value={name}
                        onChangeText={setName}
                    />
                </View>

                <View style={styles.section}>
                    <Text style={styles.label}>Description (Optional)</Text>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="What's your goal?"
                        placeholderTextColor={Colors.textSecondary}
                        value={description}
                        onChangeText={setDescription}
                        multiline
                    />
                </View>

                <View style={styles.section}>
                    <Text style={styles.label}>Choose a Color</Text>
                    <View style={styles.colorGrid}>
                        {COLOR_OPTIONS.map((color) => (
                            <TouchableOpacity
                                key={color}
                                style={[
                                    styles.colorCircle,
                                    { backgroundColor: color },
                                    selectedColor === color && styles.selectedColorCircle
                                ]}
                                onPress={() => setSelectedColor(color)}
                            />
                        ))}
                    </View>
                </View>

                <View style={styles.section}>
                    <View style={styles.reminderHeader}>
                        <View style={styles.labelRow}>
                            <Bell size={20} color={Colors.textSecondary} />
                            <Text style={[styles.label, { marginBottom: 0, marginLeft: 8 }]}>Daily Reminder</Text>
                        </View>
                        <TouchableOpacity
                            onPress={toggleReminder}
                            style={[styles.toggle, reminderEnabled && styles.toggleActive]}
                        >
                            <View style={[styles.toggleCircle, reminderEnabled && styles.toggleCircleActive]} />
                        </TouchableOpacity>
                    </View>

                    {reminderEnabled && (
                        <View style={styles.timePickerContainer}>
                            <Clock size={20} color={Colors.primary} />
                            <View style={styles.timeInputs}>
                                <TextInput
                                    style={styles.timeInput}
                                    value={reminderTime.hours.toString().padStart(2, '0')}
                                    keyboardType="number-pad"
                                    maxLength={2}
                                    onChangeText={(val) => {
                                        const h = parseInt(val) || 0;
                                        if (h >= 0 && h < 24) setReminderTime({ ...reminderTime, hours: h });
                                    }}
                                />
                                <Text style={styles.timeDivider}>:</Text>
                                <TextInput
                                    style={styles.timeInput}
                                    value={reminderTime.minutes.toString().padStart(2, '0')}
                                    keyboardType="number-pad"
                                    maxLength={2}
                                    onChangeText={(val) => {
                                        const m = parseInt(val) || 0;
                                        if (m >= 0 && m < 60) setReminderTime({ ...reminderTime, minutes: m });
                                    }}
                                />
                            </View>
                            <Text style={styles.timeCaption}>(24h format)</Text>
                        </View>
                    )}
                </View>

                <TouchableOpacity
                    style={[styles.button, !name.trim() && styles.buttonDisabled]}
                    onPress={handleAdd}
                    disabled={!name.trim()}
                >
                    <Text style={styles.buttonText}>Start This Habit</Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollContent: {
        padding: Spacing.lg,
    },
    section: {
        marginBottom: Spacing.xl,
    },
    label: {
        ...Typography.body,
        color: Colors.textSecondary,
        marginBottom: Spacing.sm,
        fontWeight: '600',
    },
    input: {
        backgroundColor: Colors.surface,
        borderRadius: 12,
        padding: Spacing.md,
        color: Colors.text,
        fontSize: 16,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    colorGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: Spacing.sm,
    },
    colorCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 3,
        borderColor: 'transparent',
    },
    selectedColorCircle: {
        borderColor: Colors.white,
        transform: [{ scale: 1.1 }],
    },
    button: {
        backgroundColor: Colors.primary,
        padding: Spacing.md,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: Spacing.xl,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    buttonDisabled: {
        opacity: 0.5,
    },
    buttonText: {
        ...Typography.h2,
        fontSize: 18,
        color: Colors.black,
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
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        padding: 2,
    },
    toggleActive: {
        backgroundColor: Colors.primary + '30',
        borderColor: Colors.primary,
    },
    toggleCircle: {
        width: 22,
        height: 22,
        borderRadius: 11,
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
        backgroundColor: Colors.surface,
        padding: Spacing.md,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    timeInputs: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: Spacing.md,
    },
    timeInput: {
        backgroundColor: Colors.surfaceLight,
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
        fontWeight: 'bold',
        marginHorizontal: 4,
    },
    timeCaption: {
        ...Typography.caption,
        marginLeft: Spacing.md,
    }
});
