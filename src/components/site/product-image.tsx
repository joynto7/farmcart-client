export function ProductImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className: string;
}) {
  // Farmers paste links from any host, so these cannot go through next/image.
  return (
    // biome-ignore lint/performance/noImgElement: arbitrary remote hosts
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={`bg-muted object-cover ${className}`}
    />
  );
}
