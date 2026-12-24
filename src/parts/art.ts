/** The few pictures in the film that are not drawn while it renders. `assets/CREDITS.md` says how each was made. */
import type { Picture } from "../engine/stage.ts";

export type ArtName = "runner" | "friendA" | "friendB";

export const ART_FILES: Record<ArtName, string> = {
  runner: "runner.png",
  friendA: "friend-a.png",
  friendB: "friend-b.png",
};

const pictures = new Map<ArtName, Picture>();

export const registerArt = (name: ArtName, picture: Picture): void => void pictures.set(name, picture);

export function art(name: ArtName): Picture {
  const picture = pictures.get(name);
  if (!picture) throw new Error(`picture "${name}" is not loaded`);
  return picture;
}
