import React, { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "pulsnat_admin_banners_v1";

function isBannerActive(banner, now = Date.now()) {
  if (!banner.enabled) return false;
  const start = banner.startAt ? new Date(banner.startAt).getTime() : null;
  const end = banner.endAt ? new Date(banner.endAt).getTime() : null;
  if (start && Number.isFinite(start) && now < start) return false;
  if (end && Number.isFinite(end) && now > end) return false;
  return true;
}

export function AdminBannerBar({ route = "/" }) {
  const [banners, setBanners] = useState([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setBanners(JSON.parse(raw));
    } catch {
      setBanners([]);
    }
  }, []);

  const visible = useMemo(
    () =>
      banners.filter(
        (b) => isBannerActive(b) && (b.targetRoute === "all" || b.targetRoute === route)
      ),
    [banners, route]
  );

  if (visible.length === 0) return null;

  return (
    <div role="region" aria-label="Admin-Banner" style={{ display: "grid", gap: 8, marginBottom: 12 }}>
      {visible.map((b) => (
        <div
          key={b.id}
          style={{
            padding: "10px 14px",
            borderRadius: 8,
            border: "1px solid currentColor",
            background: b.type === "warning" ? "#fff4e5" : b.type === "maintenance" ? "#fdecea" : "#eef6ff",
          }}
        >
          <strong>[{b.type.toUpperCase()}]</strong> {b.text}
        </div>
      ))}
    </div>
  );
}

export function AdminBannerConsole() {
  const [banners, setBanners] = useState([]);
  const [text, setText] = useState("");
  const [type, setType] = useState("info");
  const [targetRoute, setTargetRoute] = useState("all");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [status, setStatus] = useState({ kind: "idle", message: "" });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      setBanners(Array.isArray(parsed) ? parsed : []);
    } catch (err) {
      setStatus({ kind: "error", message: `Lesefehler: ${err.message}` });
    }
  }, []);

  function persist(next) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setBanners(next);
      setStatus({ kind: "ok", message: "Banner gespeichert." });
    } catch (err) {
      setStatus({ kind: "error", message: `Speichern fehlgeschlagen: ${err.message}` });
    }
  }

  function handleAdd(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      setStatus({ kind: "error", message: "Bitte einen Banner-Text eingeben." });
      return;
    }
    if (startAt && endAt && new Date(endAt) < new Date(startAt)) {
      setStatus({ kind: "error", message: "Enddatum liegt vor dem Startdatum." });
      return;
    }

    const item = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      text: trimmed,
      type,
      targetRoute,
      startAt: startAt || null,
      endAt: endAt || null,
      enabled: true,
    };

    persist([item, ...banners]);
    setText("");
    setStatus({ kind: "ok", message: "Banner hinzugefügt und lokal gespeichert." });
  }

  function toggleBanner(id) {
    persist(banners.map((b) => (b.id === id ? { ...b, enabled: !b.enabled } : b)));
  }

  function removeBanner(id) {
    persist(banners.filter((b) => b.id !== id));
  }

  return (
    <section style={{ display: "grid", gap: 16 }}>
      <h3>Admin-Banner-Manager</h3>

      <form onSubmit={handleAdd} style={{ display: "grid", gap: 8 }}>
        <input
          type="text"
          placeholder="Banner-Text..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="info">Info</option>
            <option value="warning">Warnung</option>
            <option value="maintenance">Wartung</option>
          </select>
          <input
            type="text"
            placeholder="Zielroute (z. B. all, /shop, /games)"
            value={targetRoute}
            onChange={(e) => setTargetRoute(e.target.value)}
          />
          <input type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} />
          <input type="datetime-local" value={endAt} onChange={(e) => setEndAt(e.target.value)} />
          <button type="submit">Banner hinzufügen</button>
        </div>
      </form>

      {status.kind !== "idle" && (
        <div style={{ color: status.kind === "error" ? "#b00020" : "#1b5e20" }}>
          {status.message}
        </div>
      )}

      <div>
        <strong>Live-Vorschau:</strong>
        <AdminBannerBar route={targetRoute} />
      </div>

      <ul style={{ display: "grid", gap: 8, padding: 0, listStyle: "none" }}>
        {banners.map((b) => (
          <li key={b.id} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <span>[{b.type}] {b.text} ({b.targetRoute})</span>
            <button type="button" onClick={() => toggleBanner(b.id)}>
              {b.enabled ? "Deaktivieren" : "Aktivieren"}
            </button>
            <button type="button" onClick={() => removeBanner(b.id)}>Löschen</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
