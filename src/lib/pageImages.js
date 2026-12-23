/**
 * Optional images for /get-found. Drop files into assets/get-found/ with the
 * names listed in assets/get-found/README.md and they appear with no code
 * change. A section whose image is missing simply doesn't render.
 */
const found = import.meta.glob("../../assets/get-found/*.{webp,jpg,jpeg,png,svg}", {
  eager: true,
  query: "?url",
  import: "default",
});

export function pageImage(name) {
  const key = Object.keys(found).find((k) => new RegExp(`/${name}\\.(webp|jpe?g|png|svg)$`).test(k));
  return key ? found[key] : null;
}
