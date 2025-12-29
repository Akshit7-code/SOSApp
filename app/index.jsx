import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from "react";
import { Animated, Image, PermissionsAndroid, Platform, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../components/Header';


const Index = () => {
    const dim = useWindowDimensions();
    const router = useRouter();

    // Inside component
    const wave1 = useRef(new Animated.Value(0)).current;
    const wave2 = useRef(new Animated.Value(0)).current;
    const wave3 = useRef(new Animated.Value(0)).current;
    const [sosStatus, setSosStatus] = useState('idle');


    const checkSMSPermission = async () => {
        if (Platform.OS !== 'android') return true;

        const stored = await AsyncStorage.getItem('smsPermission');
        if (stored === 'granted') return true;

        const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.SEND_SMS,
            {
                title: "SOS App SMS Permission",
                message: "SOS App needs access to send emergency messages automatically",
                buttonNeutral: "Ask Me Later",
                buttonNegative: "Cancel",
                buttonPositive: "OK"
            }
        );

        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
            await AsyncStorage.setItem('smsPermission', 'granted');
            return true;
        } else {
            await AsyncStorage.setItem('smsPermission', 'denied');
            return false;
        }
    };

    useEffect(() => {
        const createWave = (wave, duration, delay) => {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(wave, {
                        toValue: 1,
                        duration,
                        delay,
                        useNativeDriver: true,
                    }),
                    Animated.timing(wave, {
                        toValue: 0,
                        duration: 0,
                        useNativeDriver: true,
                    }),
                ])
            ).start();
        };

        createWave(wave1, 2200, 0);
        createWave(wave2, 2500, 400);
        createWave(wave3, 2800, 800);
    }, []);

    

    const handleSOS = () => {
        // Immediately navigate to SOS screen
        router.replace("sosmessagesend");
    };

    // Interpolate scale and opacity for smooth natural fading
    const wave1Style = {
        transform: [{ scale: wave1.interpolate({ inputRange: [0, 1], outputRange: [1, 1.5] }) }],
        opacity: wave1.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }),
    };

    const wave2Style = {
        transform: [{ scale: wave2.interpolate({ inputRange: [0, 1], outputRange: [1, 1.8] }) }],
        opacity: wave2.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }),
    };

    const wave3Style = {
        transform: [{ scale: wave3.interpolate({ inputRange: [0, 1], outputRange: [1, 1.0] }) }],
        opacity: wave3.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }),
    };

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient
                colors={['#212d4b', '#8898bfa9', '#eaeae6ff']}
                start={[0, 0]}
                end={[0, 1]}
                style={styles.background}
            />

            <Header title="HOME" />

            <View style={{ flex: 1, justifyContent: 'flex-start', alignItems: 'center', gap: 40, marginTop: 15 }}>
                {/* Image container */}
                <View style={styles.imageContainer}>
                    <Image
                        source={require('../assets/images/image.png')}
                        style={{
                            width: dim.width - 40,
                            height: dim.height / 2.7,
                            borderRadius: 15,
                        }}
                    />

                    {/* SOS Button overlapping the bottom half of the image */}
                    <View style={styles.sosContainer}>
                        {/* Waves */}
                        <Animated.View style={[styles.wave, wave1Style]} />
                        <Animated.View style={[styles.wave, wave2Style]} />
                        <Animated.View style={[styles.wave, wave3Style]} />

                        <TouchableOpacity
                            onPress={handleSOS}
                            activeOpacity={0.7}
                            style={styles.sosButton}
                        >
                            <Text style={styles.sosText}>SOS</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Heading below image + button */}
                <View style={styles.headingContainer}>
                    <Text style={styles.headingText}>Tap to Send{"\n"}Emergency Alert</Text>
                </View>

                {/* Three Action Buttons */}
                <View style={[styles.actionButtonsContainer, { width: dim.width - 40 }]}>
                    <TouchableOpacity style={styles.actionButton}>
                        {/* <Ionicons name="call-outline" size={20} color="#d55456" style={{ marginRight: 8 }} /> */}
                        <Text style={styles.actionText}>Call Police</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionButton}>
                        {/* <Ionicons name="chatbubble-outline" size={20} color="#d55456" style={{ marginRight: 8 }} /> */}
                        <Text style={styles.actionText}>Message</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.actionButton}>
                        {/* <Ionicons name="location-outline" size={20} color="#d55456" style={{ marginRight: 8 }} /> */}
                        <Text style={styles.actionText}>Locate</Text>
                    </TouchableOpacity>
                </View>

            </View>
        </SafeAreaView>
    );

};

export default Index;
const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    background: {
        ...StyleSheet.absoluteFillObject,
    },

    imageContainer: {
        width: '100%',
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 80, // to make space for SOS button overlapping
    },

    sosContainer: {
        width: 220,
        height: 220,
        justifyContent: "center",
        alignItems: "center",
        position: "absolute",
        bottom: -110, // half overlapping image
    },

    wave: {
        position: "absolute",
        width: 220,
        height: 220,
        borderRadius: 110,
        backgroundColor: "rgba(213, 84, 86, 0.35)",
    },

    sosButton: {
        width: 180,
        height: 180,
        borderRadius: 90,
        backgroundColor: "#d55456",
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#ff00007c",
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 40,
        elevation: 40,
        borderWidth: 5,
        borderColor: "rgba(255, 255, 255, 1)",
    },

    sosText: {
        color: "#fff",
        fontSize: 48,
        fontWeight: "900",
        letterSpacing: 3,
    },

    headingContainer: { alignItems: 'center', marginTop: 30 },
    headingText: { color: '#212d4b', fontWeight: 'bold', fontSize: 36, textAlign: 'center' },

    actionButtonsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: -10, // closer to heading
    },
    actionButton: {
        flex: 1,
        marginHorizontal: 5,
        backgroundColor: '#212d4b',
        paddingVertical: 15,
        borderRadius: 13,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'column', // icon + text in row
        borderWidth: 2,
        borderColor: '#fff',
        shadowColor: '#d55456',
        shadowOffset: { width: 0, height: -5 },
        shadowOpacity: 0.9,
        shadowRadius: 25,
        elevation: 10,
    },
    actionText: { color: '#fff', fontWeight: 'bold', fontSize: 17, letterSpacing: 1 },

});
