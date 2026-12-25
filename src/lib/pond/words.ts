// Copies the words inside an element onto a dot layer, exactly where the page shows them.
// Pictures are left out, and so is anything marked data-drawn, which the pond draws for itself.
export function traceWords(main: HTMLElement, layer: CanvasRenderingContext2D, cell: number): void {
  const texts = document.createTreeWalker(main, NodeFilter.SHOW_TEXT), range = document.createRange();
  layer.save();
  layer.textBaseline = "alphabetic";
  for (let node = texts.nextNode(); node; node = texts.nextNode()) {
    const text = (node as Text).data, el = node.parentElement;
    if (!el || !text.trim()) continue;
    const skipped = el.closest("figure, [data-drawn], script, style");
    if (skipped && skipped !== main && main.contains(skipped)) continue;
    const { top, bottom } = el.getBoundingClientRect();
    if (bottom < 0 || top > innerHeight) continue;
    const style = getComputedStyle(el), size = parseFloat(style.fontSize) / cell;
    // Always at 400, the one weight Geist Serif has. The browser would fake any other, and leave holes in the letters.
    layer.font = `400 ${size}px ${style.fontFamily}`;
    layer.letterSpacing = `${(parseFloat(style.letterSpacing) || 0) / cell}px`;
    layer.fillStyle = style.color;
    const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = layer.measureText("H");
    for (const word of text.matchAll(/\S+/g)) {
      range.setStart(node, word.index); range.setEnd(node, word.index + word[0].length);
      const [box] = range.getClientRects();
      if (box && box.bottom > 0 && box.top < innerHeight) layer.fillText(word[0], box.left / cell, box.top / cell + box.height / cell * up / (up + down));
    }
  }
  layer.restore();
}
