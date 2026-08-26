"use client";

import { useWebPush } from "@/app/(metro)/[network]/ui/WebPushProvider";

export function LineNotificationButton({ line }: { line: string }) {
  const {
    available,
    busy,
    enabled,
    isLineSelected,
    toggleLine,
  } = useWebPush();
  const selected = isLineSelected(line);
  const disabled = busy || !available || !enabled;
  const action = selected ? "Desativar" : "Ativar";
  const label = disabled
    ? `Ativa as notificações nas Definições para receber alertas da Linha ${line}`
    : `${action} alertas da Linha ${line}`;

  return (
    <button
      className={`line-notification-button${selected ? " selected" : ""}`}
      type="button"
      aria-label={label}
      aria-pressed={selected}
      title={label}
      disabled={disabled}
      onClick={() => void toggleLine(line)}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </svg>
    </button>
  );
}
