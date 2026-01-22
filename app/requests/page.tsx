"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabaseClient";

type ReqRow = {
  id: string;
  part_id: string;
  requester_user_id: string;
  message: string;
  request_status: string;
  created_at: string;
  parts?: { part_name: string; part_code: string; plant_code: string };
  profiles?: { email: string | null }; // Add profile email
};

export default function MyRequestsPage() {
  const router = useRouter();
  const [rows, setRows] = useState<ReqRow[]>([]);
  const [info, setInfo] = useState("");

  async function load() {
    setInfo("");

    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return router.push("/login");

    // Fetching requests with parts and profiles, join with requester_email
    const { data, error } = await supabase
      .from("requests")
      .select(`
        id,
        part_id,
        requester_user_id,
        message,
        request_status,
        created_at,
        parts:parts(part_name, part_code, plant_code),
        profiles:profiles(email)  // Adding the email of the requester
      `)
      .eq("requester_user_id", auth.user.id) // Filtering by logged-in user
      .order("created_at", { ascending: false });

    if (error) setInfo(error.message);
    else setRows((data ?? []) as unknown as ReqRow[]);  // Casting to ReqRow[]
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ maxWidth: 1000, margin: "30px auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h1>My Requests</h1>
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
            <th>Requester</th> {/* Added Requester column */}
          </tr>
        </thead>

        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{new Date(r.created_at).toLocaleString()}</td>
              <td>{r.parts?.part_code} - {r.parts?.part_name}</td>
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
