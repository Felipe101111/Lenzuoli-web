const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-catalog-filter] a[data-filter]'));
const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-categorias]'));
const emptyMessage = document.querySelector<HTMLElement>('[data-filter-empty]');

function apply(category: string) {
  const known = links.some((l) => l.dataset.filter === category);
  const active = known ? category : '';
  let visible = 0;
  for (const card of cards) {
    const show = active === '' || (card.dataset.categorias ?? '').split(' ').includes(active);
    card.hidden = !show;
    if (show) visible += 1;
  }
  for (const link of links) {
    if (link.dataset.filter === active) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  if (emptyMessage) emptyMessage.hidden = visible > 0;
}

apply(new URLSearchParams(location.search).get('categoria') ?? '');

for (const link of links) {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const category = link.dataset.filter ?? '';
    apply(category);
    history.replaceState(null, '', link.href);
  });
}
