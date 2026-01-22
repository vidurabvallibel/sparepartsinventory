"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabaseClient";

type Part = {
  id: string;
  part_code: string;
  part_name: string;
  plant_code: string;
  qty_available: number;
  unit_price: number;
  status?: string; // optional if not in table
};

export default function PartsPage() {
  const router = useRouter();
  const [parts, setParts] = useState<Part[]>([]);
  const [q, setQ] = useState("");
  const [userName, setUserName] = useState<string>("");
  const [userPlant, setUserPlant] = useState<string>(""); // Added state for user's plant
  const [selectedPlant, setSelectedPlant] = useState<string>(""); // Plant filter state

  // List of plants for filtering
  const plants = [
    "LANKA_TILES",
    "Lanka Walltiles",
    "Rocell - Horana",
    "Rocell - Eheliyagoda",
    "Rocell - Bathware"
  ]; // You can modify this to get plant codes dynamically from your database

  useEffect(() => {
    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return router.push("/login");

      // Extract the username part before the "@" symbol in the email
      const email = auth.user.email || "";
      const username = email.split("@")[0]; // Get the part before the @ symbol
      setUserName(username);

      // Fetch the plant code for the logged-in user
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("plant_code")
        .eq("user_id", auth.user.id)
        .single();

      if (!profileError && profileData) {
        setUserPlant(profileData.plant_code || "Unknown Plant");
      } else {
        setUserPlant("Unknown Plant");
      }

      const { data, error } = await supabase
        .from("parts")
        .select("id, part_code, part_name, plant_code, qty_available, unit_price")
        .order("part_name", { ascending: true });

      if (!error && data) setParts(data as Part[]);
    })();
  }, [router]);

  // Filter the parts based on the selected plant and search input
  const filteredParts = useMemo(() => {
    return parts
      .filter((p) =>
        p.part_name.toLowerCase().includes(q.toLowerCase()) ||
        p.part_code.toLowerCase().includes(q.toLowerCase())
      )
      .filter((p) => {
        if (!selectedPlant) return true; // If no plant is selected, show all
        return p.plant_code === selectedPlant; // Only show parts for the selected plant
      });
  }, [parts, q, selectedPlant]);

  async function logout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <div style={{ maxWidth: 1200, margin: "30px auto", fontFamily: "Arial, sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
        <h1 style={{ fontSize: "2.5rem", fontWeight: "bold" }}>Spare Parts</h1>

        {/* Display the logged-in user's name and plant */}
        <div>
          {userName && <p style={{ fontSize: "1.2rem", fontWeight: "bold" }}>Welcome, {userName}!</p>}
          {userPlant && <p style={{ fontSize: "1rem", color: "#888" }}>Plant: {userPlant}</p>} {/* Display plant name */}
        </div>

        <button
          onClick={logout}
          style={{
            backgroundColor: "#FF6347",
            color: "#fff",
            border: "none",
            borderRadius: "5px",
            padding: "10px 15px",
            cursor: "pointer",
            fontSize: "1rem",
            transition: "background-color 0.3s",
          }}
        >
          Logout
        </button>
      </div>

      <div
        style={{
          display: "flex",
          gap: "16px",
          marginBottom: "16px",
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <input
          placeholder="Search by part code or name..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{
            flex: "1",
            padding: "8px",
            fontSize: "1rem",
            borderRadius: "5px",
            border: "1px solid #ccc",
          }}
        />

        {/* Dropdown to select the plant */}
        <select
          value={selectedPlant}
          onChange={(e) => setSelectedPlant(e.target.value)}
          style={{
            padding: "8px",
            fontSize: "1rem",
            borderRadius: "5px",
            border: "1px solid #ccc",
            backgroundColor: "#fff",
            cursor: "pointer",
          }}
        >
          <option value="">All Plants</option>
          {plants.map((plant) => (
            <option key={plant} value={plant}>
              {plant}
            </option>
          ))}
        </select>

        <Link
          href="/requests"
          style={{
            padding: "8px 12px",
            backgroundColor: "#4CAF50",
            color: "#fff",
            borderRadius: "5px",
            textDecoration: "none",
            fontSize: "1rem",
            display: "inline-block",
            textAlign: "center",
          }}
        >
          My Requests
        </Link>

        <Link
          href="/inbox"
          style={{
            padding: "8px 12px",
            backgroundColor: "#2196F3",
            color: "#fff",
            borderRadius: "5px",
            textDecoration: "none",
            fontSize: "1rem",
            display: "inline-block",
            textAlign: "center",
          }}
        >
          Plant Inbox
        </Link>
      </div>

      <table
        border={1}
        cellPadding={8}
        style={{
          width: "100%",
          borderCollapse: "collapse",
          borderRadius: "8px",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
        }}
      >
        <thead>
          <tr>
            <th style={{ padding: "12px", backgroundColor: "#f2f2f2" }}>Code</th>
            <th style={{ padding: "12px", backgroundColor: "#f2f2f2" }}>Name</th>
            <th style={{ padding: "12px", backgroundColor: "#f2f2f2" }}>Plant</th>
            <th style={{ padding: "12px", backgroundColor: "#f2f2f2" }}>Qty</th>
            <th style={{ padding: "12px", backgroundColor: "#f2f2f2" }}>Price</th>
          </tr>
        </thead>
        <tbody>
          {filteredParts.map((p) => (
            <tr key={p.id}>
              <td style={{ padding: "10px", textAlign: "center" }}>{p.part_code}</td>
              <td style={{ padding: "10px", textAlign: "center" }}>
                <Link href={`/part?id=${p.id}`} style={{ color: "#007BFF" }}>
                  {p.part_name}
                </Link>
              </td>
              <td style={{ padding: "10px", textAlign: "center" }}>{p.plant_code}</td>
              <td style={{ padding: "10px", textAlign: "center" }}>{p.qty_available}</td>
              <td style={{ padding: "10px", textAlign: "center" }}>{p.unit_price}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
