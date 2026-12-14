/** @param {unknown} children */
function hasRenderableChild(children) {
  if (children === null || children === undefined || typeof children === "boolean") return false;
  if (typeof children === "string") return children.length > 0;
  if (Array.isArray(children)) return children.some(hasRenderableChild);
  return true;
}

/** @param {unknown[]} cards @param {unknown} children */
export function shouldRenderScatterCards(cards, children) {
  return cards.length > 0 || hasRenderableChild(children);
}
