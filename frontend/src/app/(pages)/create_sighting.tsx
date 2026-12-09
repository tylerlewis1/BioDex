
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
    View,
    Text,
    TouchableOpacity,
    ActionSheetIOS,
    Platform,
    TextInput,
    Alert,
    Image,
    ScrollView,
    ActivityIndicator,
    Keyboard,
    KeyboardAvoidingView,
} from "react-native";
import { useState } from "react";
import * as Location from 'expo-location';
import { useLocalSearchParams, useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { uploadImage } from "@/lib/upload_image";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { apiFetch } from "@/lib/api";
type createSightingResponse = { success: boolean};
export default function CreateSighting() {
    const insets = useSafeAreaInsets();
    const { id, name } = useLocalSearchParams();
    const nav = useRouter();
    const [lat, setLat] = useState<number | null>(null);
    const [lon, setLon] = useState<number | null>(null);
    const [noteBody, setNoteBody] = useState("");
    const [imageUri, setImageUri] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const openPhotoOptions = () => {
        if (Platform.OS === "ios") {
            ActionSheetIOS.showActionSheetWithOptions(
                {
                    options: ["Cancel", "Take Photo", "Choose from Camera Roll"],
                    cancelButtonIndex: 0,
                },
                (buttonIndex) => {
                    if (buttonIndex === 1) takeImage();
                    if (buttonIndex === 2) selectImage();
                }
            );
        } else {
            Alert.alert("Select Photo", "Choose an option", [
                { text: "Take Photo", onPress: takeImage },
                { text: "Choose from Camera Roll", onPress: selectImage },
                { text: "Cancel", style: "cancel" },
            ]);
        }
    };
    const getLocation = async () => {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                console.error('Permission to access location was denied');
                return;
            }

            const location = await Location.getCurrentPositionAsync();
            setLat(location.coords.latitude);
            setLon(location.coords.longitude);
        } catch (error) {
            console.error('Error getting location:', error);
        }
    };

    const selectImage = async () => {
        setLoading(true);
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.3,
        });

        if (!result.canceled) {
            setImageUri(result.assets[0].uri);
        }
        setLoading(false);
    };

    const takeImage = async () => {
        setLoading(true);
        const { status } = await ImagePicker.requestCameraPermissionsAsync();

        if (status !== "granted") {
            Alert.alert(
                "Permission needed",
                "Camera access is required to take a photo."
            );
            setLoading(false);
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.3,
        });

        if (!result.canceled) {
            setImageUri(result.assets[0].uri);
        }
        setLoading(false);
    };

    const createSighting = async () => {
        setError("");
        setLoading(true);
        try {
            const currentTime = new Date().toISOString();
            let imageKey = null;
            if (imageUri) {
                imageKey = await uploadImage(imageUri, id);
            }
            const payload = {
                species_id: id,
                noteBody: noteBody.trim() ? noteBody.trim() : null,
                image_key: imageKey,
                lat: lat,
                lon: lon,
                time: currentTime,
            };
            const { error, data } = await apiFetch<createSightingResponse>("/sighting/create", {
                method: "POST",
                auth: true,
                body: payload,
            });
            setLoading(false);
            if (error || !data) throw new Error(error?.msg || "There was an error creating the sighting");
            if (data.success) {
                nav.back();
            }
        } catch (e) {
            setError(e instanceof Error ? e.message : "An unexpected error occurred");
            setLoading(false);
            return;
        }
    };

    if (!id || !name) {
        return (
            <View
                className="flex-1 bg-[#07130C] items-center justify-center px-8"
                style={{ paddingTop: insets.top }}
            >
                <FontAwesome
                    name="exclamation-circle"
                    color="#f87171"
                    size={32}
                />

                <Text className="text-white text-lg font-semibold text-center mt-5 mb-6">
                    {error || "No species selected"}
                </Text>

                <TouchableOpacity
                    onPress={() => nav.back()}
                    className="bg-green-500 px-7 py-3 rounded-lg"
                >
                    <Text className="text-[#07130C] font-semibold">
                        Go back
                    </Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-[#07130C]">
            {loading && (
                <View className="absolute top-0 left-0 right-0 bottom-0 z-50 bg-black/60 items-center justify-center">
                    <ActivityIndicator size="large" color="#4ade80" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50" />
                </View>
            )}
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={{ flex: 1 }}
                >                
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                    paddingTop: insets.top + 12,
                    paddingHorizontal: 20,
                    paddingBottom: 130,
                    gap: 28,
                }}
            >
                <View className="flex-row items-center gap-4">
                    <TouchableOpacity
                        onPress={() => nav.goBack()}
                        className="w-10 h-10 rounded-full bg-[#14251A] items-center justify-center"
                    >
                        <FontAwesome
                            name="chevron-left"
                            color="#FFFFFF"
                            size={14}
                        />
                    </TouchableOpacity>

                    <View className="flex-1">
                        <Text className="text-white text-xl font-semibold">
                            Log sighting
                        </Text>
                        <Text
                            className="text-green-400 text-sm mt-0.5"
                            numberOfLines={1}
                        >
                            {name}
                        </Text>
                    </View>
                </View>

                <View className="gap-3">
                    <View className="flex-row items-center justify-between">
                        <Text className="text-white text-base font-semibold">
                            Photo
                        </Text>
                        <Text className="text-gray-500 text-xs">
                            OPTIONAL
                        </Text>
                    </View>

                    {!imageUri ? (
                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={openPhotoOptions}
                            className="h-96 bg-[#10251A] border border-dashed border-[#355640] rounded-xl items-center justify-center"
                        >
                            <FontAwesome
                                name="camera"
                                color="#6FA77B"
                                size={28}
                            />
                            <Text className="text-white font-medium mt-4">
                                Add a photo
                            </Text>
                            <Text className="text-gray-500 text-sm mt-1">
                                Take a photo or choose from your library
                            </Text>
                        </TouchableOpacity>
                    ) : (
                        <View className="gap-3">
                            <View className="relative overflow-hidden rounded-xl">
                                <Image
                                    source={{ uri: imageUri }}
                                    className="w-full h-96"
                                    resizeMode="cover"
                                />

                                <View className="absolute bottom-0 left-0 right-0 p-4 bg-black/40 flex-row items-center justify-between">
                                    <View className="flex-row items-center gap-2">
                                        <FontAwesome
                                            name="check-circle"
                                            color="#86EFAC"
                                            size={15}
                                        />
                                        <Text className="text-white text-sm font-medium">
                                            Photo selected
                                        </Text>
                                    </View>

                                    <TouchableOpacity
                                        onPress={openPhotoOptions}
                                    >
                                        <Text className="text-white text-sm font-medium">
                                            Change
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <TouchableOpacity
                                onPress={() => setImageUri("")}
                                className="flex-row items-center justify-center py-2"
                            >
                                <Text className="text-red-400 text-sm">
                                    Remove photo
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                {/* NOTES */}
                <View className="gap-3">
                    <View className="flex-row items-center justify-between">
                        <Text className="text-white text-base font-semibold">
                            Notes
                        </Text>
                        <Text className="text-gray-500 text-xs">
                            OPTIONAL
                        </Text>
                    </View>

                    <View className="bg-[#10251A] border border-[#263D2D] rounded-xl p-4">
                        <TextInput
                            value={noteBody}
                            onChangeText={setNoteBody}
                            placeholder="Describe what you observed..."
                            placeholderTextColor="#718477"
                            multiline
                            returnKeyType="done"
                            submitBehavior="blurAndSubmit"
                            textAlignVertical="top"
                            className="text-white text-base min-h-32 leading-6"
                        />

                        <View className="border-t border-white/10 mt-3 pt-3 flex-row justify-end">
                            <Text className="text-gray-500 text-xs">
                                {noteBody.length} characters
                            </Text>
                        </View>
                    </View>
                </View>

                <View className="gap-3">
                    <View>
                        <Text className="text-white text-base font-semibold">
                            Location
                        </Text>
                        <Text className="text-gray-500 text-sm mt-1">
                            Where did you encounter this species?
                        </Text>
                    </View>

                    <TouchableOpacity
                        onPress={() => {getLocation()}}
                        activeOpacity={0.8}
                        className="bg-[#10251A] border border-[#263D2D] rounded-xl p-4 flex-row items-center gap-3"
                    >
                        <View className="w-10 h-10 rounded-lg bg-[#1C3826] items-center justify-center">
                            {lat && lon ? (
                                <FontAwesome
                                    name="check"
                                    color="#86B991"
                                    size={19}
                                />
                            ) : (
                                <FontAwesome
                                    name="map-marker"
                                    color="#86B991"
                                    size={19}
                                />
                            )}
                        </View>

                        <View className="flex-1">
                            <Text className="text-white font-medium">
                                Add location
                            </Text>
                            <Text className="text-gray-500 text-xs mt-1">
                                Attach a location to this sighting
                            </Text>
                            <Text className="text-gray-500 text-xs mt-1">
                                {lat && lon ? `Lat: ${lat.toFixed(4)}, Lon: ${lon.toFixed(4)}` : "No location selected"}
                            </Text>
                        </View>

                        <FontAwesome
                            name="chevron-right"
                            color="#718477"
                            size={13}
                        />
                    </TouchableOpacity>
                </View>
            </ScrollView>
            </KeyboardAvoidingView>

            <View
                className="absolute bottom-0 left-0 right-0 px-5 pt-4"
                style={{
                    paddingBottom: Math.max(insets.bottom, 16),
                    backgroundColor: "#07130C",
                    borderTopWidth: 1,
                    borderTopColor: "#263D2D",
                }}
            >
                <TouchableOpacity
                    onPress={() => {createSighting()}}
                    activeOpacity={0.85}
                    className="bg-green-400 rounded-xl py-4 flex-row items-center justify-center gap-2"
                >
                    <FontAwesome
                        name="check"
                        color="#07130C"
                        size={16}
                    />
                    <Text className="text-[#07130C] font-semibold text-base">
                        Log sighting
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}
