// based on HAR specs: https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/devtools/network/getHAR
export interface HarEntrySummary {
  id: number;
  method: string;
  url: string;
  status: number;
  statusText: string;
  time: number;
  startedDateTime: string;
}

export interface ParsedHarResult {
  totalRequests: number;
  failedRequests: number;
  entries: HarEntrySummary[];
}

export type WorkerResponse =
  | { status: "success"; data: ParsedHarResult }
  | { status: "error"; error: string };
