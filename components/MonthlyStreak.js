import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Colors } from '../constants/Theme';

const MonthlyStreak = ({ data, activeColor }) => {
    return (
        <View style={styles.container}>
            {data.map((day, index) => {
                let color = Colors.surfaceLight; // Default/Future
                if (day.status === 'completed') color = activeColor;
                else if (day.status === 'incomplete') color = Colors.accent;

                return (
                    <View
                        key={day.date}
                        style={[
                            styles.dot,
                            { backgroundColor: color },
                            day.status === 'future' && styles.futureDot
                        ]}
                    />
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 4,
        marginTop: 8,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    futureDot: {
        opacity: 0.2,
    }
});

export default MonthlyStreak;
