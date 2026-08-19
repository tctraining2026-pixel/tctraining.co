export function SectionHeader({
  title,
  lead,
  light = false,
}: {
  title: string;
  lead?: string;
  light?: boolean;
}) {
  return (
    <div className="max-w-2xl">
      <h2 className={`text-3xl font-bold ${light ? "text-cream" : "text-navy"}`}>{title}</h2>
      <div className="gold-rule mt-4" />
      {lead && (
        <p className={`mt-4 leading-8 ${light ? "text-cream/75" : "text-muted"}`}>{lead}</p>
      )}
    </div>
  );
}
