const list = document.querySelector('#cards');
const sort = document.querySelector('#sort-cards');
const cards = Array.from(list.children);
const byPrice = (left, right) => Number(left.dataset.price) - Number(right.dataset.price);

sort.value = 'lot';
sort.addEventListener('change', () => {
  const orderedCards = [...cards];
  if (sort.value === 'price-asc') orderedCards.sort(byPrice);
  if (sort.value === 'price-desc') orderedCards.sort((left, right) => byPrice(right, left));
  const reordered = document.createDocumentFragment();
  reordered.append(...orderedCards);
  list.append(reordered);
});
sort.closest('.sort-control').hidden = false;
