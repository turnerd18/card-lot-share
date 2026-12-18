const list = document.querySelector('#cards');
const sort = document.querySelector('#sort-cards');
const cards = Array.from(list.children);
function byPrice(left, right, direction) {
  const leftPrice = left.dataset.price;
  const rightPrice = right.dataset.price;
  const leftMissing = leftPrice == null || leftPrice === '';
  const rightMissing = rightPrice == null || rightPrice === '';
  if (leftMissing || rightMissing) return Number(leftMissing) - Number(rightMissing);
  return direction * (Number(leftPrice) - Number(rightPrice));
}
const byCardNumber = (left, right) => Number(left.dataset.cardNumber) - Number(right.dataset.cardNumber);
const comparators = {
  'price-asc': (left, right) => byPrice(left, right, 1),
  'price-desc': (left, right) => byPrice(left, right, -1),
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
