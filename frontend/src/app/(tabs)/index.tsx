import {Text, View, ScrollView, Image} from "react-native";
import { useState, useEffect } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context"; 
import { useUser } from "@/context/userContext";
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { getStats, getAnimalTypes } from "../server_actions/actions";
import { useRouter } from 'expo-router';
import BiomeCard from "@/comps/animal_card"
export default function Home(){
    const nav = useRouter();
    const totalSpecies = 1658193;
    const insets = useSafeAreaInsets();
    const {id} = useUser();
    const [sigtings, setSightings] = useState(0);
    const [animalTypes, setAnimalTypes] = useState([]);
   useEffect(() => {
    let isActive = true;
    const fetchStats = async () => {
        if (!id) return;
        try {
            const stats = await getStats(id) as { species_sighted?: number } | undefined;
            const animalTypes = await getAnimalTypes() as any;
            if (isActive && stats?.species_sighted !== undefined) {
                setSightings(stats.species_sighted);
            }
            if (isActive && animalTypes) {
                setAnimalTypes(animalTypes);
            }
        } catch (error) {
            if (isActive) {
                console.error("Failed to fetch stats:", error);
            }
        }
    };
  fetchStats();
  return () => {
    isActive = false;
  };
}, [id]);
    return(
        <View className="flex-1 bg-[#010a00]"
            style={{
                paddingTop: insets.top,
            }}
        >
            <View className="px-[10%]">
               <Image source={require("../../../assets/images/text_logo.png")} className="w-[50%] h-[50px] m-auto"/>
            </View>
            <ScrollView className="flex-1 p-4">
            <View className="bg-green-950/70 w-[100%] m-5 p-3 m-auto rounded-3xl">
                <View className="felx flex-row justifyr-between gap-[3em] py-2">
                    <View className="w-[65%]">
                        <Text className="text-white font-medium py-2">Your Biodex</Text>
                        <Text className="text-white font-bold text-4xl py-2">{sigtings.toLocaleString()}<Text className="text-lg text-white/70"> / {totalSpecies.toLocaleString()}</Text></Text>
                        <Text className="text-white font-light text-sm">species discovered</Text>
                    </View>
                    <View className="m-auto p-5 bg-green-800 rounded-full">
                        <FontAwesome name="paw" color="white" size={30}/>
                    </View>
                </View>
                <View className="flex-row items-center justify-between pb-2 mt-2">
                <View className="bg-green-800 w-[85%] h-5 rounded-full overflow-hidden">
                    <View
                        className="bg-green-400 h-full rounded-full"
                        style={{ width: `${Math.max((sigtings / totalSpecies) * 100)}%` }}
                    />
                </View>
                <Text className="text-white font-semibold">
                    {((sigtings / totalSpecies) * 100).toFixed(2)}%
                </Text>
            </View>
            </View>
                <View className="flex-row flex-wrap justify-between overflow-hidden gap-2 pt-5">
                    {animalTypes.map((at: {animal_type_id: number, type_name: string, count: number}) => (
                        <BiomeCard 
                        id={at.animal_type_id}
                        name={at.type_name}
                        key={at.animal_type_id}
                        count={at.count}
                        onPress={() => nav.push({pathname: "/(pages)/animal_type", params: {id: at.animal_type_id, name: at.type_name, count: at.count}})}
                        />
                    ))}
                </View>
            </ScrollView>
        </View >
    )
}

