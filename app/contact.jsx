import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Contacts from "expo-contacts";
import { LinearGradient } from 'expo-linear-gradient';
import { useContext, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../components/Header';
import { SOSContext } from "../context/SOSContext";

const Contact = () => {
    const dim = useWindowDimensions();
    const [sosContacts, setSosContacts] = useState([]);
    const [search, setSearch] = useState('');

    // phoneContacts = all device contacts (shown inside modal when Add pressed)
    const [phoneContacts, setPhoneContacts] = useState([]);

    const [pickerVisible, setPickerVisible] = useState(false);
    const [loadingContacts, setLoadingContacts] = useState(false);
    const { maxContacts } = useContext(SOSContext);

    const MAX_CONTACTS = maxContacts;

    const openContactPicker = async () => {
        if (sosContacts.length >= MAX_CONTACTS) {
            alert(`You can add up to ${MAX_CONTACTS} contacts.`);
            return;
        }

        try {
            setLoadingContacts(true);
            const { status, canAskAgain } = await Contacts.requestPermissionsAsync();

            if (status !== "granted") {
                setLoadingContacts(false);
                if (!canAskAgain) {
                    alert("Permission blocked. Enable contacts permission from Settings.");
                } else {
                    alert("Permission denied");
                }
                return;
            }

            const { data } = await Contacts.getContactsAsync({
                fields: [Contacts.Fields.PhoneNumbers],
            });

            // Filter and map only those with phone numbers and a name
            const filtered = (data || [])
                .filter(c => c.phoneNumbers && c.phoneNumbers.length > 0)
                .map(c => ({
                    id: c.id,
                    name: c.name || `${c.givenName || ""} ${c.familyName || ""}`.trim(),
                    number: c.phoneNumbers?.[0]?.number || "",
                }))
                .sort((a, b) => a.name.localeCompare(b.name));


            setPhoneContacts(filtered);
            setLoadingContacts(false);
            setPickerVisible(true);
        } catch (err) {
            console.log("Error loading contacts:", err);
            setLoadingContacts(false);
            alert("Could not load contacts. Try again.");
        }
    };

    // When user selects a device contact from modal
    const selectContact = (contact) => {
        if (sosContacts.find(c => c.id === contact.id)) {
            alert("Contact already added.");
            return;
        }

        const newContact = {
            id: contact.id,
            name: contact.name,
            number: contact.number,
        };


        const updatedContacts = [...sosContacts, newContact];
        setSosContacts(updatedContacts);

        saveSOSContacts(updatedContacts); // persist
        setPickerVisible(false);
    };

    useEffect(() => {
        loadSOSContacts();
    }, []);


    const deleteContact = (id) => {
        alert("Contact removed.");
        setSosContacts(prev => prev.filter(contact => contact.id !== id));
    };


    const saveSOSContacts = async (contacts) => {
        try {
            await AsyncStorage.setItem('sosContacts', JSON.stringify(contacts));
        } catch (e) {
            console.log("Error saving contacts:", e);
        }
    };

    // Load selected contacts
    const loadSOSContacts = async () => {
        try {
            const stored = await AsyncStorage.getItem('sosContacts');
            if (stored) {
                setSosContacts(JSON.parse(stored));
            }
        } catch (e) {
            console.log("Error loading contacts:", e);
        }
    };

    const renderSOSItem = ({ item }) => (
        <View style={styles.contactCard}>
            <View style={styles.contactInfo}>
                <MaterialIcons
                    name="person"
                    size={24}
                    color="#d55456"
                    style={{ padding: 8, borderRadius: 50, marginRight: 10, backgroundColor: '#e0e0df' }}
                />
                <View>
                    <Text style={styles.contactName}>{item.name}</Text>
                    <Text style={styles.contactNumber}>{item.number}</Text>
                </View>
            </View>
            <TouchableOpacity onPress={() => deleteContact(item.id)}>
                <MaterialIcons name="close" size={24} color="#fff" />
            </TouchableOpacity>
        </View>
    );

    const filteredPhoneContacts = phoneContacts.filter(contact =>
        contact.name.toLowerCase().includes(search.toLowerCase()) ||
        contact.number.replace(/\s+/g, '').includes(search.replace(/\s+/g, ''))
    );


    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient
                colors={['#212d4b', '#475882a9', '#eaeae6ff']}
                start={[0, 0]}
                end={[0, 1]}
                style={styles.background}
            />

            <Header title="CONTACT" />

            <View style={[styles.listContainer, { width: dim.width - 40, paddingBottom: 170 }]}>
                {sosContacts.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <MaterialIcons
                            name="contact-page"
                            size={60}
                            color="#efefeeff"
                            style={styles.emptyIcon}
                        />

                        <Text style={styles.emptyTitle}>No Contacts Yet</Text>

                        <Text style={styles.emptySubtitle}>
                            Tap the button below to add your first contact.
                        </Text>
                    </View>
                ) : (
                    <FlatList
                        data={sosContacts}
                         keyExtractor={item => item.id + (item.number || '')}
                        renderItem={renderSOSItem}
                        showsVerticalScrollIndicator={false}
                    />
                )}
            </View>

            {/* Bottom Add Contact */}
            <TouchableOpacity style={[styles.fabContainer, { width: dim.width / 2 }]}>
                <TouchableOpacity style={styles.fabInner} onPress={openContactPicker}>
                    <View style={styles.iconCircle}>
                        <MaterialIcons name="add" size={24} color="#fff" />
                    </View>
                    <Text style={styles.fabText}>Add Contact</Text>
                </TouchableOpacity>
            </TouchableOpacity>

            {/* Modal showing phone contacts to choose from */}
            <Modal visible={pickerVisible} animationType="slide" onRequestClose={() => setPickerVisible(false)}>
                <LinearGradient
                    colors={['#212d4b', '#475882a9', '#eaeae6ff']}
                    start={[0, 0]}
                    end={[0, 1]}
                    style={styles.background}
                />
                <SafeAreaView style={styles.modelContainer}>

                    <View style={styles.modelHeader}>
                        <Text style={styles.modelHeaderTitle}>Select Contact</Text>
                        <TouchableOpacity onPress={() => setPickerVisible(false)}>
                            <MaterialIcons name="close" size={28} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.modelSearchBox}>
                        <MaterialIcons name="search" size={22} color="#97a3b5" />
                        <TextInput
                            placeholder="Search contact..."
                            placeholderTextColor="#8FA0B6"
                            style={styles.modelSearchInput}
                            onChangeText={(text) => setSearch(text)}
                        />
                    </View>

                    {loadingContacts ? (
                        <View style={styles.modelLoadingBox}>
                            <ActivityIndicator size="large" color="#fff" />
                        </View>
                    ) : (
                        <FlatList
                            data={filteredPhoneContacts}
                            keyExtractor={item => item.id.toString()}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    onPress={() => selectContact(item)}
                                    style={styles.modelContactCard}
                                >
                                    <View style={styles.modelContactIconBox}>
                                        <MaterialIcons name="person" size={26} color="#d55456" />
                                    </View>

                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.modelContactName}>{item.name || "Unknown"}</Text>
                                        <Text style={styles.modelContactNumber}>
                                            {item.phoneNumbers?.[0]?.number}
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            )}
                        />
                    )}

                </SafeAreaView>

            </Modal>
        </SafeAreaView>
    );
};

