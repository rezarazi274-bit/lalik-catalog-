const DATA_URL = 'data/products.json';
const TELEGRAM_USERNAME = 'f2g2h'; // نام کاربری تلگرام فروشگاه، بدون @
const STORE_NAME = 'فروشگاه لالیک';
let products = [], cart = JSON.parse(localStorage.getItem('beauty-cart') || '[]'), activeCategory = 'all';
const $ = s => document.querySelector(s);
const money = n => new Intl.NumberFormat('fa-IR').format(n) + ' تومان';
async function loadProducts(){
  try { const r = await fetch(DATA_URL); if(!r.ok) throw new Error('load'); products = await r.json(); render(); }
  catch(e){ $('#product-grid').innerHTML = '<p class="loading">بارگذاری محصولات ناموفق بود. فایل products.json را بررسی کنید.</p>'; }
}
function render(){
  const q = ($('#search').value || '').trim().toLowerCase();
  const list = products.filter(p => (activeCategory==='all'||p.category===activeCategory) && (p.name.toLowerCase().includes(q)||p.brand.toLowerCase().includes(q)));
  $('#product-grid').innerHTML = list.map(p => `<article class="product-card">
    <div class="product-image"><img loading="lazy" src="${safe(p.image)}" alt="${safe(p.name)}" onerror="this.src='assets/images/products/placeholder.svg'"></div>
    <div class="product-info"><div class="product-brand">${safe(p.brand)}</div><div class="product-name">${safe(p.name)}</div>
    <div class="product-row"><span class="price">${money(p.price)}</span><button class="add-btn" data-add="${p.id}" ${p.available?'':'disabled'}>${p.available?'افزودن +':'ناموجود'}</button></div></div></article>`).join('') || '<p class="loading">محصولی پیدا نشد.</p>';
  document.querySelectorAll('[data-add]').forEach(b=>b.addEventListener('click',()=>addToCart(Number(b.dataset.add))));
}
function safe(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function saveCart(){localStorage.setItem('beauty-cart',JSON.stringify(cart));renderCart();}
function addToCart(id){const p=products.find(x=>x.id===id);if(!p||!p.available)return;const item=cart.find(x=>x.id===id);item?item.qty++:cart.push({id,qty:1});saveCart();toast('به سبد خرید اضافه شد');}
function renderCart(){
  $('#cart-count').textContent=new Intl.NumberFormat('fa-IR').format(cart.reduce((s,x)=>s+x.qty,0));
  const rows=cart.map(x=>{const p=products.find(y=>y.id===x.id);return p?{...p,qty:x.qty}:null}).filter(Boolean);
  $('#cart-items').innerHTML=rows.length?rows.map(p=>`<div class="cart-line"><div><b>${safe(p.name)}</b><br>${money(p.price)} × ${p.qty}</div><div><b>${money(p.price*p.qty)}</b><br><button data-remove="${p.id}">حذف</button></div></div>`).join(''):'<p class="empty">سبد خرید هنوز خالی است.</p>';
  $('#cart-total').textContent=money(rows.reduce((s,p)=>s+p.price*p.qty,0));
  document.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{cart=cart.filter(x=>x.id!==Number(b.dataset.remove));saveCart()}));
}
function drawer(open){$('#cart-drawer').classList.toggle('open',open);$('#overlay').classList.toggle('show',open);}
function toast(msg){const t=document.createElement('div');t.className='toast';t.textContent=msg;document.body.append(t);setTimeout(()=>t.remove(),2200);}
function checkout(){
  const rows=cart.map(x=>{const p=products.find(y=>y.id===x.id);return p?{...p,qty:x.qty}:null}).filter(Boolean);
  if(!rows.length){toast('سبد خرید خالی است');return;}
  const total=rows.reduce((s,p)=>s+p.price*p.qty,0);
  const lines=rows.map(p=>`• ${p.name} × ${p.qty} = ${money(p.price*p.qty)}`);
  const message=`سلام، برای ثبت سفارش از فروشگاه لالیک پیام می‌دهم:\n\n${lines.join('\n')}\n\nمبلغ کل: ${money(total)}`;
  const url=`https://t.me/${TELEGRAM_USERNAME}?text=${encodeURIComponent(message)}`;
  window.open(url,'_blank','noopener,noreferrer');
}
$('#search').addEventListener('input',render);
$('#filters').addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(!b)return;activeCategory=b.dataset.category;document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x===b));render();});
$('#cart-open').addEventListener('click',()=>drawer(true));$('#cart-close').addEventListener('click',()=>drawer(false));$('#overlay').addEventListener('click',()=>drawer(false));$('#checkout').addEventListener('click',checkout);
$('#year').textContent=new Date().getFullYear();loadProducts();renderCart();
