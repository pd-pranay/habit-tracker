import { format, subDays, eachDayOfInterval, startOfMonth, endOfMonth, isFuture, isToday } from 'date-fns';

/**
 * Calculates the current streak of a habit.
 * Ends at today or yesterday.
 */
export const calculateStreak = (habitId, completions = {}) => {
    if (!habitId || !completions) return 0;

    let streak = 0;
    let checkDate = new Date();

    // If not completed today, start checking from yesterday
    const todayStr = format(checkDate, 'yyyy-MM-dd');
    if (!(completions[todayStr] && completions[todayStr].includes(habitId))) {
        checkDate = subDays(checkDate, 1);
    }

    // Safety limit to prevent infinite loops (last 365 days)
    for (let i = 0; i < 365; i++) {
        const dateStr = format(checkDate, 'yyyy-MM-dd');
        if (completions[dateStr] && completions[dateStr].includes(habitId)) {
            streak++;
            checkDate = subDays(checkDate, 1);
        } else {
            break;
        }
    }

    return streak;
};

/**
 * Generates data for a line graph (last 14 days by default)
 * Returns array of 0 or 1.
 */
export const getGraphData = (habitId, completions = {}, days = 14) => {
    if (!habitId || !completions) return Array(days).fill(0);

    const data = [];
    for (let i = days - 1; i >= 0; i--) {
        const dateStr = format(subDays(new Date(), i), 'yyyy-MM-dd');
        data.push((completions[dateStr] && completions[dateStr].includes(habitId)) ? 1 : 0);
    }
    return data;
};

/**
 * Gets data for every day of the current month.
 * Returns array: { date, status: 'completed' | 'incomplete' | 'future' }
 */
export const getMonthlyData = (habitId, completions = {}) => {
    if (!habitId || !completions) return [];

    const now = new Date();
    const start = startOfMonth(now);
    const end = endOfMonth(now);

    const days = eachDayOfInterval({ start, end });

    return days.map(day => {
        const dateStr = format(day, 'yyyy-MM-dd');
        const isDone = completions[dateStr] && completions[dateStr].includes(habitId);

        let status = 'incomplete';
        if (isDone) status = 'completed';
        else if (isFuture(day) && !isToday(day)) status = 'future';

        return { date: dateStr, status };
    });
};
