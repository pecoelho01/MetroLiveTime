import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="network-choice">
      <div className="network-choice__inner">
        <p className="eyebrow">Erro 404</p>
        <h1>Página não encontrada</h1>
        <Link className="network-option" href="/">
          <strong>Escolher uma rede</strong>
        </Link>
      </div>
    </main>
  );
}
