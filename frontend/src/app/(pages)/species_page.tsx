import { useLocalSearchParams, useRouter } from "expo-router";
import { View, Text, TouchableOpacity, ActivityIndicator, ScrollView, Image } from "react-native";
import { useEffect, useState } from "react";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { apiFetch } from "@/lib/api";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import getIcon from "@/lib/icon";
import getImage from "@/lib/getImage";
type Species = {
    species_id: number;
    common_name: string | null;
    scientific_name: string | null;
    info: string | null;
    name?: string | null;
    biome?: string | null;
    animal_type: number| null;
};

type Sighting = {
    sighting_id: number,
    species_id: number,
    time: any,
    username: string,
    location: object | null,
    image: string | null,
    note: string | null
}

export default function SpeciesPage() {
    const { id } = useLocalSearchParams<{id: string}>();
    const nav = useRouter();
    const insets = useSafeAreaInsets();
    const [error, setError] = useState("");
    const [data, setData] = useState<Species>();
    const [sightingData, setSightingData] = useState<Array<Sighting>>([]);
    const [image, setImage] = useState<string>("");
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        const getData = async () => {
            try{    
                const { data, error } = await apiFetch<Species>("/species/search/id", {
                    method: "POST",
                    auth: true,
                    body: { search_value: id },
                });
                const { data: sightingData, error: sightingError } = await apiFetch<Sighting[]>("/sighting/search/id", {
                    method: "POST",
                    auth: true,
                    body: { id: id },
                });
                if (error || sightingError) {
                    setError((error?.msg || sightingError?.msg) || "Error getting data");
                    setLoading(false);
                    return;
                }
                setData(data ?? undefined);
                setSightingData(sightingData ?? []);
                const sightingImage = sightingData?.[0]?.image;
                if (sightingImage) {
                    const url = await getImage(sightingImage);
                    setImage(url);
                }
                setLoading(false);
            } catch (error){
                setError(`There was an error ${error}`);
            }
        
        };
        getData();
    }, [id]);
    if (!id || error) {
        return (
            <View className="flex-1 bg-[#010a00] items-center justify-center gap-6 px-8">
                <View className="bg-green-950/70 p-5 rounded-full">
                    <FontAwesome name="exclamation" color="#f87171" size={30} />
                </View>
                <Text className="text-white text-lg font-bold text-center">
                    {error || "No species selected"}
                </Text>
                <TouchableOpacity onPress={() => nav.back()} className="bg-green-400 px-8 py-4 rounded-full">
                    <Text className="text-[#010a00] font-semibold">Go back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const title = data?.common_name || data?.scientific_name || "Species";
    const biome = data?.biome ?? data?.name;

    return (
        <View className="flex-1 bg-[#010a00]" style={{ paddingTop: insets.top + 10 }}>
            <View className="px-4 pb-3">
                <View className="flex-row items-center gap-4">
                    <TouchableOpacity onPress={() => nav.back()} className="bg-green-950/70 p-3 rounded-full">
                        <FontAwesome name="chevron-left" color="white" size={18} />
                    </TouchableOpacity>
                    {!loading && (
                        <View className="flex-1">
                            <Text className="text-white font-bold text-3xl" numberOfLines={2}>
                                {title}
                            </Text>
                            {data?.scientific_name ? (
                                <Text className="text-white/70 text-sm italic" numberOfLines={1}>
                                    {data.scientific_name}
                                </Text>
                            ) : null}
                        </View>
                    )}
                </View>
            </View>

            {loading ? (
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#4ade80" />
                </View>
            ) : (
                <ScrollView
                    className="flex-1"
                    contentContainerStyle={{
                        paddingHorizontal: 16,
                        paddingBottom: insets.bottom,
                        gap: 12,
                    }}
                >
                    {biome ? (
                        <View className="self-start flex-row items-center gap-2 bg-green-950/70 rounded-full px-4 py-2">
                            <FontAwesome name="globe" color="#4ade80" size={14} />
                            <Text className="text-green-400 font-semibold">{biome}</Text>
                        </View>
                    ) : null}
                    {(image != "") ? (
                            <Image 
                                className="w-full h-[50vh] rounded-3xl"
                                resizeMode="cover"
                                source={{ uri: image}} 
                            />
                    ) : (
                         <View className="bg-green-950/70 rounded-3xl p-10">
                            {getIcon(Number(data?.animal_type), 250)}
                        </View>
                    )}
                    
                    <View className="bg-green-950/70 rounded-3xl p-5">
                        <Text className="text-white/60 text-xs mb-2">About</Text>
                        <Text className="text-white text-base leading-6">
                            {data?.info || "No description yet."}
                        </Text>
                    </View>
                    <View className="bg-green-950/70 rounded-3xl p-5">
                        <Text className="text-white/60 text-xs mb-2">BioDex Info</Text>
                        <Text className="text-white text-base leading-6">
                            Last Sighting: {sightingData.length > 0 ? (sightingData[0].time || "Not recorded") : "Never sighted"}
                        </Text>
                        <Text className="text-white text-base leading-6">
                            Last Logged By: {sightingData.length > 0 ? (sightingData[0].username || "Not recorded") : "Never sighted"}
                        </Text>
                    </View>
                   
                    <View className="bg-green-950/70 rounded-3xl p-5">
                        <Text className="text-white/60 text-xs mb-2">Last Note</Text>
                        <Text className="text-white/80 text-sm leading-6">
                            Author: {sightingData.length > 0 ? (sightingData[0].username || "Not recorded") : "Never sighted"}
                        </Text>
                        {sightingData[0]?.note != null ? (
                            <Text className="text-white text-base leading-6">
                                {sightingData[0].note}
                            </Text>
                        ) : (
                            <Text className="text-white/50 text-base leading-6">
                                No note recorded.
                            </Text>
                        )}
                        
                    </View>

                    {data?.species_id != null ? (
                        <Text className="text-white/40 text-xs text-center mt-2">
                            ID {data.species_id}
                        </Text>
                    ) : null}
                </ScrollView>
            )}
        </View>
    );
}