import http from "node:http";
import { afterEach, describe, expect, it } from "vitest";
import { requestJsonRecord, requestText } from "@/server/http";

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

  it("impõe o limite em bodies chunked sem Content-Length", async () => {
    const request = chunkedRequest(["{\"message\":\"", "olá\"}"]);

    await expect(requestJsonRecord(request, { maximumBytes: Buffer.byteLength('{"message":"olá"}') }))
      .resolves.toEqual({ message: "olá" });
  });

  it("impõe o limite quando Content-Length é inferior ao body real", async () => {
    const body = '{"message":"olá"}';
    const request = chunkedRequest([body], { "content-length": "1" });

    await expect(requestJsonRecord(request, { maximumBytes: Buffer.byteLength(body) - 1 }))
      .rejects.toMatchObject({ status: 413, payload: { error: "request_too_large" } });
  });

  it("rejeita quando um chunk posterior excede o limite e cancela o reader", async () => {
    let cancelled = false;
    const requestInit: RequestInit = {
      method: "POST",
      body: new ReadableStream<Uint8Array>({
        start(controller) {
          controller.enqueue(new TextEncoder().encode('{"value":"a"}'));
          controller.enqueue(new TextEncoder().encode("x"));
        },
        cancel() {
          cancelled = true;
        },
      }),
    };
    Object.assign(requestInit, { duplex: "half" });
    const request = new Request("http://localhost", requestInit);

    await expect(requestJsonRecord(request, { maximumBytes: 13 }))
      .rejects.toMatchObject({ status: 413, payload: { error: "request_too_large" } });
    expect(cancelled).toBe(true);
  });

  it("aceita o limite exacto contando bytes UTF-8", async () => {
    const body = '{"value":"€"}';

    await expect(requestJsonRecord(chunkedRequest([body]), {
      maximumBytes: Buffer.byteLength(body),
    })).resolves.toEqual({ value: "€" });
  });
});

function chunkedRequest(chunks: string[], headers?: HeadersInit): Request {
  const encoder = new TextEncoder();
  const requestInit: RequestInit = {
    method: "POST",
    headers,
    body: new ReadableStream<Uint8Array>({
      start(controller) {
        for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
        controller.close();
      },
    }),
  };
  Object.assign(requestInit, { duplex: "half" });
  return new Request("http://localhost", requestInit);
}
