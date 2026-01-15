import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Colors, Spacing, Typography } from '../constants/Theme';
import { eachDayOfInterval, startOfMonth, endOfMonth, format, isFuture, isToday } from 'date-fns';

const MonthlyProgressHeatmap = ({ habits, completions }) => {
    const now = new Date();
    const start = startOfMonth(now);
    const end = endOfMonth(now);
    const days = eachDayOfInterval({ start, end });

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Monthly Consistency</Text>
            <View style={styles.grid}>
                {days.map((day) => {
                    const dateStr = format(day, 'yyyy-MM-dd');
                    const totalHabits = habits.length;
                    const completedCount = completions[dateStr]?.length || 0;
                    const percentage = totalHabits > 0 ? completedCount / totalHabits : 0;

                    const isFut = isFuture(day) && !isToday(day);

                    // Calculate intensity
                    let opacity = 0.1; // Default/Empty
                    if (!isFut) {
                        opacity = 0.1 + (percentage * 0.9);
                    }

                    return (
                        <View
                            key={dateStr}
                            style={[
                                styles.dayBox,
                                {
                                    backgroundColor: isFut ? Colors.surfaceLight : Colors.primary,
                                    opacity: isFut ? 0.2 : opacity
                                },
                                isToday(day) && styles.todayBox
                            ]}
                        />
                    );
                })}
            </View>
            <View style={styles.legend}>
                <Text style={styles.legendText}>Less</Text>
                <View style={[styles.legendBox, { opacity: 0.2 }]} />
                <View style={[styles.legendBox, { opacity: 0.5 }]} />
                <View style={[styles.legendBox, { opacity: 1 }]} />
                <Text style={styles.legendText}>More</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.surface,
        borderRadius: 24,
        padding: Spacing.lg,
        marginBottom: Spacing.lg,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    title: {
        ...Typography.h2,
        fontSize: 16,
        marginBottom: Spacing.md,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },
    dayBox: {
        width: 12,
        height: 12,
        borderRadius: 3,
    },
    todayBox: {
        borderWidth: 1,
        borderColor: Colors.text,
    },
    legend: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: Spacing.md,
        justifyContent: 'flex-end',
        gap: 4,
    },
    legendText: {
        ...Typography.caption,
        fontSize: 10,
        color: Colors.textSecondary,
    },
    legendBox: {
        width: 10,
        height: 10,
        borderRadius: 2,
        backgroundColor: Colors.primary,
    },
});

export default MonthlyProgressHeatmap;
