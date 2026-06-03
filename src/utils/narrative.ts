import type { SummarySegment } from "../types/risk";

const SECTION_HEADER_PATTERN = /(?:^|[\s\r\n]+)\uC139\uC158\s*[123](?!\d)\s*/g;

export function stripNarrativeSectionHeaders(raw: string): string[] {
  const normalized = raw.trim();

  if (!normalized) {
    return [];
  }

  return normalized
    .replace(/\r\n/g, "\n")
    .split(SECTION_HEADER_PATTERN)
    .flatMap((section) => section.split(/\n{2,}/))
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function narrativeToSummarySegments(raw: string): SummarySegment[] {
  return stripNarrativeSectionHeaders(raw).map((text) => ({ text }));
}
