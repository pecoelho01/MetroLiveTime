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
      <span className="refresh-button__icon" aria-hidden="true">
        ↻
      </span>
      <span>{loading ? "A atualizar…" : "Atualizar"}</span>
    </button>
  );
}
