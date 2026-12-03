/** Confirma que um valor externo é um objeto simples, e não `null` nem uma lista. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
