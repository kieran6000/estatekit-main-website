/**
 * Optional photos for the /get-found demo site. Drop files into assets/demo/
 * named hero, agent, sale-1, sale-2, sale-3 (webp, jpg or png) and they show
 * up with no code change. Until then the demo uses styled placeholders.
 * assets/demo/README.md has the ChatGPT prompts for each one.
 */
const found = import.meta.glob("../../assets/demo/*.{webp,jpg,jpeg,png}", {
  eager: true,
  query: "?url",
  import: "default",
});

export function demoImage(name) {
  const key = Object.keys(found).find((k) => new RegExp(`/${name}\\.(webp|jpe?g|png)$`).test(k));
  return key ? found[key] : null;
}
