/** The original transparent harp, sized for the largest (44 CSS pixel) header. */
export function BrandMark({ rootPrefix = "" }: { rootPrefix?: string }) {
  const path = rootPrefix + "images/harp-heart-";
  return (
    <img className="brand-mark" alt="" aria-hidden="true" width={44} height={34}
      src={path + "1x.webp"} srcSet={`${path}2x.webp 2x, ${path}3x.webp 3x`} />
  );
}
