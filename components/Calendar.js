import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import {
    format,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    isSameMonth,
    isToday,
    addMonths,
    subMonths,
    isAfter
} from 'date-fns';
import { Colors, Spacing, Typography } from '../constants/Theme';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';

const Calendar = ({ habitId, habitColor, completions, onToggle }) => {
    const [currentMonth, setCurrentMonth] = React.useState(new Date());

    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 }); // Start Monday
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const calendarDays = eachDayOfInterval({
        start: startDate,
        end: endDate,
    });

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

    const weekDays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.monthName}>{format(currentMonth, 'MMMM yyyy')}</Text>
                <View style={styles.headerButtons}>
                    <TouchableOpacity onPress={prevMonth} style={styles.navButton}>
                        <ChevronLeft color={Colors.text} size={24} />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={nextMonth} style={styles.navButton}>
                        <ChevronRight color={Colors.text} size={24} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Week Day Labels */}
            <View style={styles.weekLabels}>
                {weekDays.map((day, index) => (
                    <Text key={index} style={styles.weekLabelText}>{day}</Text>
                ))}
            </View>

            {/* Grid */}
            <View style={styles.grid}>
                {calendarDays.map((day, index) => {
                    const dateStr = format(day, 'yyyy-MM-dd');
                    const isCurrentMonth = isSameMonth(day, monthStart);
                    const isCompleted = completions && completions[dateStr] && completions[dateStr].includes(habitId);
                    const isFuture = isAfter(day, new Date()) && !isToday(day);

                    return (
                        <TouchableOpacity
                            key={dateStr}
                            style={[
                                styles.dayCell,
                                !isCurrentMonth && styles.notCurrentMonth,
                                isCompleted && { backgroundColor: habitColor + '30' },
                                isToday(day) && styles.todayCell
                            ]}
                            onPress={() => !isFuture && onToggle(dateStr, habitId)}
                            disabled={isFuture}
                        >
                            <Text style={[
                                styles.dayText,
                                !isCurrentMonth && styles.notCurrentMonthText,
                                isCompleted && { color: habitColor, fontWeight: '700' },
                                isFuture && styles.futureDayText
                            ]}>
                                {format(day, 'd')}
                            </Text>
                            {isCompleted && (
                                <View style={[styles.dot, { backgroundColor: habitColor }]} />
                            )}
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.surface,
        borderRadius: 24,
        padding: Spacing.md,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.lg,
        paddingHorizontal: Spacing.sm,
    },
    monthName: {
        ...Typography.h2,
        fontSize: 20,
    },
    headerButtons: {
        flexDirection: 'row',
    },
    navButton: {
        padding: Spacing.xs,
        marginLeft: Spacing.md,
    },
    weekLabels: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: Spacing.sm,
    },
    weekLabelText: {
        ...Typography.caption,
        color: Colors.textSecondary,
        width: 40,
        textAlign: 'center',
        fontWeight: '700',
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-start',
    },
    dayCell: {
        width: '14.28%', // 100/7
        aspectRatio: 1,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 12,
        marginVertical: 2,
    },
    dayText: {
        ...Typography.body,
        fontSize: 14,
    },
    notCurrentMonth: {
        opacity: 0.3,
    },
    notCurrentMonthText: {
        color: Colors.textSecondary,
    },
    todayCell: {
        borderColor: Colors.primary,
        borderWidth: 1,
    },
    futureDayText: {
        color: Colors.textSecondary,
        opacity: 0.5,
    },
    dot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        marginTop: 4,
    }
});

export default Calendar;
