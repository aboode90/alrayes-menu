const $ = id => document.getElementById(id);
const loginPanel=$('login-panel'), dashboard=$('dashboard'), dialog=$('edit-dialog');
const sessionKey='alrayes-admin-session';
let token=sessionStorage.getItem(sessionKey) || '';
let dishes=[], revision=0, dirty=false, saving=false, editing=null, removedPhoto=false, previewUrl='';
const categoryOptions=categories.filter(category=>category.id!=='all');
const options=categoryOptions.map(category=>`<option value="${category.id}">${category.name}</option>`).join('');
$('admin-category').innerHTML='<option value="all">جميع الأقسام</option>'+options;
$('edit-category').innerHTML=options;
function notice(element,message,isError=false) { element.textContent=message; element.hidden=!message; element.classList.toggle('error',isError); }
function authRequest(path,method='GET',body,contentType='application/json') {
  const headers={Authorization:`Bearer ${token}`};
  if (body!==undefined) headers['Content-Type']=contentType;
  return menuRequest(path,{method,headers,...(body!==undefined?{body}: {})});
}
function showLogin(message='') {
  token=''; sessionStorage.removeItem(sessionKey); loginPanel.hidden=false; dashboard.hidden=true;
  $('password').value=''; notice($('login-error'),message,Boolean(message)); $('password').focus();
}
function updateSaveBar() {
  const valid=dishes.every(dish=>Number.isInteger(dish.price)&&dish.price>=0&&dish.price<=1000000000);
  $('save-menu').disabled=!dirty||saving||!valid;
  $('save-heading').textContent=saving?'جاري حفظ التعديلات…':dirty?'لديك تغييرات غير محفوظة':'جميع التغييرات محفوظة';
  $('save-hint').textContent=!valid?'أدخل سعراً صحيحاً لكل صنف.':dirty?'احفظ التغييرات لتظهر للزبائن.':'اضغط على تعديل لتحديث بيانات الصنف.';
  $('total-count').textContent=dishes.length;
  $('available-count').textContent=dishes.filter(dish=>dish.available).length;
  $('hidden-count').textContent=dishes.filter(dish=>!dish.available).length;
}
function markDirty() { dirty=true; updateSaveBar(); notice($('admin-status'),''); }
function renderAdmin() {
  const filter=$('admin-category').value, query=$('admin-search').value.trim().toLowerCase();
  const visible=dishes.filter(dish=>(filter==='all'||dish.category===filter)&&`${dish.name} ${dish.description}`.toLowerCase().includes(query));
  $('admin-list').innerHTML=visible.length ? visible.map(dish=>{
    const category=categoryOptions.find(option=>option.id===dish.category);
    return `<article class="admin-item" data-id="${escapeHtml(dish.id)}"><div class="dish-image-wrap">${dishPhoto(dish)}</div><div class="item-info"><h3>${escapeHtml(dish.name)}</h3><small>${category?.name||''}${dish.available?'':' · <span class="hidden-indicator">مخفي</span>'}</small></div><label class="price-input"><input type="number" min="0" max="1000000000" step="1" inputmode="numeric" value="${Number.isFinite(dish.price)?dish.price:''}" aria-label="سعر ${escapeHtml(dish.name)}"><span>ل.س</span></label><div class="item-actions"><button class="secondary-button" data-action="edit">تعديل</button><button class="secondary-button" data-action="toggle">${dish.available?'إخفاء':'إظهار'}</button><button class="secondary-button danger-button" data-action="delete">حذف</button></div></article>`;
  }).join(''):'<div class="empty">لا توجد أصناف مطابقة.</div>';
  updateSaveBar();
}
async function openDashboard() {
  const data=await authRequest('/admin');
  dishes=data.dishes; revision=data.revision; dirty=false;
  loginPanel.hidden=true; dashboard.hidden=false; $('admin-category').value='all'; $('admin-search').value='';
  notice($('admin-status'),''); renderAdmin();
}
$('show-password').addEventListener('click',()=>{const password=$('password'); const visible=password.type==='password'; password.type=visible?'text':'password'; $('show-password').textContent=visible?'إخفاء':'إظهار';});
$('login-form').addEventListener('submit',async event=>{
  event.preventDefault(); const button=$('login-button'); button.disabled=true; button.textContent='جاري تسجيل الدخول…'; notice($('login-error'),'');
  try {
    const data=await menuRequest('/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:$('password').value})});
    token=data.token; sessionStorage.setItem(sessionKey,token); await openDashboard(); $('password').value='';
  } catch (error) { showLogin(error.message||'تعذر تسجيل الدخول.'); }
  finally { button.disabled=false; button.textContent='تسجيل الدخول'; }
});
$('logout').addEventListener('click',()=>{if(dirty&&!confirm('هل تريد الخروج دون حفظ التغييرات؟'))return; dirty=false; showLogin();});
$('admin-search').addEventListener('input',renderAdmin); $('admin-category').addEventListener('change',renderAdmin);
$('admin-list').addEventListener('input',event=>{
  if (!event.target.matches('.price-input input')) return;
  const dish=dishes.find(item=>item.id===event.target.closest('[data-id]').dataset.id);
  dish.price=event.target.value===''?NaN:Number(event.target.value); markDirty();
});
$('admin-list').addEventListener('click',event=>{
  const button=event.target.closest('button[data-action]'); if(!button)return;
  const dish=dishes.find(item=>item.id===button.closest('[data-id]').dataset.id);
  if(button.dataset.action==='edit') { openEditor(dish); return; }
  if(button.dataset.action==='toggle') dish.available=!dish.available;
  if(button.dataset.action==='delete') { if(!confirm(`حذف ${dish.name} من المنيو؟`))return; dishes=dishes.filter(item=>item.id!==dish.id); }
  markDirty(); renderAdmin();
});
function resetPreview() { if(previewUrl)URL.revokeObjectURL(previewUrl); previewUrl=''; }
function openEditor(dish) {
  editing=dish?{...dish}:null; removedPhoto=false; resetPreview();
  $('dialog-title').textContent=dish?'تعديل الصنف':'إضافة صنف'; $('edit-name').value=dish?.name||'';
  $('edit-category').value=dish?.category||($('admin-category').value==='all'?'shawarma':$('admin-category').value);
  $('edit-price').value=dish&&Number.isFinite(dish.price)?dish.price:''; $('edit-description').value=dish?.description||'';
  $('edit-badge').value=dish?.badge||''; $('edit-available').checked=dish?.available!==false;
  $('edit-photo').value=''; $('image-preview').innerHTML=dishPhoto(dish||{}); notice($('edit-error'),''); dialog.showModal();
}
function closeEditor() { resetPreview(); dialog.close(); }
$('add-item').addEventListener('click',()=>openEditor(null)); $('close-dialog').addEventListener('click',closeEditor); $('cancel-edit').addEventListener('click',closeEditor);
dialog.addEventListener('close',resetPreview);
$('edit-photo').addEventListener('change',()=>{
  resetPreview(); const file=$('edit-photo').files[0];
  if(!file) { $('image-preview').innerHTML=dishPhoto(removedPhoto?{}:editing||{}); return; }
  if(file.size>4*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type)) { $('edit-photo').value=''; notice($('edit-error'),'اختر صورة JPG أو PNG أو WEBP بحجم لا يتجاوز 4 ميغابايت.',true);return; }
  notice($('edit-error'),''); previewUrl=URL.createObjectURL(file); $('image-preview').innerHTML=`<img class="dish-photo" src="${previewUrl}" alt="معاينة الصورة">`;
});
$('remove-photo').addEventListener('click',()=>{removedPhoto=true; resetPreview(); $('edit-photo').value=''; $('image-preview').innerHTML=dishPhoto({});});
$('edit-form').addEventListener('submit',async event=>{
  event.preventDefault(); const button=$('apply-edit'); button.disabled=true; notice($('edit-error'),'');
  try {
    const item={...(editing||{}),id:editing?.id||crypto.randomUUID(),name:$('edit-name').value.trim(),category:$('edit-category').value,price:Number($('edit-price').value),description:$('edit-description').value.trim(),badge:$('edit-badge').value.trim(),available:$('edit-available').checked};
    if(!item.name)throw new Error('أدخل اسم الصنف.');
    const file=$('edit-photo').files[0];
    if(removedPhoto||file){delete item.image; delete item.sheet; delete item.photoPath;}
    if(file){button.textContent='جاري رفع الصورة…'; const result=await authRequest('/upload','POST',file,file.type); item.photoPath=result.photoPath;}
    if(editing) dishes=dishes.map(dish=>dish.id===item.id?item:dish); else dishes.push(item);
    if($('admin-category').value!=='all'&&$('admin-category').value!==item.category) $('admin-category').value=item.category;
    $('admin-search').value=''; markDirty(); renderAdmin(); closeEditor();
  } catch(error){notice($('edit-error'),error.message||'تعذر تعديل الصنف.',true);}
  finally {button.disabled=false; button.textContent='اعتماد التعديل';}
});
$('save-menu').addEventListener('click',async()=>{
  if(!dirty||saving)return; saving=true; dashboard.inert=true; updateSaveBar();
  try {
    const data=await authRequest('/admin','PUT',JSON.stringify({revision,dishes}));
    dishes=data.dishes; revision=data.revision; dirty=false; renderAdmin(); notice($('admin-status'),'تم حفظ ونشر المنيو بنجاح.');
  } catch(error){ notice($('admin-status'),error.message||'تعذر الحفظ. حاول مرة أخرى.',true); }
  finally {saving=false; dashboard.inert=false; updateSaveBar();}
});
window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue='';}});
if(token)openDashboard().catch(error=>showLogin(error.status===401?'انتهت الجلسة. سجّل الدخول من جديد.':error.message));

