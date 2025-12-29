import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useEffect, useState } from 'react';

export const SOSContext = createContext();

export const SOSProvider = ({ children }) => {
    const [maxContacts, setMaxContacts] = useState(5);
    const [customMessage, setCustomMessage] = useState('I need help! This is an emergency.');
    const [includeLocation, setIncludeLocation] = useState(true);
    const [sendTimes, setSendTimes] = useState(3);
    const [delayTime, setDelayTime] = useState(5);

    // Load saved settings from AsyncStorage when app starts
    useEffect(() => {
        const loadSettings = async () => {
            try {
                const savedMax = await AsyncStorage.getItem('maxContacts');
                const savedMsg = await AsyncStorage.getItem('customMessage');
                const savedIncludeLocation = await AsyncStorage.getItem('includeLocation');
                const savedSendTimes = await AsyncStorage.getItem('sendTimes');
                const savedDelayTime = await AsyncStorage.getItem('delayTime');

                if (savedMax) setMaxContacts(parseInt(savedMax));
                if (savedMsg) setCustomMessage(savedMsg);
                if (savedIncludeLocation !== null) setIncludeLocation(savedIncludeLocation === 'true');
                if (savedSendTimes) setSendTimes(parseInt(savedSendTimes));
                if (savedDelayTime) setDelayTime(parseInt(savedDelayTime)); 
            } catch (err) {
                console.log('Error loading SOS settings:', err);
            }
        };

        loadSettings();
    }, []);

    // Helper to save value to AsyncStorage whenever it changes
    const saveSetting = async (key, value) => {
        try {
            await AsyncStorage.setItem(key, value.toString());
        } catch (err) {
            console.log('Error saving SOS setting:', key, err);
        }
    };

    // Wrap setters to also save to AsyncStorage
    const updateMaxContacts = (value) => {
        setMaxContacts(value);
        saveSetting('maxContacts', value);
    };
    const updateCustomMessage = (value) => {
        setCustomMessage(value);
        saveSetting('customMessage', value);
    };
    const updateIncludeLocation = (value) => {
        setIncludeLocation(value);
        saveSetting('includeLocation', value);
    };
    const updateSendTimes = (value) => {
        setSendTimes(value);
        saveSetting('sendTimes', value);
    };
    const updateDelayTime = (value) => {
        setDelayTime(value);
        saveSetting('delayTime', value);
    }

    return (
        <SOSContext.Provider
            value={{
                maxContacts, updateMaxContacts,
                customMessage, updateCustomMessage,
                includeLocation, updateIncludeLocation,
                sendTimes, updateSendTimes,
                delayTime, updateDelayTime
            }}
        >
            {children}
        </SOSContext.Provider>
    );
};
