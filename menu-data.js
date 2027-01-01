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
const API_ROOT = 'https://alrayes-menu-data.abdullaalbder185.chatgpt.site';
const formatPrice = amount => Number(amount).toLocaleString('en-US');
function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, character => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[character])); }
function dishPhoto(dish) {
  if (typeof dish.photoPath === 'string' && /^\/photos\/[a-f0-9-]{36}\.(jpg|png|webp)$/.test(dish.photoPath)) return `<img class="dish-photo" src="${API_ROOT}${dish.photoPath}" alt="${escapeHtml(dish.name)}" loading="lazy">`;
  const extra = dish.sheet === 'extra';
  const columns = extra ? 2 : 3;
  if (!Number.isInteger(dish.image) || dish.image < 0 || dish.image >= columns*columns) return '<div class="photo-placeholder"><img src="assets/logo.png" alt="مطعم الريس"></div>';
  const step = 100 / (columns - 1);
  const position = `${(dish.image % columns) * step}% ${Math.floor(dish.image / columns) * step}%`;
  return `<div class="dish-image${extra ? ' dish-image-extra' : ''}" role="img" aria-label="${escapeHtml(dish.name)}" style="background-position:${position}"></div>`;
}
async function menuRequest(path, options={}) {
  const response = await fetch(API_ROOT + path, {cache:'no-store',...options});
  const data = await response.json();
  if (!response.ok) { const error = new Error(data.error || 'تعذر تنفيذ الطلب.'); error.status = response.status; throw error; }
  return data;
}
