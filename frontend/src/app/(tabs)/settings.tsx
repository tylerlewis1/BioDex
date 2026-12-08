import { Text, TouchableOpacity, View, ScrollView, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useUser } from "@/context/userContext";
import { useAuth } from "@/context/authContext";
import { LinearGradient } from "expo-linear-gradient";
import FontAwesome from "@expo/vector-icons/FontAwesome";

export default function Settings() {
    const { removeKey } = useAuth();
    const { removeUser, username, id } = useUser();
    const insets = useSafeAreaInsets();

    const handleLogout = () => {
        removeKey();
        removeUser();
    };

    return (
        <LinearGradient
            colors={["#03170A", "#010A00", "#000600"]}
            style={{ flex: 1, paddingTop: insets.top }}
        >
            <ScrollView
                className="flex-1"
                contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 24, gap: 20 }}
                showsVerticalScrollIndicator={false}
            >
                <View className="mt-2">
                    <Text className="text-white text-4xl font-bold">Settings</Text>
                    <Text className="text-white/45 text-xs mt-1">Manage your account</Text>
                </View>

                <LinearGradient
                    colors={["#123A22", "#092817", "#062013"]}
                    style={{
                        borderRadius: 28,
                        borderWidth: 1,
                        borderColor: "rgba(100,220,130,0.13)",
                        padding: 22,
                        gap: 16,
                    }}
                >
                    <Text className="text-white text-lg font-bold">Account</Text>

                    {/* Centered avatar */}
                    <View className="items-center gap-3 py-2">
                        <View className="w-24 h-24 rounded-full bg-green-900/80 border border-green-400/20 items-center justify-center">
                            {username ? (
                                <Text className="text-green-400 text-4xl font-bold">
                                    {username.charAt(0).toUpperCase()}
                                </Text>
                            ) : (
                                <FontAwesome name="user" color="#82D99B" size={40} />
                            )}
                        </View>
                        <Text className="text-white text-xl font-bold">{username}</Text>
                        <Text className="text-gray-500 text-sm font-bold">UID: {id}</Text>
                    </View>
                </LinearGradient>

                <TouchableOpacity onPress={handleLogout} activeOpacity={0.8}>
                    <View className="bg-red-500/10 border border-red-400/30 rounded-xl px-5 py-3 flex-row items-center justify-center gap-3">
                        <FontAwesome name="sign-out" color="#f87171" size={16} />
                        <Text className="text-red-400 text-base font-semibold">Log out</Text>
                    </View>
                </TouchableOpacity>
            </ScrollView>
        </LinearGradient>
    );
}