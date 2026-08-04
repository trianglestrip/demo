export function createDiv(options = {}) {
  const el = document.createElement('div');
  if (options.classList) el.classList.add(...options.classList);
  if (options.id) el.id = options.id;
  if (options.addToBody !== false) document.body.appendChild(el);
  return el;
}
