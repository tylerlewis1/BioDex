import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  ScrollView,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { uploadImage } from "../../lib/upload_image";
import { apiFetch } from "@/lib/api";

export default function FullSightingTest() {
  const [noteBody, setNoteBody] = useState("");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusLog, setStatusLog] = useState("Ready to test.");

  const handlePickImage = async (source: "camera" | "library") => {
    try {
      let result: ImagePicker.ImagePickerResult;

      if (source === "camera") {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          Alert.alert("Permission Required", "Camera access is needed.");
          return;
        }
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ["images"],
          quality: 1,
        });
      } else {
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          quality: 1,
        });
      }

      if (!result.canceled) {
        setImageUri(result.assets[0].uri);
      }
    } catch (err: any) {
      Alert.alert("Picker Error", err.message);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setStatusLog("Processing...");

    try {
      const speciesId = 721421; // Hardcoded test species_id
      let imageKey: string | null = null;

      // 1. Upload image to R2 if one was chosen
      if (imageUri) {
        setStatusLog("Compressing & uploading image to R2...");
        imageKey = await uploadImage(imageUri, speciesId);
      }

      // 2. Submit sighting to backend (nulls out empty note or missing image)
      setStatusLog("Saving sighting to database...");
      const payload = {
        species_id: speciesId,
        noteBody: noteBody.trim() ? noteBody.trim() : null,
        image_key: imageKey,
        lat: 43.8138,
        lon: -91.2519,
        time: new Date().toISOString(),
      };

      const { error, data } = await apiFetch("/sighting/create", {
        method: "POST",
        auth: true,
        body: payload,
      });

      if (error) {
        setStatusLog(`SERVER ERROR:\n${JSON.stringify(error, null, 2)}`);
      } else {
        setStatusLog(
          `SUCCESS!\n\nSent Payload:\n${JSON.stringify(payload, null, 2)}\n\nResponse:\n${JSON.stringify(data, null, 2)}`
        );
        // Reset inputs on success
        setNoteBody("");
        setImageUri(null);
      }
    } catch (err: any) {
      setStatusLog(`ERROR:\n${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerClassName="flex-grow justify-center p-6 bg-white gap-4">
      <Text className="text-xl font-bold">Sighting Upload & Note Test</Text>

      {/* Note Input Area */}
      <View>
        <Text className="text-xs font-bold text-gray-500 uppercase mb-1">
          Observation Note (Optional)
        </Text>
        <TextInput
          value={noteBody}
          onChangeText={setNoteBody}
          placeholder="Type a note here (or leave blank for null)..."
          multiline
          textAlignVertical="top"
          className="border border-gray-300 rounded-xl p-3 h-28 text-base"
        />
      </View>

      {/* Image Picker Buttons */}
      <View className="flex-row gap-2">
        <TouchableOpacity
          disabled={loading}
          onPress={() => handlePickImage("camera")}
          className="flex-1 bg-slate-800 py-3 rounded-xl items-center"
        >
          <Text className="text-white font-semibold">Take Photo</Text>
        </TouchableOpacity>

        <TouchableOpacity
          disabled={loading}
          onPress={() => handlePickImage("library")}
          className="flex-1 bg-slate-800 py-3 rounded-xl items-center"
        >
          <Text className="text-white font-semibold">Choose Photo</Text>
        </TouchableOpacity>
      </View>

      {/* Image Preview */}
      {imageUri && (
        <View className="items-center gap-2">
          <Image
            source={{ uri: imageUri }}
            className="w-full h-48 rounded-xl bg-gray-100"
            resizeMode="cover"
          />
          <TouchableOpacity onPress={() => setImageUri(null)}>
            <Text className="text-red-600 font-semibold text-sm">Remove Photo</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Submit Button */}
      <TouchableOpacity
        disabled={loading}
        onPress={handleSubmit}
        className="bg-blue-600 py-4 rounded-xl items-center mt-2"
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-white font-bold text-base">Submit Sighting</Text>
        )}
      </TouchableOpacity>

      {/* Debug Output */}
      <View className="p-4 bg-gray-100 rounded-xl mt-2">
        <Text className="font-mono text-xs text-gray-800">{statusLog}</Text>
      </View>
    </ScrollView>
  );
}
