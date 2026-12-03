import * as Location from 'expo-location';
type LocationData = {
    lat: number;
    lon: number;
    location?: string;
};

export default async function ParseLocation(location: string): Promise<LocationData> {
    if (!location) return { lat: 0, lon: 0, location: "NA" };
    const cleaned = location.replace(/[()[\]]/g, "").trim();
    const parts = cleaned.split(",");
    if (parts.length < 2) return { lat: 0, lon: 0, location: "NA" };
    const lat = Number(parts[0].trim());
    const lon = Number(parts[1].trim());
    if (isNaN(lat) || isNaN(lon)) return { lat: 0, lon: 0, location: "NA" };
    const addy = await getAddressFromCoords(lat, lon);
    return { lat, lon, location: addy?.city + (addy?.region ? `, ${addy.region}` : "") };
}

async function getAddressFromCoords(lat: number, lon: number) {
   const results = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
    return results[0] ?? null;
}