export default Contact;

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    background: {
        ...StyleSheet.absoluteFillObject,
    },
    listContainer: {
        flex: 1,
        alignSelf: 'center',
        marginTop: 20,
    },
    contactCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#2c3b63',
        padding: 15,
        borderRadius: 12,
        marginBottom: 15,
        shadowColor: '#e8e8e8b5',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 7,
        elevation: 5,
    },
    contactInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    contactName: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    contactNumber: {
        color: '#ccc',
        fontSize: 14,
        marginTop: 2,
    },
    fabContainer: {
        position: 'absolute',
        bottom: 110,
        alignSelf: 'center',
        borderRadius: 50,
        paddingVertical: 12,
        paddingHorizontal: 20,
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#212d4b',
    },
    fabInner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconCircle: {
        backgroundColor: '#d55456',
        width: 35,
        height: 35,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    fabText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    emptyContainer: {
        marginTop: 80,
        alignSelf: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
        paddingVertical: 50,
        paddingHorizontal: 20,
        borderRadius: 20,
        width: '85%',
    },

    emptyIcon: {
        backgroundColor: '#ffffff20',
        padding: 20,
        borderRadius: 100,
        marginBottom: 15,
    },

    emptyTitle: {
        color: '#fff',
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 6,
    },

    emptySubtitle: {
        color: '#ccc',
        fontSize: 15,
        textAlign: 'center',
        width: '85%',
    },

    // model view 
    modelContainer: {
        flex: 1, // deep blue background for modal
    },
    modelHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 14,
        alignItems: "center",
    },
    modelHeaderTitle: {
        color: "#e0e0df",
        fontSize: 22,
        fontWeight: "700",
    },
    modelSearchBox: {
        backgroundColor: "#1f2f55ff", // nice blue shade for search box
        margin: 12,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 14,
        flexDirection: "row",
        alignItems: "center",
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
    },
    modelSearchInput: {
        marginLeft: 10,
        color: "#e0e0df",
        fontSize: 16,
        flex: 1,
    },
    modelLoadingBox: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    modelContactCard: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 14,
        paddingHorizontal: 16,
        backgroundColor: '#2c3b63',
        marginHorizontal: 12,
        marginVertical: 6,
        borderRadius: 16,
    },
    modelContactIconBox: {
        height: 50,
        width: 50,
        borderRadius: 25,
        backgroundColor: "#e4e2e2ff", // brighter blue circle
        justifyContent: "center",
        alignItems: "center",
        marginRight: 16,
        shadowColor: "#000",
        shadowOpacity: 0.2,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
        elevation: 3,
    },
    modelContactName: {
        color: "#e0e0df",
        fontSize: 16,
        fontWeight: "600",
    },
    modelContactNumber: {
        color: "#c0cfe0",
        fontSize: 13,
        marginTop: 2,
        opacity: 0.85,
    },

});
