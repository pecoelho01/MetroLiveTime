import { fetchJson } from "@/server/http";

const LINE_STATUS_URL =
  "https://app.metrolisboa.pt/status/getLinhas.php";

export class LineStatusGateway {
  fetchStatus(): Promise<unknown> {
    return fetchJson(LINE_STATUS_URL, {
      headers: {
        accept: "application/json",
      },
    });
  }
}

export const lineStatusGateway = new LineStatusGateway();
