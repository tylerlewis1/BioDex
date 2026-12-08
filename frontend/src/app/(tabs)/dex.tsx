import { useEffect, useState, useCallback, memo, JSXElementConstructor } from "react";
import {
  Text,
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import ReanimatedSwipeable, {SwipeableMethods} from "react-native-gesture-handler/ReanimatedSwipeable";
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
};

const urlCache = new Map<string, string>();

type SightingRowProps = {
  item: Sighting;
  onPress: (speciesId: number, sighting_id: number) => void;
};

const SightingRow = memo(function SightingRow({ item, onPress }: SightingRowProps) {
  const [uri, setUri] = useState<string | null>(() =>
    item.image_key ? urlCache.get(item.image_key) ?? null : null
  );

  useEffect(() => {
    let active = true;
    if (!item.image_key || uri) return;

    getImage(item.image_key)
      .then((resolved) => {
        if (active && resolved) {
          urlCache.set(item.image_key!, resolved);
          setUri(resolved);
        }
      })
      .catch((e) => {console.log(e)});

    return () => {
      active = false;
    };
  }, [item.image_key, uri]);

  return (
    <TouchableOpacity
      onPress={() => onPress(item.species_id, item.sighting_id)}
      className="bg-green-950/70 border border-white/10 rounded-2xl p-3.5 mb-3 flex-row items-center"
    >
      <View className="w-16 h-16 rounded-xl bg-green-900/50 overflow-hidden items-center justify-center mr-3.5">
        {uri && item.image_key ? (
          <Image
            source={{
              uri,
              cacheKey: item.image_key,
            }}
            style={{ width: 64, height: 64, borderRadius: 12 }}
            contentFit="cover"
            cachePolicy="memory-disk"
            recyclingKey={String(item.sighting_id)}
            transition={urlCache.has(item.image_key) ? 0 : 150}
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
        <Text>{item.sighting_id}</Text>
      </View>
    </TouchableOpacity>
  );
});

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

      if (!error && data) {
        setSightings(data);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSightings();
  }, [loadSightings]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadSightings();
  }, [loadSightings]);

  const handlePress = useCallback(
    (speciesId: number, sighting_id: number) => {
      nav.push({
        pathname: "/(pages)/species_page",
        params: { id: String(speciesId), sighting_id: String(sighting_id) },
      });
    },
    [nav]
  );

  const renderItem = useCallback(
    ({ item }: { item: Sighting }) => (
      <SightingRow item={item} onPress={handlePress} />
    ),
    [handlePress]
  );
  return (
    <View style={{ flex: 1, backgroundColor: "#010A00", paddingTop: insets.top }}>
      <LinearGradient
        colors={["#03170A", "#010A00", "#000600"]}
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      />

      <View className="px-5 pt-4 pb-3">
        <Text className="text-white text-3xl font-bold">My BioDex</Text>
      </View>

      <FlatList
        data={sightings}
        keyExtractor={(item) => String(item.sighting_id)}
        renderItem={renderItem}
        windowSize={5}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 30,
          flexGrow: 1,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#4ade80"
            colors={["#4ade80"]}
            progressBackgroundColor="#052e16"
          />
        }
        ListEmptyComponent={
          loading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator size="large" color="#4ade80" />
            </View>
          ) : (
            <View className="flex-1 justify-center items-center gap-5">
              <FontAwesome name="binoculars" size={35} color="#FFFFFF99" />
              <Text className="text-white/60 text-center">
                No sightings logged yet.
              </Text>
            </View>
          )
        }
      />
    </View>
  );
}
