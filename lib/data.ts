import { supabase } from "./supabase";

export interface DoorData {
  id: string;
  label: string;
  color: string;
  url: string;
  order_index: number;
}

export const defaultDoors: DoorData[] = [
  { id: "1", label: "Education", color: "#00f0ff", url: "/education", order_index: 0 },
  { id: "2", label: "Real Estate", color: "#ff6b35", url: "/real-estate", order_index: 1 },
  { id: "3", label: "Video Lab", color: "#a855f7", url: "/video-lab", order_index: 2 },
];

export async function fetchDoors(): Promise<DoorData[]> {
  try {
    const { data, error } = await supabase
      .from("portfolio_doors")
      .select("*")
      .order("order_index", { ascending: true });
      
    if (error || !data || data.length === 0) {
      console.warn("Could not fetch doors from Supabase, using defaults.");
      return defaultDoors;
    }
    
    return data as DoorData[];
  } catch (err) {
    console.error("Error fetching doors:", err);
    return defaultDoors;
  }
}
