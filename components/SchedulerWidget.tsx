"use client";
import { useEffect, useState } from "react";

type Appt = {
  id: string;
  name: string;
  phone: string;
  serviceType: string;
  datetimeISO: string;
  status: string;
};

export default function SchedulerWidget() {
  const [items, setItems] = useState<Appt[]>([]);
  const [loading, setLoading] = useState(false);

  async function refresh() {
    const res = await fetch("/api/appointments", { cache: "no-store" });
    const data = await res.json();
    setItems(data.items ?? []);
  }

  useEffect(() => {
    refresh();
  }, []);

  return (
    <div className="card">
      <h3>Appointments</h3>
      <button className="btn" onClick={refresh} disabled={loading}>Refresh</button>
      <ul className="list">
        {items.length === 0 && <li>No appointments yet.</li>}
        {items.map((a) => (
          <li key={a.id}>
            <div><strong>{a.name}</strong> &middot; {a.serviceType}</div>
            <div>{a.phone}</div>
            <div>{a.datetimeISO} &middot; <em>{a.status}</em></div>
          </li>
        ))}
      </ul>
      <div style={{ marginTop: 12 }}>
        <CalendlyEmbed />
      </div>
    </div>
  );
}

function CalendlyEmbed() {
  const url = process.env.NEXT_PUBLIC_CALENDLY_URL;
  if (!url) {
    return <p style={{ fontSize: 12, color: "#666" }}>Calendly not configured.</p>;
  }
  return (
    <iframe
      src={url}
      title="Calendly"
      style={{ width: "100%", height: 420, border: "1px solid #eee", borderRadius: 8 }}
    />
  );
}

