// Maps the AI-suggestions API response shape into the shape
// SuggestionCard / AdminDashboard expects.
// response.json is used as mock data for now — swap for a real
// POST /analyze call to the AI Service (port 5000) later and run
// the result through this same function.

const CONFIDENCE_MAP = { high: 90, medium: 70, low: 45 };

function derivePriority(impactEstimate = "") {
  const first = impactEstimate.split(":")[0]?.trim().toLowerCase();
  if (first === "high" || first === "medium" || first === "low") return first;
  return "medium"; // fallback if the string doesn't start with a level
}

export function transformSuggestions(rawSuggestions) {
  if (!Array.isArray(rawSuggestions)) {
    console.warn("transformSuggestions: expected an array, got", rawSuggestions);
    return [];
  }
  return rawSuggestions.map((s) => ({
    id: s.id,
    title: s.title,
    reason: s.issue,
    file: s.codePatch?.file || s.affectedPage || "—",
    confidence: CONFIDENCE_MAP[s.confidence] ?? 60,
    priority: derivePriority(s.impactEstimate),
    tag: (s.category || "general").toUpperCase(),
    status: "pending",
    why: s.recommendation,
    patch: s.codePatch?.code || "",
  }));
}
