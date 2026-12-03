import { apiFetch } from "@/lib/api";
export const getStats = async (id: string) => {
  try {
    const { data, error } = await apiFetch(`/user/stats/${id}`, { 
        method: "GET",
        auth: true, 
    });
    if (!data || error) {
      throw new Error(`error! msg: ${error?.msg}`);
    }
    return data;
  } catch (error) {
    console.error("Error fetching user stats:", error);
    return null;
  }
};
export const getAnimalTypes = async () => {
  try {
    const { data, error } = await apiFetch(`/animal-type/list`, { 
        method: "GET",
        auth: true, 
    });
    if (!data || error) {
      throw new Error(`error! msg: ${error?.msg}`);
    }
    return data;
  } catch (error) {
    console.error("Error fetching user stats:", error);
    return null;
  }
};
export const searchSpecies = async(search: String) => {
  try{
    const {data, error} = await apiFetch("/species/search/name", {
      method: "POST",
      auth: true,
      body: {
        search_value: search
      }
    });
    if (!data || error) {
      throw new Error(`error! msg: ${error?.msg}`);
    }
    return data;
  } catch(error){
    console.error(error)
    return null;
  }
}