"use client";
import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";

interface Content {
  scope: string;
  key: string;
  value: string;
}

export default function Admin() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [rows, setRows] = useState<Content[]>([]);
  const [scope, setScope] = useState("");
  const [editing, setEditing] = useState<Content | null>(null);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/auth/signin");
  }, [status, router]);

  useEffect(() => {
    load();
  }, [scope]);

  async function load() {
    try {
      setLoading(true);
      const res = await fetch(`/api/content?scope=${scope}`);
      const data = await res.json();
      setRows(data);
    } catch (e) {
      setMsg("Error loading");
    } finally {
      setLoading(false);
    }
  }

  async function save() {
    if (!editing) return;
    try {
      const res = await fetch("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (res.ok) {
        setMsg("✓ Saved");
        setTimeout(() => setMsg(""), 2000);
        setEditing(null);
        await load();
      } else {
        setMsg("Error saving");
      }
    } catch (e) {
      setMsg("Error saving");
    }
  }

  if (status === "loading") return <div className="p-8">Loading...</div>;

  return (
    <div className="p-6 max-w-6xl mx-auto" style={{ background: "#F6F5F2", minHeight: "100vh" }}>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Admin - Edit Content</h1>
        <button
          onClick={() => signOut()}
          className="px-4 py-2 text-white rounded-lg font-semibold"
          style={{ background: "#2741E8" }}
        >
          Sign Out
        </button>
      </div>

      {msg && (
        <div
          className={`p-3 rounded-lg mb-4 ${
            msg.includes("✓") ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
          }`}
        >
          {msg}
        </div>
      )}

      <select
        value={scope}
        onChange={(e) => setScope(e.target.value)}
        className="px-3 py-2 border border-gray-300 rounded-lg mb-6"
      >
        <option value="">All scopes</option>
        {["home", "chat", "community", "events", "give", "global"].map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>

      {loading ? (
        <div className="text-center py-10 text-gray-600">Loading...</div>
      ) : (
        <div className="bg-white rounded-lg overflow-hidden shadow-sm">
          <table className="w-full">
            <thead>
              <tr style={{ background: "#f5f5f5" }}>
                <th className="px-4 py-3 text-left font-semibold text-sm">Scope</th>
                <th className="px-4 py-3 text-left font-semibold text-sm">Key</th>
                <th className="px-4 py-3 text-left font-semibold text-sm">Value</th>
                <th className="px-4 py-3 text-left font-semibold text-sm">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={`${r.scope}-${r.key}`} style={{ borderBottom: "1px solid #eee" }}>
                  <td className="px-4 py-3 text-sm font-mono text-gray-600">{r.scope}</td>
                  <td className="px-4 py-3 text-sm font-mono text-gray-600">{r.key}</td>
                  <td className="px-4 py-3 text-sm truncate">{r.value}</td>
                  <td className="px-4 py-3 text-sm">
                    <button
                      onClick={() => setEditing(r)}
                      className="px-3 py-1 text-white rounded text-sm font-semibold"
                      style={{ background: "#2741E8" }}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full">
            <h3 className="text-lg font-bold mb-4">Edit {editing.key}</h3>
            <textarea
              value={editing.value}
              onChange={(e) => setEditing({ ...editing, value: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4 font-mono text-sm"
              style={{ minHeight: "100px" }}
            />
            <div className="flex gap-3">
              <button
                onClick={() => setEditing(null)}
                className="flex-1 px-4 py-2 bg-gray-300 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={save}
                className="flex-1 px-4 py-2 text-white rounded-lg font-semibold"
                style={{ background: "#2741E8" }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
