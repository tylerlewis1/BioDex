import {apiFetch} from "./api";
type res = {
    url: string
}
export default async function getImage(key: string): Promise<string> {
    const {data, error} = await apiFetch<res>("/image/", {
        method: "POST",
        auth: true,
        body: { key }
    });
    if(!data || error) return "";
    return data.url;
}