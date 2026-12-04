import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/exit-address/route";

describe("Route Handler de morada das saídas", () => {
  it("indica que o endpoint foi removido", async () => {
    const response = await GET();

    expect(response.status).toBe(410);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    await expect(response.json()).resolves.toEqual({
      error: "endpoint_removed",
      message: "A morada das saídas deixou de estar disponível.",
    });
  });
});
