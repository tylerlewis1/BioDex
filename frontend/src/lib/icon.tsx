import FontAwesome from "@expo/vector-icons/FontAwesome";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
 export default function getIcon(type: number, size: number) {
        switch(type){
            case 0:
                return(<FontAwesome name="paw" size={size} color="white" className="m-auto" />);
            case 2: 
                return(<FontAwesome6 name="kiwi-bird" color="white" className="m-auto" size={size} />);
            case 6: 
                return(<FontAwesome6 name="fish-fins" color="white" className="m-auto" size={size} />);
            case 7: 
                return(<MaterialCommunityIcons name="jellyfish" color="white" className="m-auto" size={size} />);
            case 12: 
                return(<FontAwesome6 name="bug" color="white" className="m-auto" size={size} />);
            case 1: 
                return(<FontAwesome6 name="dog" color="white" className="m-auto" size={size} />);
            case 11: 
                return(<MaterialCommunityIcons name="snail" color="white" className="m-auto" size={size} />);
            case 9: 
                return(<FontAwesome6 name="bug" color="white" className="m-auto" size={size} />);
            case 8: 
                return(<FontAwesome6 name="fkbhkba" color="white" className="m-auto" size={size} />);
            case 15: 
                return(<FontAwesome6 name="bug" color="white" className="m-auto" size={size} />);
            case 13: 
                return(<MaterialCommunityIcons name="snake" color="white" className="m-auto" size={size} />);
            case 3: 
                return(<FontAwesome6 name="worm" color="white" className="m-auto" size={size} />);
            case 14: 
                return(<FontAwesome6 name="spider" color="white" className="m-auto" size={size} />);
            case 16: 
                return(<FontAwesome6 name="frog" color="white" className="m-auto" size={size} />);
            default: 
                return(
                    <FontAwesome name="paw" size={size} color="white" className="m-auto" />
                );
        }
    }