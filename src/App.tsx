import { useState, type ChangeEvent } from "react";
import HarParserWorker from "./workers/harParser.worker?worker";
import type { ParsedHarResult, WorkerResponse } from "./types/har";

export function App() {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>();
  const [parse, setParse] = useState<ParsedHarResult>();
  const [fileName, setFileName] = useState<string>();

  const fileUploaded = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target?.files;
    if (file && file.length > 0) {
      setLoading(true);
      setError("");
      setParse(undefined);
      setFileName(file[0].name);
      const worker = new HarParserWorker();
      worker.addEventListener(
        "message",
        (event: MessageEvent<WorkerResponse>) => {
          console.log(event.data);
          if (event.data.status === "success") {
            setParse(event.data.data);
          } else if (event.data.status === "error") {
            setError(event.data.error);
          }

          setLoading(false);
          worker.terminate();
        },
      );

      worker.addEventListener("error", () => {
        setError("worker error");
        setLoading(false);
        worker.terminate();
      });

      worker.postMessage(file[0]);
    }
  };

  return (
    <div>
      <input type="file" onChange={fileUploaded} disabled={loading} />
      {fileName && <div>Filename: {fileName}</div>}
      {parse && (
        <div>
          Failed Requests: {parse.failedRequests}, Total Requests:{" "}
          {parse.totalRequests}
        </div>
      )}
      <br />
      {parse && (
        <ul>
          <u>Summary</u>
          {parse.entries.map((entry) => (
            <li key={entry.id}>
              <br />
              <div>Method: {entry.method}</div>
              <div>Start Datetime: {entry.startedDateTime}</div>
              <div>Status: {entry.status}</div>
              <div>Status Text: {entry.statusText}</div>
              <div>Time: {entry.time}</div>
              <div>URL: {entry.url}</div>
            </li>
          ))}
        </ul>
      )}
      {error && <div>{error}</div>}
    </div>
  );
}
