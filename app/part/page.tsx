'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation"; // Using Next.js's hook to get query params
import { supabase } from "../../lib/supabaseClient";

export default function PartPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [part, setPart] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [info, setInfo] = useState("");
  const [sending, setSending] = useState(false);

  const [userFullName, setUserFullName] = useState("");
  const [userPlant, setUserPlant] = useState("");

  const id = searchParams.get("id");

  useEffect(() => {
    if (!id) return;

    (async () => {
      setInfo("");

      const { data, error } = await supabase
        .from("parts")
        .select("id, part_code, part_name, plant_code, qty_available, unit_price")
        .eq("id", id)
        .single();

      if (error) {
        setInfo(error.message);
        setPart(null);
        return;
      }

      setPart(data);
    })();
  }, [id]);

  const sendRequest = async () => {
    setInfo("");

    if (!id || !message.trim() || quantity <= 0 || !userFullName.trim() || !userPlant.trim()) {
      setInfo("Please fill all fields.");
      return;
    }

    setSending(true);

    const { data: auth } = await supabase.auth.getUser();
    const user = auth?.user;

    if (!user) {
      setInfo("Please log in.");
      router.push("/login");
      return;
    }

    try {
      const { error } = await supabase.from("requests").insert({
        part_id: id,
        requester_user_id: user.id,
        requester_email: user.email,
        requester_full_name: userFullName,
        requester_plant: userPlant,
        message: message.trim(),
        request_status: "pending",
        quantity,
      });

      if (error) {
        setInfo(error.message);
      } else {
        setInfo("Request sent successfully!");
        setMessage("");
        setQuantity(1);
        setUserFullName("");
        setUserPlant("");
      }
    } catch (error) {
      console.error("Error submitting request:", error);
      setInfo("Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: "30px auto", fontFamily: "Arial, sans-serif" }}>
      <Link href="/parts" style={{ display: "inline-block", marginBottom: "20px" }}>← Back</Link>

      {info && <p style={{ color: "red", marginTop: 10, fontWeight: "bold" }}>{info}</p>}

      {!part ? (
        <p>Loading...</p>
      ) : (
        <>
          <h1 style={{ fontSize: "2rem", fontWeight: "bold" }}>{part.part_name}</h1>
          <p><b>Code:</b> {part.part_code}</p>
          <p><b>Plant:</b> {part.plant_code}</p>
          <p><b>Qty Available:</b> {part.qty_available}</p>
          <p><b>Unit Price:</b> {part.unit_price}</p>

          <hr style={{ margin: "20px 0" }} />

          <h3 style={{ fontSize: "1.5rem", marginBottom: "10px" }}>Send Request</h3>

          <div style={{ marginBottom: "20px" }}>
            <label>Full Name:
              <input
                type="text"
                value={userFullName}
                onChange={(e) => setUserFullName(e.target.value)}
                placeholder="Enter your full name"
                style={{ padding: "8px", fontSize: "1rem", borderRadius: "5px", border: "1px solid #ccc", width: "100%", marginBottom: "10px" }}
              />
            </label>
            <br />
            <label>Plant:
              <input
                type="text"
                value={userPlant}
                onChange={(e) => setUserPlant(e.target.value)}
                placeholder="Enter your plant name"
                style={{ padding: "8px", fontSize: "1rem", borderRadius: "5px", border: "1px solid #ccc", width: "100%", marginBottom: "10px" }}
              />
            </label>
            <br />
            <label>Quantity:
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                min={1}
                max={part.qty_available}
                style={{ padding: "8px", fontSize: "1rem", borderRadius: "5px", border: "1px solid #ccc", width: "100%", marginBottom: "10px" }}
              />
            </label>
            <br />
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your request message..."
              rows={4}
              style={{ width: "100%", padding: "10px", borderRadius: "5px", border: "1px solid #ccc", fontSize: "1rem", marginBottom: "10px" }}
            />
            <br />
            <button
              onClick={sendRequest}
              disabled={sending || !message.trim() || quantity <= 0 || !userFullName.trim() || !userPlant.trim()}
              style={{
                backgroundColor: "#4CAF50",
                color: "white",
                border: "none",
                borderRadius: "5px",
                padding: "10px 15px",
                cursor: "pointer",
                fontSize: "1rem",
                transition: "background-color 0.3s ease",
              }}
            >
              {sending ? "Sending..." : "Send Request"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
