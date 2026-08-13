"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="network-choice">
      <div className="network-choice__inner">
        <p className="eyebrow">MetroLiveTime</p>
        <h1>Não foi possível abrir esta página</h1>
        <button className="network-option" type="button" onClick={reset}>
          <strong>Tentar novamente</strong>
        </button>
      </div>
    </main>
  );
}
