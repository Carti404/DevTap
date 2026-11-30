interface CloseButtonProps {
  onClick: () => void;
  label?: string;
}

export function CloseButton({ onClick, label = 'Cerrar' }: CloseButtonProps) {
  return (
    <button type="button" className="btn-x" aria-label={label} onClick={onClick}>
      ✕
    </button>
  );
}
