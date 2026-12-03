// Bach-code
interface Props {
  value: number;
  small?: boolean;
  onChange?: (v: number) => void;
}

export default function Stars({ value, small, onChange }: Props) {
  return (
    <span className={`stars${small ? ' small' : ''}${onChange ? ' input' : ''}`} aria-label={`${value} sao`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={n <= Math.round(value) ? 'on' : ''}
          onClick={onChange ? () => onChange(n) : undefined}
          role={onChange ? 'button' : undefined}
        >
          ★
        </span>
      ))}
    </span>
  );
}
