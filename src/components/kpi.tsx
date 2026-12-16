/** Roll only whole counts. The final value always sets the width and accessible text. */
export function Kpi({ value }: { value: string }) {
  if (!/^[0-9,]+\+?$/.test(value)) return value;
  const total = Number(value.replace(/[,+]/g, ""));
  const steps = [0, 0.36, 0.64, 0.83, 0.95];
  return (
    <span className="kpi">
      <span className="kpi-value">{value}</span>
      <span aria-hidden className="kpi-roll">
        {steps.map((step) => (
          <span key={step}>{String(Math.floor(total * step)).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}</span>
        ))}
        <span>{value}</span>
      </span>
    </span>
  );
}
