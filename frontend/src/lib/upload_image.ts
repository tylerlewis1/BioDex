import * as ImageManipulator from "expo-image-manipulator";
import { apiFetch } from "@/lib/api";
type resType = {
    uploadUrl: string,
    key: string
}
export async function uploadImage(imageUri: string, species_id: number) {
  const manipulated = await ImageManipulator.manipulateAsync(
    imageUri,
    [{ resize: { width: 1200 } }],
    { compress: 0.5, format: ImageManipulator.SaveFormat.JPEG }
  );

  const {error, data} = await apiFetch("/sighting/create/uploadurl", {
    method: "POST",
    auth: true,
    body: {
        species_id: species_id
    }
  });
  if (error || !data) throw new Error("Could not get upload URL");
  const { uploadUrl, key } = data as resType;
  const fileRes = await fetch(manipulated.uri);
  const blob = await fileRes.blob();

  const r2Res = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": "image/jpeg" },
    body: blob,
  });

  if (!r2Res.ok) throw new Error("R2 upload failed");
  return key;
}
