
import { View, Text, Pressable } from "react-native";
import {Image} from "expo-image";
type BiomeCardProps = {
    id: number;
    name: string;
    count: number;
    onPress?: () => void;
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

export default function AnimalCard({
    id,
    name,
    count,
    onPress,
}: BiomeCardProps) {
    const image = imagesrc[id - 1];

    return (
        <Pressable
            onPress={onPress}
            className="w-[48%] overflow-hidden rounded-2xl bg-[#14251C] border border-white/10 active:opacity-80"
            style={({ pressed }) => ({
                transform: [{ scale: pressed ? 0.97 : 1 }],
            })}
        >
            <View>
                {image ? (
                    <Image
                        source={image}
                        style={{width: "100%", height: 150}}
                        contentFit="cover"
                        transition={200}
                        cachePolicy="memory-disk"
                    />
                ) : (
                    <View className="w-full h-44 bg-[#263D30] items-center justify-center">
                        <Text className="text-white/50 text-xs">
                            No image available
                        </Text>
                    </View>
                )}

                <View className="absolute inset-0 bg-black/10" />
            </View>
            <View className="flex-row items-center justify-between px-3 py-3">
                <View>
                    <Text
                        className="text-white text-sm font-bold flex-1 mr-2"
                    >
                        {name}
                    </Text>
                    <Text className="text-gray-500 text-sm">
                        {((count/1000) > 1000) ? Math.round(count/1000000) + `M`: Math.round(count/1000) + `K`}
                    </Text>
                </View>
                <View className="w-7 h-7 rounded-full bg-[#294735] items-center justify-center">
                    <Text className="text-[#C6E5C9] text-base">
                        →
                    </Text>
                </View>
            </View>
        </Pressable>
    );
}
