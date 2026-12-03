import { FlatList, Text, TextInput, TouchableOpacity, View, ActivityIndicator } from "react-native";
import { useState, useEffect, useCallback, useRef } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { apiFetch } from "@/lib/api";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import getIcon from "@/lib/icon";
import SpeciesList from "@/comps/species_list";
type Species = {
    species_id: number;
    common_name: string;
    scientific_name: string;
};

const LIMIT = 50;

export default function AnimalType() {
    const nav = useRouter();
    const { id, name } = useLocalSearchParams<{ id: string; name: string }>();
    const insets = useSafeAreaInsets()
    const [error, setError] = useState("");
    const [species, setSpecies] = useState<Species[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [query, setQuery] = useState("");
    const [search, setSearch] = useState("");
    const isFetchingRef = useRef(false);
    const requestIdRef = useRef(0);

    useEffect(() => {
        const timer = setTimeout(() => setSearch(query.trim()), 300);
        return () => clearTimeout(timer);
    }, [query]);

    const fetchSpecies = useCallback(async (offset: number, isInitial = false) => {
        if (!isInitial && (isFetchingRef.current || !hasMore)) return;

        const requestId = ++requestIdRef.current;
        isFetchingRef.current = true;
        isInitial ? setLoading(true) : setLoadingMore(true);

        const { data, error } = await apiFetch<Species[]>("/animal-type/get-species", {
            method: "POST",
            auth: true,
            body: { type_id: id, offset, limit: LIMIT, search_value: search },
        });
        // A newer search started while this one was in flight, so drop this result
        if (requestId !== requestIdRef.current) return;

        if (error) {
            setError(error.msg);
        } else {
            const incoming = Array.isArray(data) ? data : [];
            setSpecies((prev) => (isInitial ? incoming : [...prev, ...incoming]));
            setHasMore(incoming.length === LIMIT);
        }

        setLoading(false);
        setLoadingMore(false);
        isFetchingRef.current = false;
    }, [id, hasMore, search]);

    useEffect(() => {
        setSpecies([]);
        setHasMore(true);
        setError("");
        fetchSpecies(0, true);
    }, [id, search]);

    const handleLoadMore = () => {
        if (!loading && !loadingMore && hasMore) fetchSpecies(species.length);
    };

    if (error) {
        return (
            <View className="flex-1 bg-[#010a00] items-center justify-center gap-6 px-8">
                <View className="bg-green-950/70 p-5 rounded-full">
                    <FontAwesome name="exclamation" color="#f87171" size={30} />
                </View>
                <Text className="text-white text-lg font-bold text-center">{error}</Text>
                <TouchableOpacity onPress={() => nav.back()} className="bg-green-400 px-8 py-4 rounded-full">
                    <Text className="text-[#010a00] font-semibold">Go back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-[#010a00]" style={{ paddingTop: insets.top + 10 }}>

            <View className="px-4 gap-4 pb-3">
                <View className="flex-row items-center gap-4">
                    <TouchableOpacity onPress={() => nav.back()} className="bg-green-950/70 p-3 rounded-full">
                        <FontAwesome name="chevron-left" color="white" size={18} />
                    </TouchableOpacity>
                    <View>
                        <Text className="text-white font-bold text-3xl">{name ?? "Species"}</Text>
                        {!loading && (
                            <Text className="text-white/70 text-sm">
                                {species.length.toLocaleString()}{hasMore ? "+" : ""} species
                            </Text>
                        )}
                    </View>
                </View>

               
        <View className="bg-green-950/70 border border-white/10 rounded-2xl px-4 py-3 flex-row items-center">
            <FontAwesome name="search" size={16} color="#4ade80" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search species..."
              placeholderTextColor="#FFFFFF66"
              selectionColor="#4ade80"
              returnKeyType="search"
              autoCapitalize="none"
              autoCorrect={false}
              className="flex-1 text-white text-base ml-3"
            />

            {search.length > 0 && (
              <TouchableOpacity
                onPress={() => setQuery("")}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                className="ml-2 bg-white/10 w-6 h-6 rounded-full items-center justify-center"
              >
                <FontAwesome name="times" size={12} color="#FFFFFF99" />
              </TouchableOpacity>
            )}
          </View>
            </View>

            {loading ? (
                <View className="flex-1 items-center justify-center">
                    <ActivityIndicator size="large" color="#4ade80" />
                </View>
            ) : (
                <SpeciesList species={species} search={search} handleLoadMore={handleLoadMore} loadingMore={loadingMore}/>
            )}
        </View>
    );
}