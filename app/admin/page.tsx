"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { fetchDoors, DoorData, defaultDoors } from "@/lib/data";

export default function AdminDashboard() {
  const [doors, setDoors] = useState<DoorData[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      router.push("/admin/login");
      return;
    }
    loadDoors();
  };

  const loadDoors = async () => {
    setLoading(true);
    const data = await fetchDoors();
    setDoors(data.length > 0 ? data : defaultDoors);
    setLoading(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/admin/login");
  };

  const handleChange = (index: number, field: keyof DoorData, value: string) => {
    const newDoors = [...doors];
    newDoors[index] = { ...newDoors[index], [field]: value };
    setDoors(newDoors);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Basic upsert, assuming the doors table has these IDs
      const { error } = await supabase.from("portfolio_doors").upsert(doors);
      if (error) throw error;
      alert("Changes saved successfully!");
    } catch (err: any) {
      alert("Error saving: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-[#0a0a0f] text-[#00f0ff] flex items-center justify-center font-mono">LOADING_SYS_DATA...</div>;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white p-8 font-mono">
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-between items-center mb-12 border-b border-[#252538] pb-4">
          <h1 className="neon-text text-2xl">SYS_ADMIN_PANEL</h1>
          <button 
            onClick={handleSignOut}
            className="text-xs text-gray-400 hover:text-[#ff00aa] transition-colors"
          >
            [ LOGOUT ]
          </button>
        </header>

        <div className="space-y-8">
          <h2 className="text-xl text-[#00f0ff] mb-4 border-l-4 border-[#00f0ff] pl-3">DOOR_CONFIGURATIONS</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {doors.map((door, idx) => (
              <div key={door.id || idx} className="glass-card p-6 border-t-2" style={{ borderTopColor: door.color }}>
                <h3 className="text-gray-400 text-sm mb-4">DOOR_INDEX: {idx}</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs mb-1">LABEL</label>
                    <input
                      type="text"
                      value={door.label}
                      onChange={(e) => handleChange(idx, "label", e.target.value)}
                      className="w-full bg-[#12121a] border border-[#252538] rounded px-3 py-1.5 text-sm focus:border-[#00f0ff] outline-none"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs mb-1">COLOR (HEX)</label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={door.color}
                        onChange={(e) => handleChange(idx, "color", e.target.value)}
                        className="w-8 h-8 bg-transparent cursor-pointer rounded"
                      />
                      <input
                        type="text"
                        value={door.color}
                        onChange={(e) => handleChange(idx, "color", e.target.value)}
                        className="flex-1 bg-[#12121a] border border-[#252538] rounded px-3 py-1.5 text-sm focus:border-[#00f0ff] outline-none uppercase"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs mb-1">DESTINATION_URL</label>
                    <input
                      type="text"
                      value={door.url}
                      onChange={(e) => handleChange(idx, "url", e.target.value)}
                      className="w-full bg-[#12121a] border border-[#252538] rounded px-3 py-1.5 text-sm focus:border-[#00f0ff] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs mb-1">GEOMETRY_TYPE</label>
                    <select
                      value={door.geometry || "door"}
                      onChange={(e) => handleChange(idx, "geometry", e.target.value)}
                      className="w-full bg-[#12121a] border border-[#252538] rounded px-3 py-1.5 text-sm focus:border-[#00f0ff] outline-none text-white"
                    >
                      <option value="door">Door (Default)</option>
                      <option value="box">Box</option>
                      <option value="sphere">Sphere</option>
                      <option value="capsule">Capsule</option>
                      <option value="cylinder">Cylinder</option>
                      <option value="pyramid">Pyramid</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs mb-1">3D_MODEL_URL (.glb/.gltf)</label>
                    <input
                      type="text"
                      placeholder="https://.../model.glb"
                      value={door.model_url || ""}
                      onChange={(e) => handleChange(idx, "model_url", e.target.value)}
                      className="w-full bg-[#12121a] border border-[#252538] rounded px-3 py-1.5 text-sm focus:border-[#00f0ff] outline-none placeholder-[#252538]"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-8 flex justify-end">
            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-[#00f0ff] text-black px-8 py-3 rounded font-bold uppercase tracking-wider hover:bg-white transition-colors disabled:opacity-50"
            >
              {saving ? "SAVING..." : "DEPLOY_CHANGES"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
