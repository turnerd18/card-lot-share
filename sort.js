const list = document.querySelector('#cards');
const sort = document.querySelector('#sort-cards');
const cards = Array.from(list.children);
const byPrice = (left, right) => Number(left.dataset.price) - Number(right.dataset.price);
const byCardNumber = (left, right) => Number(left.dataset.cardNumber) - Number(right.dataset.cardNumber);
const comparators = {
  'price-asc': byPrice,
  'price-desc': (left, right) => byPrice(right, left),
  'card-number': byCardNumber,
};

sort.value = sort.querySelector('option[selected]')?.value ?? sort.options[0].value;
sort.addEventListener('change', () => {
  const orderedCards = [...cards];
  const compare = comparators[sort.value];
  if (compare) orderedCards.sort(compare);
  const reordered = document.createDocumentFragment();
  reordered.append(...orderedCards);
  list.append(reordered);
});
sort.closest('.sort-control').hidden = false;
