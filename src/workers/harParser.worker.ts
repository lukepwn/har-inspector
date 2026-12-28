import type {
  HarEntrySummary,
  ParsedHarResult,
  WorkerResponse,
} from "../types/har.ts";

self.addEventListener("message", async (event: MessageEvent<File>) => {
  try {
    const summaryList: HarEntrySummary[] = [];

    const file: File = event.data;
    const rawText = await file.text();
    const parsed = JSON.parse(rawText);

    const harEntries = parsed.log.entries;

    if (Array.isArray(harEntries)) {
      let failed = 0;
      for (let i = 0; i < harEntries.length; i++) {
        const harRequest = harEntries[i]?.request;
        const harResponse = harEntries[i]?.response;
        const summary: HarEntrySummary = {
          id: i,
          method: harRequest?.method,
          url: harRequest?.url,
          status: harResponse?.status,
          statusText: harResponse?.statusText,
          time: harEntries[i]?.time,
          startedDateTime: harEntries[i]?.startedDateTime,
        };
        summaryList.push(summary);
        const statusCode = summary.status;
        if (statusCode >= 400 || statusCode === 0) failed += 1;
      }
      const parsedSummary: ParsedHarResult = {
        totalRequests: summaryList.length,
        failedRequests: failed,
        entries: summaryList,
      };
      const workerResponseSuccess: WorkerResponse = {
        status: "success",
        data: parsedSummary,
      };

      self.postMessage(workerResponseSuccess);
    } else {
      const workerResponseError: WorkerResponse = {
        status: "error",
        error: "error: not an array of entries",
      };
      self.postMessage(workerResponseError);
    }
  } catch {
    const workerResponseError: WorkerResponse = {
      status: "error",
      error: "error: not a valid .HAR file",
    };
    self.postMessage(workerResponseError);
  }
});
