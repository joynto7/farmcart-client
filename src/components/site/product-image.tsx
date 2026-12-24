export function ProductImage({
  src,
  alt,
  className,
  loading = "lazy",
}: {
  src: string;
  alt: string;
  className: string;
  /** "eager" for photos at the top of a page. */
  loading?: "lazy" | "eager";
}) {
  // Farmers paste links from any host, so these cannot go through next/image.
  return (
    // biome-ignore lint/performance/noImgElement: arbitrary remote hosts
    <img
      src={src}
      alt={alt}
      loading={loading}
      className={`bg-muted object-cover ${className}`}
    />
  );
}
