const currency = 'ل.س';
const categories = [
  { id: 'all', name: 'جميع الأصناف', icon: '✦' },
  { id: 'shawarma', name: 'قسم الشاورما', icon: '🌯' },
  { id: 'chicken', name: 'فروج', icon: '🔥' },
  { id: 'western-sandwich', name: 'سندويش الغربي', icon: '🍔' },
  { id: 'western-meal', name: 'وجبات الغربي', icon: '🍗' },
  { id: 'shawarma-meal', name: 'وجبات الشاورما', icon: '🍽️' },
  { id: 'potatoes', name: 'قسم البطاطا', icon: '🍟' },
  { id: 'drinks', name: 'المشروبات', icon: '🥤' },
  { id: 'appetizers', name: 'مقبلات', icon: '🥗' }
];
const dishes = [
  { name: 'شاورما دجاج', category: 'shawarma', price: 25000, description: 'شاورما دجاج متبلة مع الثومية والمخللات في خبز محمّص.', image: 2, badge: 'الأكثر طلباً' },
  { name: 'فروج مشوي كامل', category: 'chicken', price: 95000, description: 'فروج كامل مشوي على الفحم بتتبيلة الريس، مع مخللات وصوص.', image: 3, badge: 'اختيار الريس' },
  { name: 'نصف فروج مشوي', category: 'chicken', price: 50000, description: 'نصف فروج مشوي على الفحم مع بطاطا وخبز طازج.', image: 4 },
  { name: 'سندويش كرسبي', category: 'western-sandwich', price: 30000, description: 'قطع دجاج مقرمشة مع الجبنة والخس وصوص الريس في خبز محمّص.', image: 0, sheet: 'extra' },
  { name: 'برجر الريس دبل', category: 'western-sandwich', price: 45000, description: 'قطعتان من اللحم مع جبنة تشيدر وخضار طازجة وصوص الريس.', image: 0 },
  { name: 'برجر دجاج كرسبي', category: 'western-sandwich', price: 35000, description: 'دجاج مقرمش وخس طازج وصوص كريمي في خبز طري.', image: 1 },
  { name: 'وجبة ستربس', category: 'western-meal', price: 40000, description: 'قطع دجاج مقرمشة مع بطاطا ذهبية وصوص من اختيارك.', image: 5 },
  { name: 'وجبة غربي كرسبي', category: 'western-meal', price: 50000, description: 'دجاج مقرمش مع خبز محمّص وبطاطا ومقبلات.', image: 2, sheet: 'extra' },
  { name: 'وجبة شاورما عربي', category: 'shawarma-meal', price: 45000, description: 'شاورما عربي مقطعة مع بطاطا وثومية ومخللات.', image: 1, sheet: 'extra', badge: 'مميزة' },
  { name: 'بطاطا مقلية', category: 'potatoes', price: 12000, description: 'بطاطا ذهبية مقرمشة مع رشة ملح.', image: 6 },
  { name: 'بطاطا بالجبنة', category: 'potatoes', price: 18000, description: 'بطاطا مقلية مع صوص الجبنة والهالبينو.', image: 7 },
  { name: 'مشروب غازي', category: 'drinks', price: 7000, description: 'مشروب غازي مثلج ومنعش.', image: 8 },
  { name: 'صحن مقبلات', category: 'appetizers', price: 15000, description: 'تشكيلة من الثومية والمخللات وسلطة الملفوف والحمص.', image: 3, sheet: 'extra' }
];
const filters = document.querySelector('#filters');
const grid = document.querySelector('#dishes');
const search = document.querySelector('#search');
let selected = 'all';
const filterButtons = categories.map(category => {
  const button = document.createElement('button');
  button.className = 'filter';
  button.type = 'button';
  button.dataset.category = category.id;
  button.innerHTML = `<span class="category-icon" aria-hidden="true">${category.icon}</span>${category.name}`;
  button.addEventListener('click', () => { selected = category.id; render(); });
  filters.append(button);
  return button;
});
function normalize(text) {
  return text.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/[\u064B-\u065F\u0640]/g, '').trim();
}
function render() {
  const term = normalize(search.value);
  const visible = dishes.filter(dish => (selected === 'all' || dish.category === selected) && normalize(`${dish.name} ${dish.description}`).includes(term));
  filterButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === selected)));
  document.querySelector('#category-title').textContent = categories.find(category => category.id === selected).name;
  const count = visible.length;
  document.querySelector('#count').textContent = count === 1 ? 'صنف واحد' : count === 2 ? 'صنفان' : `${count} ${count > 10 ? 'صنفاً' : 'أصناف'}`;
  grid.innerHTML = visible.map(dish => {
    const extra = dish.sheet === 'extra';
    const columns = extra ? 2 : 3;
    const step = 100 / (columns - 1);
    const position = `${(dish.image % columns) * step}% ${Math.floor(dish.image / columns) * step}%`;
    return `<article class="dish"><div class="dish-image-wrap"><div class="dish-image${extra ? ' dish-image-extra' : ''}" role="img" aria-label="${dish.name}" style="background-position:${position}"></div>${dish.badge ? `<span class="badge">${dish.badge}</span>` : ''}</div><div class="dish-body"><div class="dish-title"><h3>${dish.name}</h3><span class="price">${dish.price.toLocaleString('en-US')} <small>${currency}</small></span></div><p>${dish.description}</p></div></article>`;
  }).join('');
  document.querySelector('#empty-state').hidden = visible.length !== 0;
}
search.addEventListener('input', render);
render();
