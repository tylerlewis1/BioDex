import { FlatList, TouchableOpacity, Text, View, ActivityIndicator} from "react-native"
import getIcon from "@/lib/icon"
import { useRouter } from "expo-router";
import FontAwesome from "@expo/vector-icons/FontAwesome";
type input = {
    species: object
    search: Text
    handleLoadMore: () => void
    loadingMore: () => void
}
export default function SpeciesList({species, search, handleLoadMore, loadingMore}: input) {
    const nav = useRouter();
    return(
        <FlatList
                    data={species}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="on-drag"
                    contentContainerStyle={{
                        paddingHorizontal: 16,
                        gap: 10,
                    }}
                    renderItem={({ item }) => (
                        <TouchableOpacity className="bg-green-950/70 rounded-3xl p-4 flex-row items-center gap-4" key={item.species_id}
                            onPress={() => nav.push({pathname: "/(pages)/species_page", params: {id: item.species_id}})}
                        >
                            <View className="bg-green-800 p-3 rounded-full">
                                {getIcon(Number(item.species_id), 18)}
                            </View>
                            <View className="flex-1">
                                <Text className="text-white font-semibold text-base" numberOfLines={1}>
                                    {item.common_name || item.scientific_name}
                                </Text>
                                <Text className="text-white/60 text-sm italic" numberOfLines={1}>
                                    {item.scientific_name}
                                </Text>
                            </View>
                            <FontAwesome name="chevron-right" color="rgba(255,255,255,0.4)" size={14} />
                        </TouchableOpacity>
                    )}
                    ListEmptyComponent={
                        <Text className="text-white/60 text-center mt-10">
                            {search ? `No species match "${search}".` : "No species found."}
                        </Text>
                    }
                    ListFooterComponent={
                        loadingMore ? <ActivityIndicator className="py-4" color="#4ade80" /> : null
                    }
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.4}
                />
    )
}