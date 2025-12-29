import { LinearGradient } from 'expo-linear-gradient';
import { useContext } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Header from '../components/Header';
import { SOSContext } from "../context/SOSContext";



const SettingsScreen = () => {
    const insets = useSafeAreaInsets();

    const {
        maxContacts, updateMaxContacts,
        customMessage, updateCustomMessage,
        includeLocation, updateIncludeLocation,
        sendTimes, updateSendTimes,
        delayTime, updateDelayTime
    } = useContext(SOSContext);

    return (
        <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
            <LinearGradient
                colors={['#212d4b', '#475882a9', '#eaeae6ff']}
                start={[0, 0]}
                end={[0, 1]}
                style={StyleSheet.absoluteFill}
            />

            <Header title="SOS SETTINGS" />

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                keyboardVerticalOffset={Platform.OS === "ios" ? 80 : 0}
            >

                <ScrollView contentContainerStyle={styles.contentContainer}>

                    {/* Maximum Contacts */}
                    <View style={styles.settingCard}>
                        <Text style={styles.settingTitle}>Maximum Contacts</Text>
                        <TextInput
                            style={styles.input}
                            value={maxContacts.toString()}
                            keyboardType="number-pad"
                            onChangeText={text => updateMaxContacts(Number(text))}
                        />
                    </View>

                    {/* Custom Message */}
                    <View style={styles.settingCard}>
                        <Text style={styles.settingTitle}>Custom Message</Text>
                        <TextInput
                            style={[styles.input, { height: 80 }]}
                            value={customMessage}
                            onChangeText={updateCustomMessage}
                            multiline
                        />
                    </View>

                    {/* Include Location */}
                    <View style={styles.settingCardRow}>
                        <Text style={styles.settingTitle}>Include Location</Text>
                        <Switch
                            value={includeLocation}
                            onValueChange={updateIncludeLocation}
                            trackColor={{ false: '#444', true: '#d55456' }}
                            thumbColor={'#fff'}
                        />
                    </View>

                    {/* Number of Times to Send */}
                    <View style={styles.settingCard}>
                        <Text style={styles.settingTitle}>Number of Times to Send</Text>
                        <TextInput
                            style={styles.input}
                            value={sendTimes.toString()}
                            keyboardType="number-pad"
                            onChangeText={text => updateSendTimes(Number(text))}
                        />
                    </View>

                    {/* delay the message by n seconds */}
                    <View style={styles.settingCard}>
                        <Text style={styles.settingTitle}>Message delay time in seconds</Text>
                        <TextInput
                            style={styles.input}
                            value={delayTime.toString()}
                            keyboardType="number-pad"
                            onChangeText={text => updateDelayTime(Number(text))}
                        />
                    </View>

                    {/* Help / Support */}
                    <TouchableOpacity style={styles.helpButton}>
                        <Text style={styles.helpButtonText}>Help / Support</Text>
                    </TouchableOpacity>

                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
};

export default SettingsScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    contentContainer: {
        padding: 16,
        paddingBottom: 50,
    },
    settingCard: {
        backgroundColor: '#eeeeeeff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#9e9b9bff',
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 4,
    },
    settingCardRow: {
        backgroundColor: '#eeeeeeff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: '#bcb7b7ff',
        shadowOpacity: 0.25,
        shadowRadius: 6,
        elevation: 4,
    },
    settingTitle: {
        color: '#272727ff',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#d6d9e1dc',
        color: '#272727ff',
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 8,
        fontSize: 15,
    },
    helpButton: {
        backgroundColor: '#d55456',
        borderRadius: 12,
        paddingVertical: 14,
        alignItems: 'center',
        marginTop: 8,
    },
    helpButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
});
