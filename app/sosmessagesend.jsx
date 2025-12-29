import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SOSContext } from '../context/SOSContext';

// --- MAIN COLORS ---
const MAIN_COLOR = '#212d4b';
const HIGHLIGHT_COLOR = '#d55456';

export default function SOSMessageSend() {
    const [status, setStatus] = useState('sending'); // sending | success | failed
    // Store logs as objects for better rendering: { name: string, lastSentTime: string, sendCount: number }
    const [messages, setMessages] = useState([]);

    const { customMessage, includeLocation, sendTimes, delayTime } = useContext(SOSContext);

    // Function to update logs without repetition
    const updateLogs = (contact, timeElapsed) => {
        setMessages(prev => {
            const contactName = contact.name || `Contact ${contact.number}`;
            const existingIndex = prev.findIndex(m => m.name === contactName);

            if (existingIndex !== -1) {
                // Update existing contact log
                const newLogs = [...prev];
                newLogs[existingIndex] = {
                    ...newLogs[existingIndex],
                    lastSentTime: `${timeElapsed}s ago`,
                    sendCount: newLogs[existingIndex].sendCount + 1,
                };
                return newLogs;
            } else {
                // Add new contact log
                return [
                    ...prev,
                    { name: contactName, lastSentTime: `${timeElapsed}s ago`, sendCount: 1 }
                ];
            }
        });
    };

    const sendSOSMessages = async () => {
        try {
            setStatus('sending');
            setMessages([]); 

            const stored = await AsyncStorage.getItem('sosContacts');
            if (!stored) {
                alert('No SOS contacts added');
                setStatus('failed');
                return;
            }

            const contacts = JSON.parse(stored);
            if (contacts.length === 0) {
                alert('No SOS contacts added');
                setStatus('failed');
                return;
            }

            let finalMessage = customMessage || 'This is an emergency! Please help me.';

            if (includeLocation) {
                const { status: locStatus } = await Location.requestForegroundPermissionsAsync();
                if (locStatus === 'granted') {
                    const loc = await Location.getCurrentPositionAsync({});
                    const link = `https://maps.google.com/?q=${loc.coords.latitude},${loc.coords.longitude}`;
                    finalMessage += `\nMy location: ${link}`;
                }
            }

            const startTime = Date.now();
            const contactMap = contacts.map((c, i) => ({ ...c, uniqueId: i }));

            // Loop for the number of times to send alerts
            for (let i = 0; i < sendTimes; i++) {
                const sendPromises = contactMap.map(async (contact) => {
                    await new Promise(res => setTimeout(res, 0));
                    const timeElapsed = ((Date.now() - startTime) / 1000).toFixed(0);

                    console.log(`Sending message (Round ${i + 1}) to ${contact.name || `Contact ${contact.uniqueId + 1}`}: ${contact.number}`);

                    updateLogs(contact, timeElapsed);
                });

                await Promise.all(sendPromises);

                if (i < sendTimes - 1) {
                    await new Promise(res => setTimeout(res, delayTime * 1000));
                }
            }

            setStatus('success');
        } catch (err) {
            console.log('SOS Error:', err);
            setStatus('failed');
        }
    };


    useEffect(() => {
        sendSOSMessages();
    }, []);

    // --- Contact Log Renderer (Enhanced Card Look) ---
    const renderContactLog = (contact, index) => (
        <View key={index} style={styles.logCard}>
            <Text style={styles.logContactName}>
                {contact.name}
            </Text>
            <View style={styles.logDetails}>
                <Text style={styles.logCount}>
                    Sent: {contact.sendCount}x
                </Text>
                {/* <Text style={styles.logTime}>
                    {contact.lastSentTime}
                </Text> */}
            </View>
        </View>
    );
    // ----------------------------------------------------


    return (
        <LinearGradient
            // Dark gradient for depth
            colors={[MAIN_COLOR, '#1a243a', '#101520']}
            start={{ x: 0.5, y: 0.0 }}
            end={{ x: 0.5, y: 1.0 }}
            style={styles.background}
        >
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.container}>
                    {/* Status Icon */}
                    <View style={styles.iconContainer}>
                        <View style={[
                            styles.iconCircle,
                            status === 'failed' && styles.failedIconCircle
                        ]}>
                            {status === 'sending' && <ActivityIndicator size="large" color="#fff" />}
                            {status === 'success' && <Ionicons name="checkmark-sharp" size={70} color="#fff" />}
                            {status === 'failed' && <Ionicons name="close-sharp" size={70} color="#fff" />}
                        </View>
                    </View>

                    {/* Main Title */}
                    <Text style={styles.title}>
                        {status === 'sending'
                            ? 'Sending SOS Alerts...'
                            : status === 'success'
                                ? 'SOS Alert Sent Successfully'
                                : 'Failed to Send SOS'}
                    </Text>

                    {/* Contact Status Cards (Dynamic & Consolidated) */}
                    {status !== 'sending' && messages.length > 0 && (
                        <View style={styles.logsContainer}>
                            {messages.map(renderContactLog)}
                        </View>
                    )}

                    {/* Progress Bar & Text (Simulating the bottom bar) */}
                    {status === 'success' && (
                        <View style={styles.progressBarWrapper}>
                            <View style={styles.progressBarContainer}>
                                <View style={styles.progressBarFill} />
                            </View>
                            <Text style={styles.progressBarText}>
                                All Alerts Sent (9s)
                            </Text>
                        </View>
                    )}

                    {/* Subtext for non-success states */}
                    {status !== 'success' && (
                        <Text style={styles.subText}>
                            {status === 'sending' ? 'Please wait, notifying contacts...' : 'Please check your connection and try again.'}
                        </Text>
                    )}

                    {/* RESEND Button */}
                    <TouchableOpacity
                        style={[
                            styles.button,
                            status === 'sending' && styles.disabledButton,
                            status === 'success' && { marginTop: 40 } // Extra space after successful log cards
                        ]}
                        onPress={sendSOSMessages}
                        disabled={status === 'sending'}
                    >
                        <Text style={styles.buttonText}>
                            {status === 'sending' ? 'Sending...' : 'Resend Alert'}
                        </Text>
                    </TouchableOpacity>

                </View>
            </ScrollView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    background: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 25,
        paddingTop: 60,
        paddingBottom: 40,
        alignItems: 'center', // Center content horizontally
    },
    container: {
        flex: 1,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'flex-start',
    },

    // --- ICON AND SUCCESS STYLES ---
    iconContainer: {
        width: 120,
        height: 120,
        marginBottom: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconCircle: {
        width: '100%',
        height: '100%',
        borderRadius: 60,
        borderWidth: 6,
        borderColor: HIGHLIGHT_COLOR, // Highlight color for the glow
        backgroundColor: 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: HIGHLIGHT_COLOR, // Add glow effect
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 18,
        elevation: 15,
    },
    failedIconCircle: {
        borderColor: '#FF0000', // Red for failure
        shadowColor: '#FF0000',
    },
    title: {
        fontSize: 28,
        color: '#fff',
        fontWeight: '900',
        textAlign: 'center',
        marginBottom: 40,
        // Soft text shadow for readability
        textShadowColor: 'rgba(0, 0, 0, 0.75)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
    },
    subText: {
        fontSize: 16,
        color: '#ccc',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 50
    },

    // --- LOG CARDS (DYNAMIC CONTACTS) ---
    logsContainer: {
        width: '100%',
        marginBottom: 20,
        maxWidth: 350, // Constrain width for better look
    },
    logCard: {
        width: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.05)', // Subtle transparent background
        borderRadius: 12,
        padding: 18,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    logContactName: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    logDetails: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logCount: {
        color: HIGHLIGHT_COLOR,
        fontSize: 14,
        fontWeight: 'bold',
        marginRight: 10,
    },
    logTime: {
        color: '#aaa',
        fontSize: 14,
        fontWeight: '400',
    },

    // --- PROGRESS BAR ---
    progressBarWrapper: {
        width: '100%',
        maxWidth: 350,
        alignItems: 'flex-start',
        marginTop: 10,
        marginBottom: 40,
    },
    progressBarContainer: {
        width: '100%',
        height: 6,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 3,
        marginBottom: 8,
    },
    progressBarFill: {
        width: '100%', // Changed to 100% since all alerts are now considered sent
        height: '100%',
        backgroundColor: HIGHLIGHT_COLOR,
        borderRadius: 3,
    },
    progressBarText: {
        color: HIGHLIGHT_COLOR,
        fontSize: 14,
        fontWeight: 'bold',
        alignSelf: 'flex-start',
    },

    // --- RESEND BUTTON ---
    button: {
        width: '80%',
        paddingVertical: 18,
        backgroundColor: HIGHLIGHT_COLOR,
        borderRadius: 15,
        shadowColor: HIGHLIGHT_COLOR,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.6,
        shadowRadius: 15,
        elevation: 10,
        alignItems: 'center',
    },
    disabledButton: {
        backgroundColor: 'rgba(213, 84, 86, 0.5)',
        shadowOpacity: 0.1,
        elevation: 1,
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '900'
    },
});