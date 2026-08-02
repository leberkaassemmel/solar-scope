interface SystemSizeInfoProps {
  sizeKWp: number;
}

export default function SystemSizeInfo({ sizeKWp }: SystemSizeInfoProps) {
  const minKWh = Math.round(sizeKWp * 800);
  const maxKWh = Math.round(sizeKWp * 1200);

  return (
    <div className="system-size-card card">
      <h4>Estimated System</h4>
      <p className="size-value">{sizeKWp.toFixed(1)} kWp</p>
      <p className="size-detail">Typical annual output ≈ {minKWh.toLocaleString()}–{maxKWh.toLocaleString()} kWh</p>
      <p className="size-note">Based on your measured production and local solar irradiation.</p>
    </div>
  );
}
