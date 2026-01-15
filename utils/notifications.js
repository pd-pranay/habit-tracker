import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
    }),
});

// Configure notification channel for Android
if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
    });
}

export const requestPermissions = async () => {
    if (Platform.OS === 'web') return false;
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
    }
    return finalStatus === 'granted';
};

export const scheduleReminder = async (habitName, time) => {
    if (Platform.OS === 'web') {
        console.warn('Notifications are not supported on web in this implementation.');
        return null;
    }

    // Ensure we have a valid Date object
    const scheduledTime = new Date(time);

    // For Android, we need to ensure the channel exists before scheduling
    if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
            name: 'default',
            importance: Notifications.AndroidImportance.MAX,
        });
    }

    const trigger = {
        type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
        hour: scheduledTime.getHours(),
        minute: scheduledTime.getMinutes(),
        repeats: true,
        channelId: 'default', // Required for some Android versions in the trigger
    };

    console.log('Scheduling notification with trigger:', trigger);

    try {
        const id = await Notifications.scheduleNotificationAsync({
            content: {
                title: 'Habit Reminder',
                body: `Time to check in on: ${habitName}`,
                sound: true,
                android: {
                    channelId: 'default',
                },
            },
            trigger,
        });
        return id;
    } catch (error) {
        console.error('Failed to schedule notification:', error);
        return null;
    }
};

export const cancelNotification = async (id) => {
    if (Platform.OS === 'web') return;
    if (id) {
        await Notifications.cancelScheduledNotificationAsync(id);
    }
};
