const recovering=location.hash.includes('type=recovery');
const sb=supabase.createClient('https://gejyonwfiwqqnoyulunr.supabase.co','sb_publishable_AA5gQxYViarMQsdepOoZKg_dGv8iL5A');
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const money=n=>Math.round(n||0).toLocaleString('en')+' RWF', sum=(a,f)=>a.reduce((t,x)=>t+Number(f(x)),0);
const day=d=>new Date(d||Date.now()).toLocaleDateString('en-CA',{timeZone:'Africa/Kigali'});
let me, page='Home', D={}, q='', date=day(), from='', to='';
const admin=()=>me.role==='admin';
const must=r=>{if(r.error)throw r.error;return r.data};
async function all(t){let out=[];for(;;){const k=t==='product_costs'?'product_id':t==='sale_costs'?'sale_id':t==='profiles'?'user_id':'id';const r=must(await sb.from(t).select('*').order(k).range(out.length,out.length+999));if(!r.length)return out;out.push(...r)}}
async function load(){
  const names=['products','product_costs','sales','debtors','expenses','payments','profiles','sale_costs','bills'];
  const rows=await Promise.all(names.map(all));names.forEach((n,i)=>D[n]=rows[i]);
  D.sales.sort((a,b)=>b.created_at.localeCompare(a.created_at));D.products.sort((a,b)=>a.name.localeCompare(b.name));
  draw();
}
const cost=p=>Number(D.product_costs.find(c=>c.product_id===p.id)?.cost_price||0);
const seller=id=>esc(D.profiles.find(p=>p.user_id===id)?.email||'—');
const done=()=>D.sales.filter(s=>s.status==='completed');
const under=s=>Math.max(0,(s.list_price-s.unit_price)*s.quantity);
const stats=a=>`<div class="stats">${a.map(([l,v])=>`<div>${l}<strong>${v}</strong></div>`).join('')}</div>`;
const table=(h,r)=>`<table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${r.map(c=>`<tr data-s="${esc(c.join(' ').replace(/<[^>]*>/g,'').toLowerCase())}">${c.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${h.length}">Nothing here yet.</td></tr>`}</table>`;
const card=(t,b)=>`<div class="card"><h3>${t}</h3>${b}</div>`;
const btn=(a,l,id='')=>`<button data-a="${a}" data-id="${id}">${l}</button>`;
const bars=m=>{const e=Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,6),top=e[0]?.[1]||1;return e.map(([k,v])=>`<div class="bar">${k}: <b>${money(v)}</b><i style="width:${v/top*100}%"></i></div>`).join('')||'No sales yet.'};
const group=(a,k,v)=>a.reduce((m,x)=>(m[k(x)]=(m[k(x)]||0)+Number(v(x)),m),{});
const saleRows=list=>table(['Date','Item','Qty','Total','Paid','Customer','Sold by','Status',''],list.map(s=>[day(s.created_at),esc(s.product_name),+s.quantity,money(s.total),money(s.paid),esc(s.customer||'Walk-in'),seller(s.trader_id),s.status,btn('receipt','Receipt',s.id)+(admin()&&s.status==='completed'?' '+btn('cancel','Cancel',s.id):'')]));
let mode='s', pick=null, week={days:[],s:[],e:[]};
function liveChart(){return `<div class="card"><h3>Last 7 days</h3><div class="seg">${btn('mode','Sales','s')}${btn('mode','Expenses','e')}</div><div id="cap" aria-live="polite"></div><div class="live">${week.days.map((d,i)=>`<button class="k" data-a="pick" data-id="${i}"><i></i><span>${d.slice(5)}</span></button>`).join('')}</div></div>`}
function paint(){
  const v=week[mode],max=Math.max(1,...v),name=mode==='s'?'Sales':'Expenses';
  const box=$('.live');if(!box)return;box.className='live '+mode+(pick===null?'':' picked');
  box.querySelectorAll('.k').forEach((k,i)=>{k.classList.toggle('sel',pick===i);k.setAttribute('aria-pressed',pick===i);k.setAttribute('aria-label',`${week.days[i]}: ${money(v[i])}`);k.firstChild.style.height=v[i]/max*85+'%'});
  document.querySelectorAll('.seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===mode));
  $('#cap').innerHTML=`${name} ${pick===null?'in 7 days':'on '+week.days[pick]}<strong>${money(pick===null?sum(v,x=>x):v[pick])}</strong>`;
}
function countUp(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  document.querySelectorAll('.stats strong').forEach(el=>{const full=el.textContent,n=Number(full.replace(/[^\d-]/g,'')),t0=performance.now();
    const step=t=>{const k=Math.max(0,Math.min(1,(t-t0)/900));el.textContent=k<1?money(n*(1-(1-k)**3)):full;if(k<1&&el.isConnected)requestAnimationFrame(step)};requestAnimationFrame(step)});
}
const hero=()=>`<div class="hero"><div class="stage" role="img" aria-label="Rotating hexagonal prism logo"><div class="prism">${[0,1,2,3,4,5].map(i=>`<div class="side" style="transform:rotateY(${i*60}deg) translateZ(55.4px)">${i%2?'↗':'S'}</div>`).join('')}<div class="cap" style="transform:translateY(-52px) rotateX(90deg)"></div><div class="cap" style="transform:translateY(52px) rotateX(90deg)"></div></div></div><strong>SABAOTH</strong><span>BUSINESS MANAGEMENT</span></div>`;
const pages={
Home(){
  const s=done(),today=s.filter(x=>day(x.created_at)===day()),low=D.products.filter(p=>p.quantity<=5);
  const days=[6,5,4,3,2,1,0].map(n=>day(Date.now()-n*864e5)),by=group(s,x=>day(x.created_at),x=>x.total),max=Math.max(1,...days.map(d=>by[d]||0));
  const profit=sum(s,x=>x.total)-sum(D.sale_costs.filter(c=>s.some(x=>x.id===c.sale_id)),c=>c.cost)-sum(D.expenses.filter(e=>e.in_profit!==false),e=>e.amount);
  const spent=group(D.expenses,e=>e.spent_on,e=>e.amount);week={days,s:days.map(d=>by[d]||0),e:days.map(d=>spent[d]||0)};
  const cheap=s.filter(x=>under(x)>0).length;
  return hero()+'<canvas id="sky" aria-hidden="true"></canvas>'+(admin()&&cheap?`<button class="alert" data-p="Price watch">⚠ ${cheap} sale${cheap>1?'s':''} below price. Tap to see.</button>`:'')+stats([['Sales today',money(sum(today,x=>x.total))],['All sales',money(sum(s,x=>x.total))],['Debts owed to us',money(sum(D.debtors,x=>x.amount))],['Expenses',money(sum(D.expenses,x=>x.amount))],['Money we owe',money(sum(D.bills.filter(b=>!b.paid_at),b=>b.amount))],['Stock value at cost',money(sum(D.products,p=>p.quantity*cost(p)))],...(admin()?[['Net profit',money(profit)],['Given below price',money(sum(s,under))]]:[])])
  +(admin()?liveChart():card('Last 7 days',`<div class="cols">${days.map(d=>`<div title="${money(by[d])}">${by[d]?Math.round(by[d]/1000)+'k':''}<i style="height:${(by[d]||0)/max*75}%"></i>${d.slice(5)}</div>`).join('')}</div>`))
  +card('Best-selling items',bars(group(s,x=>esc(x.product_name),x=>x.total)))
  +(admin()?card('Sales by person',bars(group(s,x=>seller(x.trader_id),x=>x.total))):'')
  +card(`Low stock (${low.length})`,table(['Item','Left'],low.slice(0,15).map(p=>[esc(p.name),+p.quantity])));
},
Inventory(){return `<div class="tools">${btn('product','Add product')}${admin()?'<label>Import old backup <input type="file" id="imp" accept=".json"></label>':''}</div>`+card('Products',table(['Item','Code','Category','Stock','Cost','Price',''],D.products.map(p=>[esc(p.name),esc(p.sku),esc(p.category),`<span class="${p.quantity<=5?'low':''}">${+p.quantity}</span>`,money(cost(p)),money(p.selling_price),btn('product','Edit',p.id)+(admin()?' '+btn('delp','Delete',p.id):'')])))},
Sales(){return `<div class="tools">${btn('sale','Record sale')}<label>From <input type="date" id="from" value="${from}"></label><label>To <input type="date" id="to" value="${to}"></label></div><p id="found" aria-live="polite"></p>`+card('Sales and receipts',saleRows(D.sales.filter(x=>(!from||day(x.created_at)>=from)&&(!to||day(x.created_at)<=to))))},
Debtors(){return `<div class="tools">${btn('debtor','Add debtor')}</div>`+card('Debtors',table(['Name','Phone','Owes','Since',''],D.debtors.filter(d=>d.amount>0).map(d=>[esc(d.name),esc(d.phone),money(d.amount),d.debt_date,btn('pay','Record payment',d.id)+(admin()&&!d.sale_id?' '+btn('deld','Remove',d.id):'')])))+card('Payments received',table(['Date','Amount','Received by'],D.payments.map(p=>[day(p.created_at),money(p.amount),seller(p.trader_id)])))},
Expenses(){return `<div class="tools">${btn('expense','Add expense')}</div>`+card('Expenses',table(['Date','Description','Category','Amount',''],D.expenses.map(e=>[e.spent_on,esc(e.description),esc(e.category),money(e.amount),admin()?btn('dele','Delete',e.id):''])))},
'Bills to pay'(){const open=D.bills.filter(b=>!b.paid_at),list=[...D.bills].sort((a,b)=>!!a.paid_at-!!b.paid_at||a.due_date.localeCompare(b.due_date));return `<div class="tools">${btn('bill','Add bill')}</div>`+stats([['Money we owe',money(sum(open,b=>b.amount))],['Overdue',open.filter(b=>b.due_date<day()).length]])+card('Bills',table(['Who we owe','What for','Amount','Pay by','Status',''],list.map(b=>[esc(b.creditor),esc(b.description),money(b.amount),b.due_date,b.paid_at?'Paid '+b.paid_at:b.due_date<day()?'<span class="low">Overdue</span>':'Not paid',(b.paid_at?'':btn('paybill','Mark paid',b.id))+(admin()?' '+btn('delbill','Delete',b.id):'')])))},
Reports(){const s=done().filter(x=>day(x.created_at)===date),p=D.payments.filter(x=>day(x.created_at)===date),ids=new Set(s.map(x=>x.id)),later=sum(D.payments.filter(x=>ids.has(x.sale_id)),x=>x.amount),first=sum(s,x=>x.paid)-later,ex=D.expenses.filter(x=>x.spent_on===date);
  return `<div class="tools"><input type="date" id="date" value="${date}">${btn('print','Print')}</div>`+stats([['Sales',s.length],['Revenue',money(sum(s,x=>x.total))],['Paid at sale',money(first)],['Debt payments',money(sum(p,x=>x.amount))],['Money received',money(first+sum(p,x=>x.amount))],['Expenses',money(sum(ex,x=>x.amount))]])+card('Sales that day',saleRows(s))},
'Price watch'(){const s=done().filter(x=>under(x)>0);return stats([['Sales below set price',s.length],['Money given away',money(sum(s,under))]])+card('By person',bars(group(s,x=>seller(x.trader_id),under)))+card('Every sale below price',table(['Date','Sold by','Item','Qty','Set price','Sold at','Difference'],s.map(x=>[day(x.created_at),seller(x.trader_id),esc(x.product_name),+x.quantity,money(x.list_price),money(x.unit_price),`<span class="low">${money(under(x))}</span>`])))},
Team(){return card('Accounts',table(['Email','Role','Access',''],D.profiles.map(p=>[esc(p.email),p.role,p.active?'Approved':'Waiting or blocked',p.role==='trader'?btn('team',p.active?'Block':'Approve',p.user_id):''])))+card('Backup',btn('export','Download backup'))},
Settings(){const chips=(a,list,now)=>list.map(([v,l])=>`<button data-a="${a}" data-id="${v}" class="${v===now?'':'ghost'}" aria-pressed="${v===now}">${l}</button>`).join(' ');
  return card('Colour',chips('accent',[['cyan','Cyan'],['violet','Violet'],['emerald','Emerald'],['gray','Gray']],pref('accent','cyan')))+card('Animated background',chips('scene',[['stars','Stars'],['grid','Grid'],['lights','Lights'],['off','Off']],pref('scene','stars')))+card('Account security',btn('password','Change password'))},
Credits(){return card('About me','My name is MUGISHA Maxime. I am a front-end developer.')+card('About the project','This was built to help users track their business progress and daily events.')}
};
function draw(){
  const names=Object.keys(pages).filter(n=>admin()||!['Price watch','Team'].includes(n));
  $('nav').innerHTML=names.map(n=>`<button class="${n===page?'on':''}" data-p="${n}">${n}</button>`).join('');
  $('h2').textContent=page;$('#who').textContent=`${me.email} (${admin()?'administrator':'trader'})`;
  $('#view').innerHTML=(['Inventory','Sales','Debtors','Expenses','Bills to pay'].includes(page)?`<div class="tools"><input id="q" type="search" placeholder="Search" value="${esc(q)}"></div>`:'')+pages[page]();filter();
  if(page==='Home'&&admin()){countUp();requestAnimationFrame(()=>requestAnimationFrame(paint))}
}
const filter=()=>{const rows=[...document.querySelectorAll('tr[data-s]')];rows.forEach(r=>r.hidden=!r.dataset.s.includes(q.toLowerCase()));
  if($('#found')){const v=rows.filter(r=>!r.hidden&&r.cells[7].textContent==='completed');$('#found').textContent=`${v.length} sales, ${money(sum(v,r=>r.cells[3].textContent.replace(/[^\d]/g,'')))}`}};
function form(title,fields,save){
  const f=$('#dlg');f.innerHTML=`<h3>${title}</h3>`+fields.map(([n,l,type='text',v='',opt])=>`<label>${l}<br>`+(opt?`<select name="${n}">${opt.map(p=>`<option value="${p.id}">${esc(p.name)} (${+p.quantity} left, ${money(p.selling_price)})</option>`).join('')}</select>`:`<input name="${n}" type="${type}" value="${esc(v)}" ${type==='number'?'min="0" step="any"':''} ${['phone','sku','category','customer'].includes(n)?'':'required'}>`)+'</label>').join('')+'<button>Save</button><button type="button" class="ghost" data-a="close">Close</button>';
  if(!admin())f.querySelectorAll('[name=date],[name=debt_date],[name=spent_on]').forEach(i=>i.readOnly=true);
  f.onsubmit=async e=>{e.preventDefault();const b=e.submitter;b.disabled=true;try{await save(Object.fromEntries(new FormData(f)));$('dialog').close();await load()}catch(x){alert(x.message)}b.disabled=false};
  $('dialog').showModal();
}
const act={
close:()=>$('dialog').close(), password:()=>newPassword(),
accent(v){setPref('accent',v);draw()}, scene(v){setPref('scene',v);draw()}, print:()=>print(),
mode(id){mode=id;pick=null;paint()}, pick(id){pick=pick===+id?null:+id;paint()},
product(id){const p=D.products.find(x=>x.id===id)||{};form(id?'Edit product':'Add product',[['name','Name','text',p.name],['sku','Code','text',p.sku],['category','Category','text',p.category],['quantity','Stock','number',p.quantity??0],['selling_price','Selling price','number',p.selling_price??0],['cost','Cost price','number',id?cost(p):0]],async({cost:c,...v})=>{const row=must(await sb.from('products').upsert(id?{id,...v}:v).select().single());must(await sb.from('product_costs').upsert({product_id:row.id,cost_price:c}))})},
sale(){const list=D.products.filter(p=>p.quantity>0);if(!list.length)return alert('No stock yet. The administrator must add products.');const rid=crypto.randomUUID();
  form('Record sale',[['item','Find item','search'],['product','Item','','',list],['qty','Quantity','number',1],['price','Price for one','number',list[0].selling_price],['paid','Amount paid now','number'],['customer','Customer name (type to search)'],['date','Date','date',day()]],async v=>must(await sb.rpc('record_sale_on',{p_date:v.date,p_request_id:rid,p_product_id:v.product,p_quantity:v.qty,p_unit_price:v.price,p_paid:v.paid,p_customer:v.customer})));
  const c=$('[name=customer]');c.required=true;c.setAttribute('list','customers');c.autocomplete='off';$('[name=date]').max=day();
  c.insertAdjacentHTML('afterend',`<datalist id="customers">${[...new Set([...D.sales.map(x=>x.customer),...D.debtors.map(x=>x.name)].filter(Boolean))].map(n=>`<option value="${esc(n)}">`).join('')}</datalist>`);
  const s=$('[name=product]'),find=$('[name=item]');find.required=false;const price=()=>$('[name=price]').value=list.find(p=>p.id===s.value)?.selling_price??'';s.onchange=price;s.required=true;
  find.oninput=()=>{[...s.options].forEach(o=>o.hidden=o.disabled=!o.text.toLowerCase().includes(find.value.toLowerCase()));s.value=[...s.options].find(o=>!o.disabled)?.value??'';price()}},
debtor(){form('Add debtor',[['name','Name'],['phone','Phone'],['amount','Amount owed','number'],['debt_date','Date','date',day()]],async v=>must(await sb.from('debtors').insert(v)))},
pay(id){form('Record payment',[['a','Amount','number']],async v=>must(await sb.rpc('record_payment',{p_debtor_id:id,p_amount:v.a})))},
bill(){form('Add bill',[['creditor','Who we owe'],['description','What for'],['amount','Amount (RWF)','number'],['due_date','Payment date','date',day()]],async v=>must(await sb.from('bills').insert({...v,for_stock:!!v.for_stock})));
  $('#dlg button').insertAdjacentHTML('beforebegin','<label><input type="checkbox" name="for_stock" style="width:auto"> This bill is for stock</label>')},
async paybill(id){if(confirm('Mark this bill as paid? It will be added to Expenses.'))must(await sb.rpc('pay_bill',{p_bill_id:id})),await load()},
async delbill(id){if(confirm('Delete this bill?'))must(await sb.from('bills').delete().eq('id',id)),await load()},
expense(){form('Add expense',[['description','Description'],['category','Category'],['amount','Amount','number'],['spent_on','Date','date',day()]],async v=>must(await sb.from('expenses').insert(v)))},
async delp(id){if(confirm('Delete this product?'))must(await sb.from('products').delete().eq('id',id)),await load()},
async deld(id){if(confirm('Remove this debtor?'))must(await sb.from('debtors').delete().eq('id',id)),await load()},
async dele(id){if(confirm('Delete this expense?'))must(await sb.from('expenses').delete().eq('id',id)),await load()},
async cancel(id){if(confirm('Cancel this sale? Stock returns and any debt for it is cleared. Give back money paid yourself.'))must(await sb.rpc('cancel_sale',{p_sale_id:id})),await load()},
async team(id){must(await sb.rpc('set_trader_active',{p_user_id:id,p_active:!D.profiles.find(p=>p.user_id===id).active}));await load()},
receipt(id){const s=D.sales.find(x=>x.id===id),w=open('','_blank');if(!w)return alert('Allow pop-ups to print receipts.');w.document.write(`<title>Receipt</title><body style="font-family:sans-serif;max-width:320px"><h2>SABAOTH BUSINESS MANAGEMENT</h2><p>Receipt ${s.id.slice(0,8)}<br>${day(s.created_at)}<br>${esc(s.customer||'Walk-in customer')}${s.status==='cancelled'?'<br><b>CANCELLED</b>':''}</p><p>${esc(s.product_name)} × ${+s.quantity} at ${money(s.unit_price)}</p><h3>Total ${money(s.total)}</h3><p>Paid ${money(s.paid)}<br>Balance ${money(s.total-s.paid)}</p>`);w.document.close();w.print()},
export(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(D)],{type:'application/json'}));a.download=`sabaoth-team-${day()}.json`;a.click()}
};
const memory={};
const pref=(k,d)=>{try{return localStorage.getItem('team-'+k)||memory[k]||d}catch{return memory[k]||d}};
function setPref(k,v){memory[k]=v;try{localStorage.setItem('team-'+k,v)}catch{}look()}
function look(){document.documentElement.dataset.accent=pref('accent','cyan');document.documentElement.dataset.scene=pref('scene','stars')}
function newPassword(){form('Choose a new password',[['password','New password','password'],['again','Type it again','password']],async v=>{if(v.password.length<8)throw Error('Use at least 8 characters.');if(v.password!==v.again)throw Error('The passwords do not match.');must(await sb.auth.updateUser({password:v.password}));alert('Password changed.')})}
$('#forgot').onclick=()=>run(async()=>{const email=$('#login [name=email]').value.trim();if(!email)return $('#msg').textContent='Type your email first.';must(await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin}));$('#msg').textContent='Check your email for the reset link.'});
look();
async function importOld(file){
  const j=JSON.parse(await file.text()),d=j.data||j;if(!Array.isArray(d.items))throw Error('This is not a SABAOTH backup.');
  if(!confirm('Import products, costs, expenses and debtors from this backup?'))return;
  const key=x=>x.name+'|'+(x.category||''),have=new Set(D.products.map(key)),items=[...new Map(d.items.filter(x=>x.name&&!have.has(key(x))).map(x=>[key(x),x])).values()];
  if(items.length){const rows=must(await sb.from('products').insert(items.map(x=>({name:x.name,category:x.category||'',sku:x.code||null,quantity:+x.qty||0,selling_price:+x.price||0}))).select());
    const c=new Map(items.map(x=>[key(x),+x.cost||0]));must(await sb.from('product_costs').insert(rows.map(r=>({product_id:r.id,cost_price:c.get(key(r))}))))}
  const ex=(d.expenses||[]).filter(x=>+x.amount>0),de=(d.debtors||[]).filter(x=>+x.amount>0);
  if(ex.length&&!D.expenses.length)must(await sb.from('expenses').insert(ex.map(x=>({description:x.description||'Expense',category:x.category,amount:+x.amount,spent_on:x.date||day()}))));
  if(de.length&&!D.debtors.length)must(await sb.from('debtors').insert(de.map(x=>({name:x.name||'Customer',phone:x.phone,amount:+x.amount,debt_date:x.date||day()}))));
  await load();alert(`Imported ${items.length} new products.`);
}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a],[data-p]');if(!b)return;if(b.dataset.p){page=b.dataset.p;q='';return draw()}try{await act[b.dataset.a](b.dataset.id)}catch(x){alert(x.message)}});
document.addEventListener('input',e=>{if(e.target.id==='q'){q=e.target.value;filter()}});
document.addEventListener('change',async e=>{if(['from','to'].includes(e.target.id)){e.target.id==='from'?from=e.target.value:to=e.target.value;draw()}if(e.target.id==='date'){date=e.target.value;draw()}if(e.target.id==='imp')try{await importOld(e.target.files[0])}catch(x){alert(x.message)}});
async function start(){
  const {data:{session}}=await sb.auth.getSession();if(!session)return;
  me=must(await sb.from('profiles').select('*').eq('user_id',session.user.id).single());
  if(!me.active){$('#msg').textContent='Your account is waiting for the administrator to approve it.';return sb.auth.signOut()}
  $('#auth').hidden=true;$('#app').hidden=false;await load();
}
const run=async f=>{try{await f()}catch(x){$('#msg').textContent=x.message}};
const creds=()=>Object.fromEntries(new FormData($('#login')));
$('#login').onsubmit=e=>{e.preventDefault();run(async()=>{must(await sb.auth.signInWithPassword(creds()));await start()})};
$('#signup').onclick=()=>$('#login').reportValidity()&&run(async()=>{const d=must(await sb.auth.signUp(creds()));if(d.session)await start();else $('#msg').textContent='Check your email, tap the link, then come back and sign in.'});
$('#out').onclick=async()=>{await sb.auth.signOut();location.reload()};
document.addEventListener('pointermove',e=>{const c=e.target.closest?.('.card,.stats div');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.left+'px');c.style.setProperty('--y',e.clientY-r.top+'px')});
const stars=Array.from({length:40},()=>({x:Math.random(),y:Math.random(),u:(Math.random()-.5)/1500,v:(Math.random()-.5)/1500}));
(function sky(){const c=$('#sky'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(c&&c.clientWidth){const w=c.width=c.clientWidth,h=c.height=c.clientHeight,g=c.getContext('2d');
    stars.forEach((p,i)=>{if(!still){p.x+=p.u;p.y+=p.v;if(p.x<0||p.x>1)p.u*=-1;if(p.y<0||p.y>1)p.v*=-1}
      for(const o of stars.slice(i+1)){const d=Math.hypot((p.x-o.x)*w,(p.y-o.y)*h);if(d<80){g.strokeStyle=`rgba(0,214,223,${1-d/80})`;g.beginPath();g.moveTo(p.x*w,p.y*h);g.lineTo(o.x*w,o.y*h);g.stroke()}}
      g.fillStyle='#fff';g.fillRect(p.x*w-1,p.y*h-1,2.5,2.5)})}
  requestAnimationFrame(sky)})();
run(async()=>{await start();if(recovering&&me)newPassword()});
