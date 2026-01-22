"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabaseClient";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");

  // ✅ Plant selection
  const [plantCode, setPlantCode] = useState("LANKA_TILES");

  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setLoading(true);

    try {
      if (mode === "login") {
        const res = await supabase.auth.signInWithPassword({ email, password });
        if (res.error) return setMsg(res.error.message);

        router.push("/parts");
        return;
      }

      // ✅ SIGN UP
      const res = await supabase.auth.signUp({ email, password });
      if (res.error) return setMsg(res.error.message);

      const user = res.data.user;

      // If email confirmation is ON
      if (!user) {
        setMsg("Signup successful. Please check your email and then login.");
        return;
      }

      // ✅ Insert profile with selected plant
      const { error: profileErr } = await supabase.from("profiles").insert({
        user_id: user.id,
        email: user.email,
        plant_code: plantCode,
        role: "plant_user",
      });

      if (profileErr) return setMsg(profileErr.message);

      router.push("/parts");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        backgroundColor: "#f0f4f8",
        fontFamily: "Arial, sans-serif",
        padding: "20px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "400px",
          padding: "20px",
          backgroundColor: "white",
          borderRadius: "8px",
          boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
        }}
      >
        <h1 style={{ textAlign: "center", marginBottom: "20px" }}>
          {mode === "login" ? "Login" : "Sign up"}
        </h1>

        <form onSubmit={submit} style={{ display: "grid", gap: "20px" }}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              padding: "10px",
              fontSize: "16px",
              borderRadius: "5px",
              border: "1px solid #ccc",
              width: "100%",
            }}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              padding: "10px",
              fontSize: "16px",
              borderRadius: "5px",
              border: "1px solid #ccc",
              width: "100%",
            }}
          />

          {/* Plant selection shown only on signup */}
          {mode === "signup" && (
            <div style={{ display: "grid", gap: "6px" }}>
              <label>Select Plant</label>
              <select
                value={plantCode}
                onChange={(e) => setPlantCode(e.target.value)}
                style={{
                  padding: "10px",
                  fontSize: "16px",
                  borderRadius: "5px",
                  border: "1px solid #ccc",
                  width: "100%",
                  backgroundColor: "#f9f9f9",
                }}
              >
                <option value="LANKA_TILES">Lanka Tiles</option>
                <option value="LANKA_WALLTILES">Lanka Walltiles</option>
                <option value="ROCELL_HORANA">Rocell – Horana</option>
                <option value="ROCELL_EHELIYAGODA">Rocell – Eheliyagoda</option>
                <option value="ROCELL_BATHWARE">Rocell – Bathware</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: "12px",
              backgroundColor: "#4CAF50",
              color: "#fff",
              border: "none",
              borderRadius: "5px",
              fontSize: "16px",
              cursor: "pointer",
              transition: "background-color 0.3s",
            }}
          >
            {loading ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
          </button>
        </form>

        {msg && <p style={{ color: "red", textAlign: "center", marginTop: "20px" }}>{msg}</p>}

        <button
          onClick={() => {
            setMsg("");
            setMode(mode === "login" ? "signup" : "login");
          }}
          style={{
            marginTop: "12px",
            textAlign: "center",
            fontSize: "16px",
            backgroundColor: "transparent",
            border: "none",
            color: "#007BFF",
            cursor: "pointer",
          }}
        >
          Switch to {mode === "login" ? "Sign up" : "Login"}
        </button>
      </div>
    </div>
  );
}
