/* Opt-in, local-only export of anonymised question-pilot responses.
   Nothing is sent to the server. Export requires an explicit user click. */
(function initialisePilotCapture() {
  const STORAGE_KEY = "belajarskd.pilotParticipantId";
  const HEADER = ["participant_id", "session_id", "question_id", "option_index", "option_index_basis"];

  function randomId(prefix) {
    const token = globalThis.crypto?.randomUUID
      ? globalThis.crypto.randomUUID()
      : Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12);
    return prefix + "-" + token;
  }

  function participantId() {
    try {
      let id = localStorage.getItem(STORAGE_KEY) || "";
      if (!/^p-[A-Za-z0-9-]{8,64}$/.test(id)) {
        id = randomId("p");
        localStorage.setItem(STORAGE_KEY, id);
      }
      return id;
    } catch {
      return randomId("p");
    }
  }

  function resetParticipantId() {
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    return participantId();
  }

  function selectUniqueItems(items, limit) {
    const unique = new Map();
    for (const item of Array.isArray(items) ? items : []) {
      if (item && typeof item.id === "string" && item.id.trim()) unique.set(item.id, item);
    }
    return [...unique.values()].slice(0, Math.max(0, Number(limit) || 0));
  }

  function csvCell(value) {
    const text = String(value ?? "");
    return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }

  function createCsv({ items, answers, participant, session }) {
    if (!Array.isArray(items) || !items.length) throw new Error("No pilot questions to export.");
    if (!participant || !session) throw new Error("Pilot participant and session IDs are required.");

    const rows = [HEADER.join(",")];
    for (let index = 0; index < items.length; index += 1) {
      const item = items[index];
      if (!item || typeof item.id !== "string" || !item.id.trim()) continue;
      const displayIndex = answers?.[index];
      let compactIndex = "";
      if (displayIndex !== undefined && displayIndex !== null) {
        const mapped = Array.isArray(item.optionIndexes)
          ? item.optionIndexes[displayIndex]
          : displayIndex;
        if (Number.isInteger(mapped) && mapped >= 0 && mapped <= 4) {
          compactIndex = String(mapped);
        }
      }
      rows.push([participant, session, item.id, compactIndex, "compact"].map(csvCell).join(","));
    }
    if (rows.length === 1) throw new Error("No stable question IDs were found in this pilot session.");
    const safeSession = String(session).replace(/[^A-Za-z0-9_-]/g, "-").slice(0, 80);
    return {
      csv: "\uFEFF" + rows.join("\r\n") + "\r\n",
      rowCount: rows.length - 1,
      filename: "belajar-skd-pilot-" + safeSession + ".csv"
    };
  }

  function download({ items, answers, session }) {
    const participant = participantId();
    const payload = createCsv({ items, answers, participant, session });
    const blob = new Blob([payload.csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = payload.filename;
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return { rowCount: payload.rowCount, filename: payload.filename };
  }

  // Deterministic form assignment: the same anonymous participant always receives the same form,
  // and a new participant ID may receive a different one.
  function assignForm(formCount) {
    const count = Math.floor(Number(formCount) || 0);
    if (count < 1) throw new Error("At least one pilot form is required.");
    const id = participantId();
    let hash = 2166136261;
    for (let index = 0; index < id.length; index += 1) {
      hash ^= id.charCodeAt(index);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    return hash % count;
  }

  window.SKD_PILOT_CAPTURE = { assignForm, createCsv, download, resetParticipantId, selectUniqueItems };
})();
