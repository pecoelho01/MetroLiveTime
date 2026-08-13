import http from "node:http";
import { afterEach, describe, expect, it } from "vitest";
import { requestText } from "@/server/http";

let testServer: http.Server | null = null;

describe("pedidos HTTP externos", () => {
  afterEach(async () => {
    if (testServer) {
      await new Promise<void>((resolve, reject) => {
        testServer?.close((error) => error ? reject(error) : resolve());
      });
      testServer = null;
    }
  });

  it("impõe um timeout absoluto mesmo quando continuam a chegar dados", async () => {
    testServer = http.createServer((_request, response) => {
      response.writeHead(200, { "content-type": "text/plain" });
      const interval = setInterval(() => response.write("fragmento"), 10);
      response.on("close", () => clearInterval(interval));
    });
    await new Promise<void>((resolve) => {
      testServer?.listen(0, "127.0.0.1", resolve);
    });
    const address = testServer.address();
    if (!address || typeof address === "string") {
      throw new Error("O servidor de teste não abriu uma porta TCP.");
    }

    await expect(requestText(
      `http://127.0.0.1:${address.port}`,
      { timeout: 50 },
    )).rejects.toMatchObject({ status: 504 });
  });
});
