import type { Character } from "./journey-data";
import { portraitIllustration } from "./illustrations";

const PORTRAIT_REVISION = "graphic-novel-v2";

export function CharacterPortrait({
  character,
  eager = false,
}: {
  character: Pick<Character, "id" | "tone">;
  eager?: boolean;
}) {
  const artwork = portraitIllustration(character.id);
  return (
    <div className={"avatar avatar-" + character.tone} aria-hidden="true">
      <picture>
        <source srcSet={artwork.src + "?v=" + PORTRAIT_REVISION} type="image/webp" />
        <img
          src={"images/characters/" + character.id + ".jpg?v=" + PORTRAIT_REVISION}
          alt=""
          data-illustration-collection={artwork.collection}
          width={artwork.width}
          height={artwork.height}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
        />
      </picture>
    </div>
  );
}
