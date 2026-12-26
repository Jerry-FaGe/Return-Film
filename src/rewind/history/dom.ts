export function get(root: ParentNode, selector: string) {
  const node = root.querySelector<HTMLElement>(selector);
  if (!node) throw new Error('Missing artwork element ' + selector);
  return node;
}
export function el(className: string, text = '') {
  const node = document.createElement('div');
  node.className = className;
  if (text) node.textContent = text;
  return node;
}
export const px = (n: number) => n + 'px';
export const y = (n: number) => 'translateY(' + px(n) + ')';
export const css = (node: HTMLElement, styles: Partial<CSSStyleDeclaration>) =>
  Object.assign(node.style, styles);
export const layer = (node: HTMLElement, x: number, top: number) =>
  css(node, { position: 'absolute', left: px(x), top: px(top), margin: '0' });
export function artwork(body: string) {
  const template = document.createElement('template');
  template.innerHTML = body;
  return get(template.content, '.desktop');
}
export function clone(root: ParentNode, query: string) {
  return get(root, query).cloneNode(true) as HTMLElement;
}
export function tone(a: string, b: string, p: number) {
  return (
    'rgb(' +
    [1, 3, 5]
      .map((i) => {
        const v = parseInt(a.slice(i, i + 2), 16);
        return Math.round(v + (parseInt(b.slice(i, i + 2), 16) - v) * p);
      })
      .join(',') +
    ')'
  );
}
