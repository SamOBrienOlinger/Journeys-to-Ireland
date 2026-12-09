import type { Illustration } from "./illustrations";

type Props = {
  artwork: Illustration;
  rootPrefix?: string;
  className?: string;
  loading?: "eager" | "lazy";
};

/** The adjacent translated content carries all information; artwork adds context. */
export function EditorialIllustration({ artwork, rootPrefix = "", className = "", loading = "lazy" }: Props) {
  return <img
    className={`editorial-artwork ${className}`.trim()}
    data-illustration-collection={artwork.collection}
    src={rootPrefix + artwork.src}
    width={artwork.width}
    height={artwork.height}
    alt=""
    loading={loading}
    decoding="async"
    style={artwork.position ? { objectPosition: artwork.position } : undefined}
  />;
}
