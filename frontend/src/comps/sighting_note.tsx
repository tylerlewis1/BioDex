import { View, Text, TouchableOpacity, TextInput } from "react-native";
import { useState } from "react";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { LinearGradient } from "expo-linear-gradient";
import { apiFetch } from "@/lib/api";
import { useUser } from "@/context/userContext";
export default function SightingNotes({ note, id, created_by}: { note: string, id: number, created_by: string}) {
    const [editing, setEditing] = useState(false);
    const [noteBody, setNoteBody] = useState(note);
    const [error, setError] = useState("");
    const {id: userID} = useUser();
    const saveEdit = async () => {
        setError("");
        const {data, error} = await apiFetch("/sighting/edit/update-note", {
            method: "POST",
            auth: true,
            body: {
                id: id,
                note_body: noteBody
            }
        });
        if(error || !data){
            setError(error?.msg ?? "there was a error editing this note");
            console.log(error);
            return;
        }
        setEditing(false);
    }

    return (
        <LinearGradient
            colors={["#123A22", "#092817", "#062013"]}
            style={{
                borderRadius: 28,
                borderWidth: 1,
                borderColor: "rgba(100,220,130,0.13)",
                padding: 22,
            }}
        >
            <View className="flex flex-row justify-between">
                <Text className="text-white text-lg font-bold">
                    Sighting Notes
                </Text>
                {(userID == created_by) &&  
                    <TouchableOpacity
                        onPress={() => {setEditing(!editing); setNoteBody(note);}}
                        className="bg-black/20 border border-white/10 w-8 h-8 rounded-full items-center justify-center"
                    >
                        <FontAwesome name="pencil" color="white" size={10} />
                    </TouchableOpacity>
                }  
            </View>
            {editing ? (
                <>
                    <TextInput
                            value={noteBody}
                            onChangeText={setNoteBody}
                            placeholder="Describe what you observed..."
                            placeholderTextColor="#718477"
                            multiline
                            returnKeyType="done"
                            submitBehavior="blurAndSubmit"
                            textAlignVertical="top"
                            className="text-white text-base min-h-32 leading-6"
                        />
                    <View className="flex flex-row justify-between  gap-10 w-full my-5">
                        <TouchableOpacity
                             className="bg-green-500/80 w-[45%] flex-row items-center justify-center rounded-sm"
                             onPress={() => saveEdit()}
                        >
                            <FontAwesome name="check" color="black" size={20}/> 
                            <Text className="text-center text-black p-2 font-semibold">Save</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            className="bg-red-500/80 w-[45%] flex-row items-center justify-center rounded-sm"
                            onPress={() => {
                                setNoteBody(note);
                                setEditing(false);
                            }}
                        >
                            <FontAwesome name="trash" color="black" size={20}/> 
                            <Text className="text-center text-black p-2 font-semibold">Discard</Text>
                        </TouchableOpacity>
                    </View>
                </>
            ) : (
                <Text className="text-white/80 text-base leading-7">
                    {noteBody}
                </Text>
            )}
            {error ? <Text className="text-red-500">There was an error: {error}</Text> : null}
        </LinearGradient>
    );
};