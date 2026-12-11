export function MapEmbed({ query }: { query: string }) {
  return (
    <iframe
      title="Map showing Fig & Olive Kitchen at The Cider Press Centre"
      src={`https://www.google.com/maps?q=${query}&output=embed`}
      className="aspect-[4/3] w-full border border-border"
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
    />
  );
}
