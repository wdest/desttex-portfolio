import { supabase } from "./supabase";

export interface DoorData {
  id: string;
  label: string;
  color: string;
  url: string;
  order_index: number;
  geometry?: "cylinder" | "box" | "sphere" | "capsule" | "pyramid" | "door" | string;
  model_url?: string;
}

export const defaultDoors: DoorData[] = [
  { id: "11111111-1111-4111-a111-111111111111", label: "About Me", color: "#4d7cff", url: "/about", order_index: 0, geometry: "capsule" },
  { id: "22222222-2222-4222-a222-222222222222", label: "Education", color: "#00f0ff", url: "/education", order_index: 1, geometry: "cylinder" },
  { id: "33333333-3333-4333-a333-333333333333", label: "Real Estate", color: "#ff6b35", url: "/real-estate", order_index: 2, geometry: "box" },
  { id: "44444444-4444-4444-a444-444444444444", label: "Video Lab", color: "#a855f7", url: "/video-lab", order_index: 3, geometry: "sphere" },
  { id: "55555555-5555-4555-a555-555555555555", label: "Contact", color: "#ff00aa", url: "/contact", order_index: 4, geometry: "pyramid" },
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
