import { Text, TouchableOpacity, View} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context"; 
import { useUser } from "@/context/userContext";
import {useAuth} from "@/context/authContext";
import { LinearGradient } from "expo-linear-gradient";
export default function Settings() {
    const {removeKey} = useAuth();
    const {removeUser} = useUser();
    const insets = useSafeAreaInsets();
    const handleLogout = () => {
        removeKey();
        removeUser();
    }
    return(
        <LinearGradient
          colors={["#03170A", "#010A00", "#000600"]}
          style={{ flex: 1, paddingTop: insets.top}}
        >   
        <TouchableOpacity onPress={handleLogout}>
            <Text className="text-white">Logout</Text>
        </TouchableOpacity>
        
        </LinearGradient>
      );
}