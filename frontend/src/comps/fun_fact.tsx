import { View, Image, Text } from "react-native";
import { apiFetch } from "@/lib/api";
import { useEffect, useState } from "react";

type resData = {
    species_id: number;
    common_name: string | null;
    scientific_name: string | null;
    info: string[];
    animal_type_id: number;
    type_name: string | null;
};

const imagesrc = [
    require('@/assets/wildlife_thumbnails/0.png'),
    require('@/assets/wildlife_thumbnails/1.png'),
    require('@/assets/wildlife_thumbnails/2.png'),
    require('@/assets/wildlife_thumbnails/3.png'),
    require('@/assets/wildlife_thumbnails/4.png'),
    require('@/assets/wildlife_thumbnails/5.png'),
    require('@/assets/wildlife_thumbnails/6.png'),
    require('@/assets/wildlife_thumbnails/7.png'),
    require('@/assets/wildlife_thumbnails/8.png'),
    require('@/assets/wildlife_thumbnails/9.png'),
    require('@/assets/wildlife_thumbnails/10.png'),
    require('@/assets/wildlife_thumbnails/11.png'),
    require('@/assets/wildlife_thumbnails/12.png'),
    require('@/assets/wildlife_thumbnails/13.png'),
    require('@/assets/wildlife_thumbnails/14.png'),
    require('@/assets/wildlife_thumbnails/15.png'),
];

export default function FunFact() {
    const [species, setSpecies] = useState<resData>();

    useEffect(() => {
        const getData = async () => {
            const { data, error } = await apiFetch('/species/get/funfact', {
                method: "GET",
                auth: true,
            });
            if (error || !data) return;
            setSpecies(data as resData);
        };
        getData();
    }, []);

    if (!species) return null;

    const thumbnail = imagesrc[species.animal_type_id - 1] ?? imagesrc[0];
    const displayName = (species.common_name == "N/A") ? species.scientific_name : species.common_name;
    const factText = Array.isArray(species.info) ? species.info[0] : species.info;

    return (
        <View className="bg-green-950/70 border border-white/10 rounded-3xl p-3.5 flex-row items-center gap-3.5 mt-6">
            <View className="w-20 h-20 rounded-2xl bg-green-900/60 border border-white/10 overflow-hidden items-center justify-center">
                <Image
                    source={thumbnail}
                    className="w-full h-full"
                    resizeMode="cover"
                />
            </View>

            <View className="flex-1 justify-center">
                <View className="flex-row items-center gap-2 mb-1">
                    <Text className="text-green-400 text-sm font-bold uppercase tracking-wider">
                        Did You Know
                    </Text>
                    {species.type_name ? (
                        <Text className="text-white/40 text-sm">
                            • {String(species.type_name)}
                        </Text>
                    ) : null}
                </View>

                <Text
                    className="text-white font-bold text-base mb-1"
                    numberOfLines={1}
                >
                    {String(displayName)}
                </Text>

                <Text
                    className="text-white/75 text-xs leading-4"
                    numberOfLines={3}
                >
                    {factText}
                </Text>
            </View>
        </View>
    );
}
