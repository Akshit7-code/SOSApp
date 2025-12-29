import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

const MapCurrentLocation = () => {
    const[location, setLocation] = useState(null);

    useEffect(() => {
        (async () => {
            let { status } = await location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setErrorMsg('Permission to access location was denied');
                return;
            }
            let loc = await location.getCurrentPositionAsync({});
            console.log(loc);
            setLocation(loc);
        })();
    }, []);

    return (
        <View style={styles.container}>
            <MapView
                style={styles.map}
                initialRegion={{
                    latitude: location ? location.coords.latitude : 37.78825,
                    longitude: location ? location.coords.longitude : -122.4324,
                    latitudeDelta: 0.005,
                    longitudeDelta: 0.005,
                }}
            >
                {location && (
                    <Marker
                        coordinate={{
                            latitude: location.coords.latitude,
                            longitude: location.coords.longitude
                        }}
                        title="You are here"
                    />
                )}
            </MapView>

            <View style={styles.locationBox}>
                <Text>Latitude: {location?.coords.latitude}</Text>
                <Text>Longitude: {location?.coords.longitude}</Text>
            </View>
        </View>
    );
}

export default MapCurrentLocation;

const styles = StyleSheet.create({
    container: { flex: 1 },
    map: { width: '100%', height: '70%' },
    locationBox: {
        padding: 15,
        backgroundColor: 'white',
        borderRadius: 10,
        alignItems: 'center',
        margin: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
    },
});