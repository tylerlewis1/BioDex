type location = {
    lat: number;
    lon: number;
};

export default function ParseLocation(location: string): location {
    if(!location) return { lat: 0, lon: 0 };
    let lat, lon;
    location = location.trim();
    const parts = location.split(",");
    lat = Number(parts[0].substring(1, parts[0].length).trim());
    lon = Number(parts[1].substring(0, parts[1].length - 1).trim());
    return { lat, lon };
}