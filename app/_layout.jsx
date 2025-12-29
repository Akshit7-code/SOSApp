import { Tabs } from 'expo-router';
import { StatusBar } from "expo-status-bar";
import TabBar from '../components/TabBar';
import { SOSProvider } from '../context/SOSContext';

const _layout = () => {
    return (
        <SOSProvider>

            <StatusBar style="light" translucent backgroundColor="transparent" />
            <Tabs
                tabBar={props => <TabBar {...props} />}
                screenOptions={{
                    headerTransparent: true,
                    headerShown: false,
                    animation: 'fade',
                }}
            >
                <Tabs.Screen
                    name="index"
                    options={{
                        title: "Home"
                    }}
                />
                <Tabs.Screen
                    name="contact"
                    options={{
                        title: "Contact"
                    }}
                />
                <Tabs.Screen
                    name="setting"
                    options={{
                        title: "Setting"
                    }}
                />
            </Tabs>
            
        </SOSProvider>
    )
}

export default _layout