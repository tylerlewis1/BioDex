import { useEffect, useState, useCallback } from "react";
import {
  Text,
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { apiFetch } from "@/lib/api";
import getIcon from "@/lib/icon";
import getImage from "@/lib/getImage";
import formatDate from "@/lib/date";
import FontAwesome from "@expo/vector-icons/FontAwesome";

type Sighting = {
  sighting_id: number;
  species_id: number;
  common_name?: string | null;
  scientific_name?: string | null;
  animal_type?: number | null;
  time: string;
  image_key: string | null;
  resolvedImage?: string;
};

export default function Dex() {
  const insets = useSafeAreaInsets();
  const nav = useRouter();
  const [sightings, setSightings] = useState<Sighting[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadSightings = useCallback(async () => {
    try {
      const { data, error } = await apiFetch<Sighting[]>("/sighting/getbyuser", {
        method: "GET",
        auth: true,
      });

      if (error || !data) return;

      const withImages = await Promise.all(
        data.map(async (item) => {
          let resolvedImage = "";
          if (item.image_key) {
            try {
              resolvedImage = await getImage(item.image_key);
            } catch {
              console.log(error)
            }
          }
          return { ...item, resolvedImage };
        })
      );

      setSightings(withImages);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSightings();
  }, [loadSightings]);

  const onRefresh = () => {
    setRefreshing(true);
    loadSightings();
  };

  return (
    <LinearGradient
      colors={["#03170A", "#010A00", "#000600"]}
      style={{ flex: 1, paddingTop: insets.top }}
    >
      <View className="px-5 pt-4 pb-3">
        <Text className="text-white text-3xl font-bold">My BioDex</Text>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#4ade80" />
        </View>
      ) : (
        <FlatList
          data={sightings}
          keyExtractor={(item) => String(item.sighting_id)}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 30 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#4ade80"
              colors={["#4ade80"]}
            />
          }
          ListEmptyComponent={
            <View className="flex-col justify-center items-center gap-5 pt-[50%] ">
              <FontAwesome name="binoculars" size={35} color="#FFFFFF99"/>
              <Text className="text-white/60 text-center ">
                No sightings logged yet.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() =>
                nav.push({
                  pathname: "/(pages)/species_page",
                  params: { id: String(item.species_id) },
                })
              }
              className="bg-green-950/70 border border-white/10 rounded-2xl p-3.5 mb-3 flex-row items-center"
            >
              <View className="w-16 h-16 rounded-xl bg-green-900/50 overflow-hidden items-center justify-center mr-3.5">
                {item.resolvedImage ? (
                  <Image
                    source={{ uri: item.resolvedImage }}
                    style={{ width: 64, height: 64, borderRadius: 12 }}
                    contentFit="cover"
                    transition={200}
                    cachePolicy="memory-disk"
                  />
                ) : (
                  getIcon(Number(item.animal_type ?? 0), 30)
                )}
              </View>

              <View className="flex-1">
                <Text className="text-white font-bold text-base" numberOfLines={1}>
                  {item.common_name || item.scientific_name || `Species #${item.species_id}`}
                </Text>
                <Text className="text-white/50 text-xs mt-1">
                  {formatDate(item.time)}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </LinearGradient>
  );
}
