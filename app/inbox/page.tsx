"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabaseClient";

type InboxRow = {
  id: string;
  part_id: string;
  message: string;
  request_status: string;
  created_at: string;
  parts: { part_name: string; part_code: string; plant_code: string };
  profiles: { email: string | null }; // Add profile email
};

export default function InboxPage() {
  const router = useRouter();
  const [rows, setRows] = useState<InboxRow[]>([]);
  const [info, setInfo] = useState("");

  async function load() {
    setInfo("");

    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return router.push("/login");

    // Fetch the user's profile to get their associated plant
    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("plant_code") // Get the plant code associated with the logged-in user
      .eq("user_id", auth.user.id)
      .single();

    if (profileError) {
      setInfo(profileError.message);
      return;
    }

    if (!profileData) {
      setInfo("Profile not found.");
      return;
    }

    // Now, fetch requests related to the logged-in user's plant
    const { data, error } = await supabase
      .from("requests")
      .select(
        `id, part_id, message, request_status, created_at, parts:parts(part_name, part_code, plant_code), profiles:profiles(email)`
      )
      .eq("parts.plant_code", profileData.plant_code) // Filter by the user's plant code
      .order("created_at", { ascending: false });

    if (error) {
      setInfo(error.message);
    } else {
      // Normalize the fetched data
      const normalizedRows: InboxRow[] = (data ?? []).map((item: any) => ({
        id: item.id,
        part_id: item.part_id,
        message: item.message,
        request_status: item.request_status,
        created_at: item.created_at,
        parts: {
          part_name: item.parts?.part_name || "",
          part_code: item.parts?.part_code || "",
          plant_code: item.parts?.plant_code || "",
        },
        profiles: {
          email: item.profiles?.email || null,
        },
      }));

      setRows(normalizedRows); // Assign the normalized data
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div style={{ maxWidth: 1100, margin: "30px auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h1>Plant Inbox</h1>
        <Link href="/parts">← Back</Link>
      </div>

      {info && <p style={{ color: "red" }}>{info}</p>}

      <table border={1} cellPadding={8} style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th>Date</th>
            <th>Part</th>
            <th>Plant</th>
            <th>Status</th>
            <th>Message</th>
            <th>Requester</th> {/* Add requester email */}
          </tr>
        </thead>

        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{new Date(r.created_at).toLocaleString()}</td>
              <td>
                {r.parts?.part_code} - {r.parts?.part_name}
              </td>
              <td>{r.parts?.plant_code}</td>
              <td>{r.request_status}</td>
              <td>{r.message}</td>
              <td>{r.profiles?.email ?? "(no email)"}</td> {/* Display requester email */}
            </tr>
          ))}

          {rows.length === 0 && (
            <tr>
              <td colSpan={6} style={{ textAlign: "center", padding: 20 }}>
                No requests yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
