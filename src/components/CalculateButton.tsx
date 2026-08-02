interface CalculateButtonProps {
  onClick: () => void;
  disabled?: boolean;
  isLoading?: boolean;
}

export default function CalculateButton({
  onClick,
  disabled = false,
  isLoading = false,
}: CalculateButtonProps) {
  return (
    <button
      type="button"
      className="calculate-btn"
      onClick={onClick}
      disabled={disabled || isLoading}
    >
      {isLoading ? 'Calculating...' : 'Estimate Annual Production'}
    </button>
  );
}
