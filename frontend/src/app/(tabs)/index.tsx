import { Text, View, ScrollView, Image, RefreshControl } from "react-native";
import { useState, useEffect, useCallback } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useUser } from "@/context/userContext";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { getStats, getAnimalTypes } from "../server_actions/actions";
import { useRouter } from "expo-router";
import BiomeCard from "@/comps/animal_card";
import FunFact from "@/comps/fun_fact";
import { LinearGradient } from "expo-linear-gradient";
export default function Home() {
  const nav = useRouter();
  const totalSpecies = 1658193;
  const insets = useSafeAreaInsets();
  const { id } = useUser();
  const [sightings, setSightings] = useState(0);
  const [animalTypes, setAnimalTypes] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = useCallback(async () => {
    if (!id) return;
    try {
      const [stats, types] = await Promise.all([
        getStats(id) as Promise<{ species_sighted?: number } | undefined>,
        getAnimalTypes() as Promise<any>,
      ]);

      if (stats?.species_sighted !== undefined) {
        setSightings(stats.species_sighted);
      }
      if (types) {
        setAnimalTypes(types);
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setRefreshing(false);
    }
  }, [id]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchStats();
  }, [fetchStats]);

  return (
    <LinearGradient
        colors={["#03170A", "#010A00", "#000600"]}
        style={{ flex: 1, paddingTop: insets.top}}
      >
    
      <View className="px-[10%]">
        <Image
          source={require("../../../assets/images/text_logo.png")}
          className="w-[50%] h-[50px] m-auto"
        />
      </View>
      <ScrollView
        className="flex-1 p-4"
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#4ade80"
            colors={["#4ade80"]}
            progressBackgroundColor="#052e16"
          />
        }
      >
        <View className="bg-green-950/70 w-[100%] p-3 m-auto rounded-3xl">
          <View className="flex flex-row justify-between gap-[3em] py-2">
            <View className="w-[65%]">
              <Text className="text-white font-medium py-2">Your Biodex</Text>
              <Text className="text-white font-bold text-4xl py-2">
                {sightings.toLocaleString()}
                <Text className="text-lg text-white/70">
                  {" "}
                  / {totalSpecies.toLocaleString()}
                </Text>
              </Text>
              <Text className="text-white font-light text-sm">
                species discovered
              </Text>
            </View>
            <View className="m-auto p-5 bg-green-800 rounded-full">
              <FontAwesome name="paw" color="white" size={30} />
            </View>
          </View>
          <View className="flex-row items-center justify-between pb-2 mt-2">
            <View className="bg-green-800 w-[85%] h-5 rounded-full overflow-hidden">
              <View
                className="bg-green-400 h-full rounded-full"
                style={{
                  width: `${Math.min((sightings / totalSpecies) * 100, 100)}%`,
                }}
              />
            </View>
            <Text className="text-white font-semibold">
              {((sightings / totalSpecies) * 100).toFixed(2)}%
            </Text>
          </View>
        </View>
        <FunFact/>
        <View className="flex-row flex-wrap justify-between overflow-hidden gap-2 pt-5">
          {animalTypes.map(
            (at: {
              animal_type_id: number;
              type_name: string;
              count: number;
            }) => (
              <BiomeCard
                id={at.animal_type_id}
                name={at.type_name}
                key={at.animal_type_id}
                count={at.count}
                onPress={() =>
                  nav.push({
                    pathname: "/(pages)/animal_type",
                    params: {
                      id: at.animal_type_id,
                      name: at.type_name,
                      count: at.count,
                    },
                  })
                }
              />
            )
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}
