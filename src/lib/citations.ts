import { ReferenceItem } from "@/types/research";

export function generateCitationKey(item: { title: string; year?: string }, existingKeys: string[] = []): string {
  const title = item.title.toLowerCase().replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();
  const words = title.split(" ").filter((w) => w.length > 2).slice(0, 3);
  const slug = words.join("");

  const year = item.year?.trim() || "";
  let base = slug ? `${slug}${year}` : `reference${year}`;

  if (!base || base.length < 3) base = `reference${Date.now().toString(36)}`;

  // Remove duplicates
  if (!existingKeys.includes(base)) return base;

  let suffix = "a";
  let candidate = `${base}${suffix}`;
  while (existingKeys.includes(candidate)) {
    suffix = String.fromCharCode(suffix.charCodeAt(0) + 1);
    candidate = `${base}${suffix}`;
  }
  return candidate;
}

export function formatBibtex(ref: ReferenceItem): string {
  const key = ref.citationKey || generateCitationKey(ref);
  const author = ref.authors?.split(",")[0]?.trim() ?? "Unknown";
  let entry = "";

  if (ref.sourceType === "paper") {
    entry = `@article{${key},
  title = {${ref.title}},
  author = {${ref.authors ?? "Unknown"}},
  year = {${ref.year ?? ""}},
  journal = {${ref.venue ?? ""}},`;
  } else if (ref.sourceType === "web" || ref.sourceType === "blog") {
    entry = `@misc{${key},
  title = {${ref.title}},
  author = {${ref.authors ?? ""}},
  year = {${ref.year ?? ""}},`;
  } else {
    entry = `@misc{${key},
  title = {${ref.title}},
  author = {${ref.authors ?? ""}},
  year = {${ref.year ?? ""}},`;
  }

  if (ref.url) entry += `\n  url = {${ref.url}},`;
  entry += `\n  note = {Relevance: ${ref.relevance}${ref.summary ? `. ` + ref.summary.slice(0, 100) : ""}}`;
  entry += `\n}`;

  return entry;
}

export function dedupeReferences(
  existing: ReferenceItem[],
  incoming: ReferenceItem[]
): ReferenceItem[] {
  const existingKeys = new Set(existing.map((r) => r.citationKey));
  const existingTitles = new Set(existing.map((r) => r.title.toLowerCase().trim()));
  const existingUrls = new Set(existing.map((r) => r.url?.toLowerCase().trim()).filter(Boolean));

  const unique = incoming.filter((r) => {
    const keyMatch = existingKeys.has(r.citationKey);
    const titleMatch = existingTitles.has(r.title.toLowerCase().trim());
    const urlMatch = r.url ? existingUrls.has(r.url.toLowerCase().trim()) : false;
    return !keyMatch && !titleMatch && !urlMatch;
  });

  return unique;
}

export function formatCitationText(ref: ReferenceItem): string {
  const parts: string[] = [];
  parts.push(ref.title);
  if (ref.authors) parts.push(ref.authors);
  if (ref.year) parts.push(ref.year);
  if (ref.venue) parts.push(ref.venue);
  return parts.join(", ");
}

export function slugifyFilename(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
}
