import { useLocalSearchParams, useRouter } from "expo-router";
import {
    View,
    Text,
    TouchableOpacity,
    ActivityIndicator,
    ScrollView,
    RefreshControl,
    Alert
} from "react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { LinearGradient } from "expo-linear-gradient";
import { apiFetch } from "@/lib/api";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import getIcon from "@/lib/icon";
import getImage from "@/lib/getImage";
import formatDate from "@/lib/date";
import ParseLocation from "@/lib/parse_location";
import {Image} from "expo-image";
import { useUser } from "@/context/userContext";
type Species = {
    species_id: number;
    common_name: string | null;
    scientific_name: string | null;
    info: string | null;
    name?: string | null;
    biome?: string | null;
    animal_type: number | null;
};

type Sighting = {
    sighting_id: number;
    species_id: number;
    created_by: string;
    time: string;
    username: string;
    location: object | null;
    image: string | null;
    note: string | null;
};


export default function SpeciesPage() {
    let { id, sighting_id } = useLocalSearchParams() as { id: string; sighting_id: string | null };
    const nav = useRouter();
    const insets = useSafeAreaInsets();
    const [error, setError] = useState("");
    const [data, setData] = useState<Species>();
    const [sightingData, setSightingData] = useState<Sighting[]>([]);
    const [image, setImage] = useState("");
    // storage path of the image currently shown; lets a refresh skip re-fetching the same image
    const imagePathRef = useRef<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const {id: userID} = useUser();
    const fetchSpecies = useCallback(() => {
        const getData = async () => {
            setError("");
            try {
                const [speciesResult, sightingResult] = await Promise.all([
                    apiFetch<Species>("/species/search/id", {
                        method: "POST",
                        auth: true,
                        body: { search_value: id },
                    }),
                    apiFetch<Sighting[]>("/sighting/search/id", {
                        method: "POST",
                        auth: true,
                        body: { id },
                    }),
                ]);
                if (speciesResult.error || sightingResult.error) {
                    setError(
                        speciesResult.error?.msg ||
                        sightingResult.error?.msg ||
                        "Error getting data"
                    );
                    return;
                }
                setData(speciesResult.data ?? undefined);
                const sightings = sightingResult.data ?? [];
                setSightingData(sightings);
                const sightingsWithLocations = await Promise.all(
                    sightings.map(async (s) => {
                        const loc = await ParseLocation(s.location);
                        const formattedLocation =
                            loc.lat === 0 && loc.lon === 0
                                ? "No location data recorded."
                                : `Lat: ${loc.lat.toFixed(5)}, Lon: ${loc.lon.toFixed(5)}${
                                    loc.location ? ` (${loc.location})` : ""
                                }`;
                        return { ...s, formattedLocation };
                    })
                );
                setSightingData(prevSightings => prevSightings.map((s, i) => ({ ...s, formattedLocation: sightingsWithLocations[i]?.formattedLocation })));
                let latestImage;
                if(sighting_id == null){
                    latestImage = sightings.find(s => s.image)?.image;
                } else {
                    latestImage = sightings.find(s => String(s.sighting_id) == sighting_id)?.image;
                }
                // only fetch the image if it's a different one than what's already showing
                if (latestImage && latestImage !== imagePathRef.current) {
                    try {
                        const url = await getImage(latestImage);
                        await Image.prefetch(url, "memory-disk");
                        imagePathRef.current = latestImage;
                        setImage(url);
                    } catch (e) {
                        console.log("Image loading failed:", e);
                    }
                }
            } catch (e) {
                setError(`There was an error: ${e}`);
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        };
        if (id) getData();
        else setLoading(false);
    }, [id, sighting_id]);
    
    useEffect(() => {
        fetchSpecies();
    }, [fetchSpecies]);

    const onRefresh = useCallback(() => {
        fetchSpecies();
    }, [fetchSpecies]);
    const del = () =>{
    Alert.alert(
    `Delete Sighting ${sighting_id}?`,
    "This action cannot be undone.",
    [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: handleDel
      }
    ]
      ,{ cancelable: true });
    }
    const handleDel = async() => {
        try{
            setLoading(true);
            const {data, error} = await apiFetch('/sighting/edit/remove', {
                method: "POST",
                auth: true,
                body: {
                    id: sighting_id
                }
            });
            if(error || !data){
                console.log(error);
            }
            setLoading(false);
            nav.back();
            fetchSpecies();
            return;
        } catch(e){
            setLoading(false);
            console.error(e);
        }
    }
    if (!id || error) {
        return (
            <LinearGradient
                colors={["#03170A", "#010A00", "#000600"]}
                style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 32 }}
            >
                <View className="bg-green-950/70 p-5 rounded-full mb-6">
                    <FontAwesome name="exclamation" color="#f87171" size={30} />
                </View>

                <Text className="text-white text-lg font-bold text-center mb-6">
                    {error || "No species selected"}
                </Text>

                <TouchableOpacity
                    onPress={() => nav.back()}
                    className="bg-green-400 px-8 py-4 rounded-full"
                >
                    <Text className="text-[#010a00] font-semibold">Go back</Text>
                </TouchableOpacity>
            </LinearGradient>
        );
    }

    if (loading) {
        return (
            <LinearGradient
                colors={["#03170A", "#010A00"]}
                style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
            >
                <ActivityIndicator size="large" color="#4ade80" />
            </LinearGradient>
        );
    }

    return (
        <View className="flex-1 bg-[#010a00]">
            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor="#4ade80"
                        colors={["#4ade80"]}
                        progressBackgroundColor="#052e16"
                        progressViewOffset={insets.top + 5}
                    />
                }
                contentContainerStyle={{
                    paddingBottom: insets.bottom + 35,
                    paddingTop: insets.top,
                }}
            >
                <View
                    className="h-[395px] relative"
                    style={{top: -insets.top}}
                >
                    {/* placeholder is always rendered so there's never an empty frame while the image loads */}
                    <LinearGradient
                        colors={["#174A29", "#092A17", "#010A00"]}
                        style={{
                            position: "absolute",
                            width: "100%",
                            height: "100%",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <View className="bg-green-400/10 rounded-full p-10">
                            {getIcon(Number(data?.animal_type), 150)}
                        </View>
                    </LinearGradient>
                    {image ? (
                        <Image
                            source={{ uri: image }}
                            style={{ position: "absolute", width: "100%", height: "100%" }}
                            cachePolicy="memory-disk"
                            contentFit="cover"
                            transition={30}
                        />
                    ) : null}

                    <LinearGradient
                        colors={[
                            "rgba(1,10,0,0.35)",
                            "transparent",
                            "rgba(1,10,0,0.15)",
                            "#010A00",
                        ]}
                        style={{
                            position: "absolute",
                            width: "100%",
                            height: "100%",
                        }}
                    />

                    <View
                        className="absolute left-0 right-0 px-6 flex-row justify-between"
                    >
                        <TouchableOpacity
                            onPress={() => nav.back()}
                            className="bg-black/40 border border-white/10 w-12 h-12 rounded-full items-center justify-center"
                            style={{ top: insets.top + 10 }}

                        >
                            <FontAwesome name="chevron-left" color="white" size={18} />
                        </TouchableOpacity>
                        {sighting_id && ((sightingData.find((s) => String(s.sighting_id) == sighting_id)?.created_by) === userID) &&
                        <TouchableOpacity
                            onPress={() => del()}
                            className="bg-black/40 border border-white/10 w-12 h-12 rounded-full items-center justify-center"
                            style={{ top: insets.top + 10 }}

                        >
                            <FontAwesome name="trash" color="white" size={18} />
                        </TouchableOpacity>

                        }
                    </View>
                    <View className="relative left-6 right-6 gap-2"
                         style={{ top: insets.top + 260 }}
                    >
                        {!data?.biome && (
                            <View className="self-start bg-green-950/90 border border-green-400/20 rounded-full px-4 py-2 flex-row items-center gap-2">
                                <FontAwesome name="globe" color="#4ade80" size={14} />
                                <Text className="text-green-400 font-semibold">
                                    {data?.biome ?? data?.name}
                                </Text>
                            </View>
                        )}

                        <Text className="text-white text-4xl font-bold">
                            {data?.common_name || data?.scientific_name || id}
                        </Text>

                        {data?.scientific_name && (
                            <Text className="text-white/75 text-lg italic">
                                {data.scientific_name}
                            </Text>
                        )}
                    </View>
                </View>

                <View className="px-5 gap-5">

                    <LinearGradient
                        colors={["#123A22", "#092817", "#062013"]}
                        className="rounded-[28px]"
                        style={{
                            borderRadius: 28,
                            borderWidth: 1,
                            borderColor: "rgba(100,220,130,0.13)",
                            padding: 22,
                        }}
                    >
                        <View className="flex-row items-center justify-between mb-3">
                            <Text className="text-white text-lg font-bold">
                                About this species
                            </Text>
                        </View>

                        <Text className="text-white/80 text-base leading-7">
                            {data?.info || "No description available for this species yet."}
                        </Text>
                    </LinearGradient>

                     {(sighting_id && sightingData.find((s) => String(s.sighting_id) == sighting_id)?.note) &&
                        <LinearGradient
                            colors={["#123A22", "#092817", "#062013"]}
                            className="rounded-[28px]"
                            style={{
                                borderRadius: 28,
                                borderWidth: 1,
                                borderColor: "rgba(100,220,130,0.13)",
                                padding: 22,
                            }}
                        >
                            <Text className="text-white text-lg font-bold">
                                    Sighting Notes
                            </Text>
                            <Text className="text-white/80 text-base leading-7">
                                {sightingData.find((s) => String(s.sighting_id) == sighting_id)?.note}
                            </Text>
                        </LinearGradient>
                    }
                    <LinearGradient
                        colors={["#103C21", "#062415"]}
                        style={{
                            borderRadius: 28,
                            borderWidth: 1,
                            borderColor: "rgba(100,220,130,0.12)",
                            padding: 22,
                        }}
                    >
                        <Text className="text-white text-lg font-bold mb-5">
                            The Biodex
                        </Text>

                        <View className="flex-row items-center justify-around">
                            <View className="items-center gap-2">
                                <FontAwesome name="binoculars" color="#82D99B" size={25} />
                                <Text className="text-white text-3xl font-bold">
                                    {sightingData.length}
                                </Text>
                                <Text className="text-white/55 text-xs">
                                    Sightings
                                </Text>
                            </View>

                            <View className="h-16 w-px bg-white/10" />

                            <View className="items-center gap-2">
                                <FontAwesome name="calendar" color="#82D99B" size={24} />
                                <Text className="text-white text-base font-bold">
                                    {sightingData[0]
                                        ? formatDate(sightingData[0].time)
                                        : "N/A"}
                                </Text>
                                <Text className="text-white/55 text-xs">
                                    Last sighted
                                </Text>
                            </View>
                        </View>
                    </LinearGradient>

                    <View className="gap-4 mt-1">
                        <View className="flex-row justify-between items-center">
                            <View>
                                <Text className="text-white text-2xl font-bold">
                                    Your Sightings
                                </Text>
                                <Text className="text-white/45 text-xs mt-1">
                                    Your recorded encounters
                                </Text>
                            </View>

                            <View className="bg-green-950 rounded-full px-4 py-2">
                                <Text className="text-green-400 font-bold text-xs">
                                    {sightingData.length} TOTAL
                                </Text>
                            </View>
                        </View>

                        {sightingData.length > 0 ? (
                            sightingData.map((sighting, index) => (
                                <TouchableOpacity
                                key={sighting.sighting_id}
                                    onPress={() =>{
                                        nav.push({
                                            pathname: "/(pages)/species_page",
                                            params: { id: String(sighting.species_id), sighting_id: String(sighting.sighting_id) },
                                        });
                                    }}
                                >
                                <LinearGradient
                                    colors={["#123A22", "#092817", "#061E12"]}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                    style={{
                                        borderRadius: 24,
                                        borderWidth: 1,
                                        borderColor: "rgba(100,220,130,0.12)",
                                        padding: 17,
                                        gap: 13,
                                    }}
                                >
                                    <View className="flex-row items-center justify-between">
                                        <View className="flex-row items-center gap-3">
                                            <View className="w-11 h-11 rounded-full bg-green-900/80 items-center justify-center">
                                                <FontAwesome
                                                    name="camera"
                                                    color="#82D99B"
                                                    size={18}
                                                />
                                            </View>

                                            <View>
                                                <Text className="text-white font-bold">
                                                    Sighting #{sightingData.length - index}
                                                </Text>
                                                <Text className="text-white/50 text-xs mt-1">
                                                    {formatDate(sighting.time)}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>
                                    <View className="flex-row items-center gap-3">
                                        <FontAwesome
                                            name="user"
                                            color="#82D99B"
                                            size={16}
                                        />
                                        <Text className="text-white/75 text-sm">
                                            Logged by{" "}
                                            <Text className="text-white font-semibold">
                                                {sighting.username || "Unknown"}
                                            </Text>
                                        </Text>
                                    </View>

                                    {sighting.note ? (
                                        <View className="bg-black/20 rounded-2xl p-4 gap-2">
                                            <Text className="text-green-400 text-xs font-bold tracking-wider">
                                                FIELD NOTES
                                            </Text>
                                            <Text className="text-white/85 text-sm leading-6">
                                                {sighting.note}
                                            </Text>
                                        </View>
                                    ) : (
                                        <Text className="text-white/35 text-xs italic">
                                            No field notes recorded.
                                        </Text>
                                    )}
                                    {sighting.formattedLocation ? (
                                        <View className="bg-black/20 rounded-2xl p-4 gap-2">
                                            <View className="flex-row items-center gap-2">
                                                <FontAwesome
                                                    name="map-marker"
                                                    color="#82D99B"
                                                    size={16}
                                                    />

                                                <Text className="text-green-400 text-xs font-bold tracking-wider ">
                                                    LOCATION
                                                </Text>
                                            </View>
                                            <Text className="text-white/85 text-sm leading-6">
                                                {sighting.formattedLocation}
                                            </Text>
                                        </View>
                                    ) : (
                                        <Text className="text-white/35 text-xs italic">
                                            No location data recorded.
                                        </Text>
                                    )}
                                </LinearGradient>
                                </TouchableOpacity>
                            ))
                        ) : (
                            <LinearGradient
                                colors={["#123A22", "#062013"]}
                                style={{
                                    borderRadius: 28,
                                    padding: 30,
                                    alignItems: "center",
                                    gap: 13,
                                }}
                            >
                                <View className="w-16 h-16 rounded-full bg-green-900 items-center justify-center">
                                    <FontAwesome
                                        name="binoculars"
                                        color="#82D99B"
                                        size={28}
                                    />
                                </View>

                                <Text className="text-white text-lg font-bold">
                                    No sightings yet
                                </Text>

                                <Text className="text-white/50 text-sm text-center leading-6">
                                    Your encounters with this species will appear here.
                                    Start exploring to build your collection.
                                </Text>
                            </LinearGradient>
                        )}
                    </View>
                    {data?.species_id != null && (
                        <Text className="text-white/30 text-xs text-center mt-2">
                            BIODEX SPECIES ID {data.species_id}
                        </Text>
                    )}
                </View>
            </ScrollView>
            <TouchableOpacity
                className="absolute bottom-9 left-5 right-5 elevation-md"
                onPress={() => nav.push({pathname: "/(pages)/create_sighting", params: {id: id, name: data?.common_name || data?.scientific_name || ""}})}
            >
                <View className="bg-green-400 border border-green-400/20 rounded-xl px-5 py-3 flex-row items-center justify-center gap-3">
                    <FontAwesome name="binoculars" color="#07130C" size={16} />
                    <Text className="text-[#07130C] text-base font-semibold">
                        Add to Biodex
                    </Text>
                </View>
            </TouchableOpacity>
        </View>
    );
}