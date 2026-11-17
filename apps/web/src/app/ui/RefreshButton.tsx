interface RefreshButtonProps {
  loading: boolean;
  onRefresh: () => void;
}

export function RefreshButton({
  loading,
  onRefresh,
}: RefreshButtonProps) {
  return (
    <button
      className="refresh-button"
      type="button"
      disabled={loading}
      onClick={onRefresh}
    >
      <svg className="refresh-button__icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 12a8 8 0 1 1-2.3-5.7" />
        <path d="M20 4v5h-5" />
      </svg>
      <span>{loading ? "A atualizar…" : "Atualizar"}</span>
    </button>
  );
}
