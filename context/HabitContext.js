import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const HabitContext = createContext();

export const HabitProvider = ({ children }) => {
    const [habits, setHabits] = useState([]);
    const [completions, setCompletions] = useState({}); // { [date]: [habitId1, habitId2] }
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const storedHabits = await AsyncStorage.getItem('habits');
            const storedCompletions = await AsyncStorage.getItem('completions');

            if (storedHabits) setHabits(JSON.parse(storedHabits));
            if (storedCompletions) setCompletions(JSON.parse(storedCompletions));
        } catch (e) {
            console.error('Failed to load habits', e);
        } finally {
            setLoading(false);
        }
    };

    const saveData = async (newHabits, newCompletions) => {
        try {
            await AsyncStorage.setItem('habits', JSON.stringify(newHabits));
            await AsyncStorage.setItem('completions', JSON.stringify(newCompletions));
        } catch (e) {
            console.error('Failed to save habits', e);
        }
    };

    const addHabit = (habit) => {
        const newHabits = [...habits, { ...habit, id: Date.now().toString() }];
        setHabits(newHabits);
        saveData(newHabits, completions);
    };

    const updateHabit = (updatedHabit) => {
        const newHabits = habits.map(h => h.id === updatedHabit.id ? updatedHabit : h);
        setHabits(newHabits);
        saveData(newHabits, completions);
    };

    const toggleCompletion = (date, habitId) => {
        const currentDayCompletions = completions[date] || [];
        let newDayCompletions;

        if (currentDayCompletions.includes(habitId)) {
            newDayCompletions = currentDayCompletions.filter(id => id !== habitId);
        } else {
            newDayCompletions = [...currentDayCompletions, habitId];
        }

        const newCompletions = {
            ...completions,
            [date]: newDayCompletions
        };

        setCompletions(newCompletions);
        saveData(habits, newCompletions);
    };

    return (
        <HabitContext.Provider value={{ habits, completions, addHabit, updateHabit, toggleCompletion, loading }}>
            {children}
        </HabitContext.Provider>
    );
};

export const useHabits = () => useContext(HabitContext);
