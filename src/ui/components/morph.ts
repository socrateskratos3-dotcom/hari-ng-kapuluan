/** Updates `target`'s children to match `html`, keeping existing elements (and so focus, scroll and CSS animations). */
export function morph(target: Element, html: string): void {
  const t = document.createElement('template');
  t.innerHTML = html;
  children(target, t.content);
}

function children(from: Node, to: Node): void {
  const next = [...to.childNodes];
  next.forEach((n, i) => {
    const old = from.childNodes[i];
    if (!old) from.appendChild(n);
    else if (same(old, n)) patch(old, n);
    else from.replaceChild(n, old);
  });
  while (from.childNodes.length > next.length) from.lastChild?.remove();
}

const key = (n: Node): string | null => (n instanceof Element ? n.getAttribute('data-key') : null);
const same = (a: Node, b: Node): boolean => a.nodeName === b.nodeName && key(a) === key(b);

function patch(a: Node, b: Node): void {
  if (a.nodeType === Node.TEXT_NODE) {
    if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue;
    return;
  }
  if (!(a instanceof Element) || !(b instanceof Element)) return;
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
  for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  if (a.hasAttribute('data-live') && b.hasAttribute('data-live')) return; // holds its own canvas
  // Input values belong to the player: attributes are patched, the typed value is left alone.
  children(a, b);
}
