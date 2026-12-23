const names=['Kasa','Stok takibi','Hareketler','Gelir ve gider','Alışveriş listesi','Müşteriler','Tedarikçiler','Fişler','Ayarlar']
const paths=['M2 3h3l3 13h11l3-9H6M9 20h1m8 0h1','M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10','M3 7h17l-4-4M21 17H4l4 4','M3 21V3m0 18h19M8 16v-5m5 5V6m5 10v-8','M9 5h12M9 12h12M9 19h12M2 5l2 2 3-4M2 12l2 2 3-4M2 19l2 2 3-4','M12 3a4 4 0 1 0 .01 0M4 21a8 7 0 1 1 16 0Z','M2 17V5h13v12H2m13-9h4l3 5v4h-7M6 17a2 2 0 1 0 .01 0M18 17a2 2 0 1 0 .01 0','M5 2h14v20l-4-3-3 3-3-3-4 3zM9 7h6m-6 5h6','M3 6h18M3 18h18M7 3v6m10 6v6M3 12h18m-9-3v6','M11 3H4v18h7m-2-9h13m-5-5 5 5-5 5']
const icon=i=>`<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${paths[i]}"/></svg>`
const btn=(t,a,c='')=>`<button type=button class="${c}" onclick="${a}">${t}</button>`,line=(a,b)=>`<div class="row between sep"><div>${a}</div><div>${b}</div></div>`,box=(t,s)=>`<div class=box><h2>${t}</h2>${s||'Henüz kayıt yok.'}</div>`,field=(k,t,v='',type='text',req=false)=>`<label>${t}<input type=${type} name="${k}" value="${esc(v)}" maxlength=70 ${req?'required':''}></label>`
const cash=x=>Math.round((x+1e-8)*100)/100,sum=(a,f)=>cash(a.reduce((t,x)=>t+f(x),0)),product=id=>db.p.find(p=>p.id==id),today=()=>new Date().toLocaleDateString('sv-SE'),stamp=t=>new Date(t).toLocaleString('tr-TR',{dateStyle:'short',timeStyle:'short'})
let view=9,cart={},filter='',period=0,upload='',role=db.pin?'':'Yönetici',stale=false
addEventListener('storage',e=>{if(e.key==='tezgah1'){stale=true;alert('Başka bir sekmede işlem yapıldı. Sayfa yenilenecek.');location.reload()}})
const photo=p=>{
let i='domates elma salatalık muz havuç çilek brokoli maydanoz patates üzüm karpuz limon portakal patlıcan soğan biber'.split(' ').findIndex(n=>lower(p.n).includes(n))
let j=freshNames.findIndex(n=>lower(p.n).split(' ').includes(n));if(j>=0)i=j
return `<span class=pic style="background-image:url(${p.photo|| (i<0?'leaf.svg':j>=0?'fresh.jpg':'food.jpg')});${!p.photo&&i>=0?'background-size:400% 400%;background-position:'+i%4*100/3+'% '+Math.floor(i/4)*100/3+'%':''}"></span>`}
function photoField(){upload='';return '<label>Yeni görsel<input type=file accept="image/*" onchange="resizePhoto(this)"></label>'}
async function resizePhoto(el){upload='';if(!el.files[0])return;let b=entry.querySelector('.primary');b.disabled=true;try{let img=await createImageBitmap(el.files[0]),c=document.createElement('canvas');c.width=c.height=220;let ctx=c.getContext('2d'),s=Math.min(220/img.width,220/img.height);ctx.fillStyle='white';ctx.fillRect(0,0,220,220);ctx.drawImage(img,(220-img.width*s)/2,(220-img.height*s)/2,img.width*s,img.height*s);upload=c.toDataURL('image/jpeg',.82)}catch{alert('Görsel okunamadı.')}finally{b.disabled=false}}
function go(i){view=i;filter='';draw();scrollTo(0,0);menu.querySelector('.active')?.scrollIntoView({block:'nearest',inline:'nearest'})}
function draw(){document.documentElement.dataset.color=db.color||'green';
document.body.classList.toggle('dark',!!db.dark)
brand.innerHTML=(db.logo?'<img src="'+db.logo+'">':document.querySelector('strong svg').outerHTML)+esc(db.shop||'Tezgâh')
let admin=role==='Yönetici'
menu.innerHTML=[9,0,1,2,10,11,3,4,5,6,12,7,13,14,8].map(i=>role&&(admin||[0,7,11,13,14].includes(i))?btn(icon(i>=9?i+1:i)+names[i],'go('+i+')',view===i?'active':''):'').join('')
profile.innerHTML=role?btn(icon(9)+role,'logout()'):''
inventory.hidden=!role||![1,2].includes(view);app.hidden=!inventory.hidden
if(!role){app.innerHTML='<div style="max-width:380px;margin:12vh auto">'+box('Tezgâh • Giriş',btn('Yönetici','login(true)','primary wide')+'<br>'+btn('Kasiyer','login(false)','wide'))+'</div>';return}
if(app.hidden){page(view===2);return}
app.innerHTML=`<div class=line><div><h1>${names[view]}</h1><small>${new Date().toLocaleDateString('tr-TR',{dateStyle:'full'})}</small></div><div class=row>${view===0?(admin?btn('＋ Ürün ekle','edit()'):'')+btn(icon(0)+' Sepet ('+Object.keys(cart).length+')','basket.scrollIntoView()','primary'):''}${btn(db.dark?'☀ Açık tema':'☾ Koyu tema','db.dark=!db.dark;save()')}</div></div><div id=bodyArea></div>`
;[pos,null,null,report,shopping,accountsView,accountsView,receiptList,settings,home,prices,orders,team,closing,notices][view]();enhance()
}
function pos(){
bodyArea.innerHTML=`<div class=layout><div><input id=lookup placeholder="Ürün ara veya barkod okut" oninput="catalog()" onkeydown="if(event.key==='Enter') scan()"><div class="row chips" id=chips></div><div id=products class=products></div></div><div class=box id=basket></div></div><div id=jumpBar></div>`
catalog();basketView()}
function catalog(){
chips.innerHTML=['','Sebze','Meyve','Yeşillik','Diğer'].map(c=>btn(c||'Tümü',"filter='"+c+"';catalog()",c===filter?'primary':'')).join('')
let q=lower(lookup.value.trim())
products.innerHTML=db.p.filter(p=>(!filter||p.c===filter)&&(!q||lower(p.n).includes(q)||p.code===q)).map(p=>`<button class=product onclick="${p.pending&&!p.q?'activateProduct':'askQty'}(${p.id})" ${p.q||p.pending&&role==='Yönetici'?'':'disabled'}>${photo(p)}${esc(p.n)}<small>${p.q?fmt(p.q)+' '+p.u+' stokta':p.pending?(role==='Yönetici'?'Stok gir · Örnek fiyat':'Stok yok'):'Tükendi'}</small><span class=plus>+</span><em>${money(p.s*(1-(p.rate||0)/100))}</em> / ${p.u}${p.rate?'<span class=offer>%'+p.rate+' indirim</span>':''}${p.special?'<span class=offer>3 kg+ '+money(p.special*(1-(p.rate||0)/100))+' / kg</span>':''}</button>`).join('')||'<small>Ürün bulunamadı.</small>'}
function scan(){let p=db.p.find(p=>p.code&&p.code===lookup.value.trim());if(!p)return alert('Barkod bulunamadı.');beep();lookup.value='';catalog();if(p.u==='kg')askQty(p.id);else add(p.id,1)}
function askQty(id,change=false){let p=product(id);show(p.n+' · '+money(p.s*(1-(p.rate||0)/100))+' / '+p.u,(p.special?'<p>3 kg ve üzeri '+money(p.special*(1-(p.rate||0)/100))+' / kg</p>':'')+input('q','Miktar ('+p.u+')',change?cart[id]:1,p.u==='kg'?'.001':1),f=>add(id,+f.q,change));entry.elements.q.focus();entry.elements.q.select()}
function add(id,m,change=false){let p=product(id),q=+(m+(change?0:cart[id]||0)).toFixed(3);if(!m||q>p.q)return alert('Mevcut stok '+fmt(p.q)+' '+p.u);cart[id]=q;modal.close();basketView();lookup.focus({preventScroll:true})}
const rawItems=()=>Object.keys(cart).map(id=>{let {n,u,a,s}=product(id);return {id:+id,n,u,a,s,m:cart[id],amount:cash(s*cart[id])}})
const total=()=>cash(sum(items(),x=>x.amount)+fee())
function basketView(){
let a=items(),t=total()
basket.innerHTML='<div class="row between"><h2>Sepet ('+a.length+')</h2>'+(a.length?btn('Temizle','resetCart();basketView()','tiny'):'')+'</div>'+(a.length?a.map(p=>line('<b>'+esc(p.n)+'</b><br><small>'+money(p.amount/p.m)+' / '+p.u+'</small>',money(p.amount)+'<div class=row>'+btn(fmt(p.m)+' '+p.u,'askQty('+p.id+',true)','tiny')+btn('×','delete cart['+p.id+'];if(!Object.keys(cart).length)resetCart();basketView()','tiny')+'</div>')).join('')+line('<b>Toplam</b>','<h2>'+money(t)+'</h2>')+'<label>Ödeme türü<select id=payType onchange="payment()"><option>Nakit</option><option>Kart</option><option>Nakit + Kart</option><option>Veresiye</option></select></label><div id=payArea></div>'+btn('Satışı tamamla','checkout()','primary wide'):'<div class=empty>'+icon(0)+'<br>Sepet boş<br><small>Eklemek için bir ürün seçin.</small></div>')
jumpBar.innerHTML=a.length?'<button id=jump class=primary onclick="basket.scrollIntoView()">Sepet · '+money(t)+'</button>':''
if(a.length)payment();basketTools(a)
document.querySelector('#app .line .primary').innerHTML=icon(0)+' Sepet ('+a.length+')'}
function payment(){if(payType.value==='Nakit + Kart'){payArea.innerHTML='<label>Nakit kısmı (₺)<input type=number min=0 step=.01 id=part oninput=splitChange()></label><div id=cardRest></div>';splitChange();return}payArea.innerHTML=payType.value==='Nakit'?'<label>Alınan tutar (₺)<input id=paid type=number min=0 step=.01 value="'+total()+'" oninput="changeText.textContent=money(cash(+paid.value-total()))"></label>'+line('Para üstü','<b id=changeText>₺0,00</b>'):payType.value==='Kart'?'<p>Kart ödemesini POS cihazında aldıktan sonra kaydedin.</p>':'<select id=buyer><option value="">Müşteri seçin</option>'+db.accounts.filter(x=>!x.vendor).map(x=>'<option value="'+x.id+'">'+esc(x.n)+'</option>').join('')+'</select>'+btn('＋ Müşteri','newAccount(false)');if(payType.value==='Veresiye'){if(customerId)buyer.value=customerId;buyer.onchange=()=>{customerId=+buyer.value;manual=0;basketView();payType.value='Veresiye';payment()}}}
function checkout(){
let a=items(),type=payType.value,t=total(),customer=type==='Veresiye'?+buyer.value:0
if(type==='Veresiye'&&!customer)return alert('Müşteri seçin.')
if(type==='Nakit'&&(!paid.value||!paid.validity.valid||+paid.value<t))return alert('Alınan tutar yetersiz veya geçersiz.')
if(!a.length||a.some(x=>x.m>product(x.id).q))return alert('Stok yetersiz.')
if(type==='Nakit + Kart'&&(!part.validity.valid||+part.value<=0||+part.value>=t))return alert('Nakit kısmı toplamdan küçük ve sıfırdan büyük olmalı.')
let notes=type==='Nakit'?t:type==='Nakit + Kart'?+part.value:0
let r={notes,card:type==='Kart'||type==='Nakit + Kart'?cash(t-notes):0,operator,clerk:clerk(),fee:fee(),discount:discount(),time:Date.now(),a,type,t,customer,received:type==='Nakit'?+paid.value:t,role,shop:db.shop||'Tezgâh'}
a.forEach(x=>{let p=product(x.id);p.q=+(p.q-x.m).toFixed(3);log(p,'Satış',x.m);db.h[0].net=x.amount})
if(customer)record(customer,t,'Veresiye satış',r.time)
if(r.fee)service(r.fee)
flow(notes,r.card,'Satış',t)
db.receipts.unshift(r);resetCart();save();receipt(0)}
function receipts(){bodyArea.innerHTML=box('Satış fişleri',db.receipts.map((r,i)=>line(stamp(r.time)+' · '+r.type+' · '+r.role,btn(money(r.t)+' · Fiş','receipt('+i+')'))).join(''))}
function receipt(i){let r=db.receipts[i];ticket.innerHTML='<h2>'+esc(r.shop)+'</h2>'+stamp(r.time)+' · #'+(db.receipts.length-i)+r.a.map(x=>line(esc(x.n)+'<br>'+fmt(x.m)+' '+x.u+' × '+money(x.amount/x.m),money(x.amount))).join('') +extras(r)+line('Toplam · '+r.type,money(r.t))+(r.type==='Nakit'?line('Alınan / Para üstü',money(r.received)+' / '+money(cash(r.received-r.t))):'')+'<small>Bilgi fişidir. Mali belge yerine geçmez.</small>';show('Satış fişi',ticket.innerHTML,()=>{modal.close();window.print()});entry.querySelector('.primary').textContent='Fiş yazdır'}
modal.addEventListener('close',()=>{if(!modal.open)entry.querySelector('.primary').textContent='Kaydet'})
function record(id,value,n,time=Date.now()){db.bills.unshift({id,value,n,time})}
const balance=id=>sum(db.bills.filter(b=>b.id===id),b=>b.value)
function newAccount(vendor){show(vendor?'Tedarikçi ekle':'Müşteri ekle',field('n','Ad veya işletme','','text',true)+field('phone','Telefon','','tel')+input('initial','Başlangıç borcu (₺)',0,'.01'),f=>{
if(!f.n.trim())return alert('Ad girin.')
let id=Date.now();db.accounts.push({id,vendor,n:f.n,phone:f.phone});if(+f.initial)record(id,+f.initial,'Açılış borcu')
if(view===0){customerId=id;manual=0}save();if(view===0){payType.value='Veresiye';payment();buyer.value=id}})}
function accountsView(){
let v=view===6,a=db.accounts.filter(x=>x.vendor===v)
bodyArea.innerHTML=box((v?'Tedarikçi borcu':'Veresiye alacağı')+' · '+money(sum(a,x=>balance(x.id))),btn(v?'＋ Tedarikçi ekle':'＋ Müşteri ekle','newAccount('+v+')','primary')+'<br>'+a.map(x=>line('<b>'+esc(x.n)+'</b> · '+money(balance(x.id))+'<br><small>'+esc(x.phone)+'</small>','<div class=row>'+btn('Hesap','ledger('+x.id+')')+btn(v?'Ödeme':'Tahsilat','debt('+x.id+',true)')+btn(v?'Hal alışı':'Borç ekle',v?'purchase('+x.id+')':'debt('+x.id+',false)')+'</div>')).join(''))}
function ledger(id){let x=db.accounts.find(x=>x.id===id)
show(x.n+' · '+money(balance(id)),db.bills.filter(b=>b.id===id).map(b=>line(esc(b.n)+'<br><small>'+stamp(b.time)+'</small>',money(b.value))).join('')||'Hareket yok.',()=>modal.close());entry.querySelector('.primary').textContent='Kapat'}
function debt(id,out){let x=db.accounts.find(x=>x.id===id),n=out?(x.vendor?'Ödeme':'Tahsilat'):'Borç'
show(n+' · '+x.n,input('value','Tutar (₺)','','.01')+field('note','Açıklama'),f=>{let t=+f.value;if(!t||out&&t>balance(id))return alert('Tutarı ve bakiyeyi kontrol edin.');if(out)flow(x.vendor?-t:t,0,n);record(id,out?-t:t,n+' '+f.note);save()})}
function purchase(id){
if(!db.p.length)return alert('Önce stokta bir ürün oluşturun.')
show('Hal alışı','<label>Ürün<select name=pid>'+db.p.map(p=>'<option value="'+p.id+'">'+esc(p.n)+' ('+p.u+')</option>').join('')+'</select></label>'+input('q','Alınan miktar')+input('a','Birim alış fiyatı (₺)','','.01')+selectBox('method','Ödeme',['Vadeli','Peşin'])+field('date','Tahmini bozulma tarihi','','date'),f=>{
let p=product(f.pid),q=+f.q,a=+f.a
if(!q||!a||p.u!=='kg'&&q%1)return alert('Miktar ve fiyatı kontrol edin.')
let t=cash(a*q),note=p.n+' · '+fmt(q)+' '+p.u+' × '+money(a)+' · '+f.method
record(id,t,note);if(f.method==='Peşin')flow(-t,0,'Hal alışı');if(f.method==='Peşin')record(id,-t,'Peşin ödeme')
p.a=cash((p.a*p.q+q*a)/(p.q+q));p.q=+(p.q+q).toFixed(3);p.d=false
if(p.q===q)p.expiry='';p.pending=false;if(f.date&&(!p.expiry||f.date<p.expiry))p.expiry=f.date
log(p,'Hal alışı',q);save()})}
const days=p=>Math.round((Date.parse(p.expiry)-Date.parse(today()))/86400000)
function shopping(){
let low=db.p.filter(p=>!p.pending&&p.q<=p.l).sort((a,b)=>a.q-b.q),soon=db.p.filter(p=>p.q&&days(p)<=3).sort((a,b)=>days(a)-days(b))
bodyArea.innerHTML='<div class=grid>'+box('Alınacaklar · '+low.length,'<small>Önerilen miktar, stoğu belirlediğiniz sınırın iki katına tamamlar.</small><br><br>'+(low.map(p=>line(esc(p.n)+'<br><small>Kalan '+fmt(p.q)+' '+p.u+'</small>',btn('＋ '+fmt(+(Math.max(1,2*p.l)-p.q).toFixed(3))+' '+p.u,'move('+p.id+')'))).join('')||'Eksik ürün yok.'))+box('Tazelik uyarıları · '+soon.length,'<small>Ürüne girilen tarihe üç gün kala burada görünür.</small><br><br>'+(soon.map(p=>line(esc(p.n)+' · '+fmt(p.q)+' '+p.u,btn(days(p)<0?'Tarihi geçti':days(p)?days(p)+' gün kaldı':'Bugün','edit('+p.id+')'))).join('')||'Yaklaşan tarih yok.'))+'</div>'}
function expense(){show('Gider ekle',selectBox('c','Tür',['Kira','Elektrik','Personel','Su','Nakliye','Diğer'])+input('v','Tutar (₺)','','.01')+field('date','Tarih',today(),'date',true)+selectBox('source','Ödeme kaynağı',['Kasa dışı','Kasa'])+field('note','Açıklama'),f=>{if(!+f.v)return alert('Tutar girin.');if(f.source==='Kasa')flow(-f.v,0,f.c);db.costs.unshift({...f,v:+f.v,time:+new Date(f.date+'T12:00')});save()})}
function report(){
let start=new Date();start.setHours(0,0,0,0);if(period===1)start.setDate(start.getDate()-(start.getDay()+6)%7);if(period===2)start.setDate(1)
let end=new Date();end.setHours(24,0,0,0)
let within=x=>x.time>=+start&&x.time<+end,h=db.h.filter(within),sales=h.filter(x=>['Satış','İade','İptal','Servis'].includes(x.t)),costs=db.costs.filter(within),revenue=sum(sales,x=>x.net??cash(x.s*x.m)),cogs=sum(sales,x=>x.a*x.m),loss=sum(h.filter(x=>x.t==='Fire'),x=>x.a*x.m),expenseTotal=sum(costs,x=>x.v),profit=cash(revenue-cogs-loss-expenseTotal)
let stats=[['Ciro',revenue],['Giderler',expenseTotal],['Fire maliyeti',loss],[profit<0?'Zarar':'Kâr',profit]]
let labels=[],vals=[]
for(let d=new Date(start);d<end;d.setDate(d.getDate()+1)){
if(!period){for(let i=0;i<24;i+=4){labels.push(i+'.00 – '+(i+3)+'.59');vals.push(sum(sales.filter(x=>Math.floor(new Date(x.time).getHours()/4)===i/4),x=>cash(x.m*x.s)))}break}
labels.push(day(d));vals.push(sum(sales.filter(x=>day(x.time)===day(d)),x=>cash(x.m*x.s)))}
let by=new Map(db.p.map(p=>[p.id,{n:p.n,count:0,m:0,u:p.u}]))
sales.filter(x=>x.t!=='Servis').forEach(x=>{let z=by.get(x.id)||{n:x.n,count:0,m:0,u:x.u};z.count+=x.t==='Satış'?1:0;z.m+=x.m;by.set(x.id,z)})
let ranked=[...by.values()].sort((x,y)=>y.count-x.count)
bodyArea.innerHTML='<div class="row chips">'+['Bugün','Bu hafta','Bu ay'].map((n,i)=>btn(n,'period='+i+';report()',period===i?'primary':'')).join('')+btn('＋ Gider ekle','expense()')+'</div><div class=cards>'+stats.map(([t,v],i)=>'<div class=card style="--ink:#193c32;--bg:'+['#dbefde','#dfebfa','#ffedc9',profit<0?'#fbded6':'#dbefde'][i]+'">'+t+'<b>'+money(v)+'</b></div>').join('')+'</div><div class=grid><div>'+box('Satış grafiği',labels.map((l,i)=>'<div class="row between"><small>'+l+'</small><b>'+money(vals[i])+'</b></div><div class=meter><div style="width:'+vals[i]*100/Math.max(1,...vals)+'%"></div></div>').join(''))+'</div><div>'+box('Kâr hesabı',line('Satılan ürün maliyeti',money(cogs))+'<small>Ciroya veresiye satışlar dahildir. Kâr için cirodan satılan ürün maliyeti, fire ve giderler düşülür. Tahsilatlar yeniden gelir sayılmaz.</small>')+box('Gider kayıtları',costs.map(x=>line(esc(x.c+' '+x.note)+'<br><small>'+day(x.time)+'</small>',money(x.v))).join(''))+box('Satış sıklığı ve net miktar',ranked.map(x=>line(esc(x.n),x.count+' satış · '+fmt(x.m)+' '+x.u)).join(''))+'</div></div>'}
async function pinHash(pin,salt){let enc=new TextEncoder(),key=await crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits']);return Array.from(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:180000,hash:'SHA-256'},key,256))).join('-')}
function settings(){bodyArea.innerHTML=box('İşletme',line(esc(db.shop||'Tezgâh'),btn('Ad ve logo','shopEdit()'))+line('Yönetici ve kasiyer',btn(db.pin?'PIN değiştir':'PIN oluştur','pins()'))+'<small>Kasiyer yalnızca kasa ve fiş ekranlarını görür. PIN bu tarayıcıdaki ekran erişimini sınırlar. Tarayıcı verilerine erişen biri kayıtları görebilir. PIN bilgilerinizi saklayın.</small>')+box('Yerel kayıtlar','Veriler yalnızca bu tarayıcıda tutulur. Tarayıcı verilerini silmek tüm kayıtları kaldırır. Aynı anda tek sekme kullanın.')}
function shopEdit(){show('İşletme bilgileri',field('shop','İşletme adı',db.shop||'Tezgâh','text',true)+photoField()+'<small>Kare bir logo seçebilirsiniz.</small>',f=>{db.shop=f.shop.trim();if(upload)db.logo=upload;save()})}
function pins(){show('Giriş ayarları',(db.pin?field('old','Mevcut yönetici PIN kodu','','password',true):'')+field('admin','Yönetici PIN (4–8 rakam)','','password',true)+field('staff','Kasiyer PIN (4–8 rakam)','','password',true),async f=>{
if(db.pin&&await pinHash(f.old,db.salt)!==db.pin)return alert('Mevcut PIN yanlış.')
if(![f.admin,f.staff].every(x=>/^\d{4,8}$/.test(x))||f.admin===f.staff)return alert('İki farklı PIN girin.')
let salt=crypto.randomUUID(),a=await pinHash(f.admin,salt),b=await pinHash(f.staff,salt);Object.assign(db,{salt,pin:a,staff:b});save()})}
function logout(){if(Object.keys(cart).length&&!confirm('Sepet temizlensin mi?'))return;resetCart();operator=0;role='';go(0)}
function login(admin){let label=admin?'Yönetici':'Kasiyer'
if(!db.pin){role=label;go(admin?9:0);return}
show(label+' girişi',field('key','PIN','','password',true),async f=>{if(await pinHash(f.key,db.salt)!==(admin?db.pin:db.staff))return alert('Hatalı PIN.');modal.close();role=label;go(admin?9:0)})}
names.push('Genel bakış','Fiyat ve kampanya','Siparişler','Personel','Gün sonu','Bildirimler')
paths.push('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M3 3h10l9 9-10 10-9-9zM8 8h1',paths[6],paths[5],paths[7],'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 21h4')
for(let k of ['held','orders','staffList','shifts','flows','payouts'])db[k]??=[]
let operator=0,customerId=0,extraFee=0,manual=0
const clerk=()=>db.staffList.find(x=>x.id===operator)?.n||role
const discount=()=>manual||db.accounts.find(x=>x.id===customerId)?.rate||0
const fee=()=>extraFee
function resetCart(){cart={};customerId=manual=extraFee=0}
function items(){return rawItems().map(x=>{let p=product(x.id),s=p.special!=null&&x.m>=3?Math.min(p.special,p.s):p.s;return {...x,base:x.amount,s,amount:cash(x.m*s*(1-(p.rate||0)/100)*(1-discount()/100))}})}
function splitChange(){cardRest.textContent='Kart kısmı '+money(cash(total()-Number(part.value)))}
function extras(r){return (r.fee?line('Servis',money(r.fee)):'')+(r.discount?line('Müşteri indirimi','%'+r.discount):'')+(r.type==='Nakit + Kart'?line('Nakit / Kart',money(r.notes)+' / '+money(r.card)):'')+(r.clerk?line('Kasiyer',esc(r.clerk)):'')+(r.refunded?line(r.cancelled?'İptal':'İade',money(r.refunded)):'')}
function service(net){db.h.unshift({id:-1,n:'Paket servisi',t:'Servis',a:0,s:Math.abs(net),m:Math.sign(net),u:'adet',net,time:Date.now()})}
function flow(notes,card,n,revenue=0){db.flows.unshift({time:Date.now(),notes:+notes,card,n,revenue})}
function beep(){try{let ctx=new AudioContext(),osc=ctx.createOscillator(),g=ctx.createGain();osc.frequency.value=1050;g.gain.value=.04;osc.connect(g);g.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.11);osc.onended=()=>ctx.close()}catch{}}
const sel=(id,arr,label,current=0)=>'<select id="'+id+'" name="'+id+'"><option value="0">'+label+'</option>'+arr.map(x=>'<option value="'+x.id+'" '+(current===x.id?'selected':'')+'>'+esc(x.n)+'</option>').join('')+'</select>'
function basketTools(a){
let t=sum(a,x=>x.base-x.amount)
if(a.length){basket.querySelector('label').insertAdjacentHTML('beforebegin','<div class=row>'+btn(discount()?'İndirim %'+discount():'Müşteri / İndirim','chooseCustomer()','tiny')+btn('Beklet','hold()','tiny')+btn('Sipariş oluştur','orderForm()','tiny')+'</div>'+(t?line('İndirim toplamı',money(t)):'')+(extraFee?line('Servis',money(extraFee)):'')+'<br>')}
basket.insertAdjacentHTML('beforeend','<br>'+sel('workerChoice',db.staffList,role,operator)+btn('Bekleyen sepetler ('+db.held.length+')','heldList()','wide'))
workerChoice.onchange=()=>operator=+workerChoice.value}
function chooseCustomer(){show('Müşteri indirimi',sel('client',db.accounts.filter(x=>!x.vendor),'Müşteri seçilmedi',customerId)+input('rate','Bu satışa özel indirim (%)',manual,'.01')+'<small>0 girerseniz müşterinin kayıtlı oranı uygulanır.</small>',f=>{if(+f.rate>=100)return alert('Oran 100’den küçük olmalı.');customerId=+f.client;manual=+f.rate;modal.close();basketView()})}
function snapshot(){return {cart:{...cart},customerId,manual,extraFee,time:Date.now(),a:items(),t:total()}}
function hold(){if(!Object.keys(cart).length)return;db.held.unshift(snapshot());resetCart();save()}
function heldList(){show('Bekleyen sepetler',db.held.map((x,i)=>line(stamp(x.time)+' · '+money(x.t),btn('Geri al','restore('+i+')'))).join('')||'Bekleyen sepet yok.',()=>modal.close());entry.querySelector('.primary').textContent='Kapat'}
function restore(i){let x=db.held[i];if(Object.keys(cart).length)return alert('Önce açık sepeti bekletin.');if(x.a.some(y=>!product(y.id)))return alert('Bu sepette silinmiş ürün var.');cart=x.cart;manual=x.manual;customerId=x.customerId;extraFee=x.extraFee;db.held.splice(i,1);save()}
function prices(){bodyArea.innerHTML=box('Fiyat yönetimi','<p>Aralık 2026 · Türkiye için tahmini örnek fiyatlar. Sezon dışı ürünler dahil. Satıştan önce yerel fiyatları kontrol edin.</p><div class=row>'+btn('Toplu fiyat değiştir','bulk()','primary')+btn('Etiketleri yazdır','labelsPrint()')+'</div><p>3 kg ve üzeri fiyatı, ürün indirimi ve müşteri indirimi sırasıyla uygulanır.</p>'+db.p.map(p=>line('<div class=item>'+photo(p)+esc(p.n)+'</div>','<div class=row>'+money(p.s)+' / '+p.u+(p.rate?' · %'+p.rate+' indirim':'')+(p.special!=null?' · 3 kg+ '+money(p.special):'')+btn('Düzenle','promo('+p.id+')')+btn('Etiket','labelsPrint('+p.id+')')+'</div>')).join(''))}
function bulk(){show('Toplu fiyat değiştir',selectBox('cat','Kategori',['Tümü','Meyve','Sebze','Yeşillik','Diğer'])+selectBox('dir','İşlem',['Artır','Azalt'])+input('r','Yüzde','','.01'),f=>{let a=db.p.filter(p=>f.cat==='Tümü'||p.c===f.cat);if(!a.length||!+f.r||f.dir==='Azalt'&&+f.r>=100)return alert('Kategori ve oranı kontrol edin.');if(!confirm(a.length+' ürünün satış fiyatı değiştirilsin mi?'))return;a.forEach(p=>{p.d=false;p.s=cash(p.s*(1+(f.dir==='Artır'?1:-1)*f.r/100));if(p.special>p.s)p.special=null});save()})}
function promo(id){let p=product(id);show(p.n,input('s','Satış fiyatı',p.s,'.01')+input('rate','Ürün indirimi (%)',p.rate||0,'.01')+(p.u==='kg'?input('sp','3 kg ve üzeri birim fiyatı (0 ile kaldır)',p.special||0,'.01'):''),f=>{if(+f.rate>=100||+f.sp>+f.s)return alert('İndirimi ve özel fiyatı kontrol edin.');Object.assign(p,{s:+f.s,rate:+f.rate,special:+f.sp||null,d:false});save()})}
function labelsPrint(id){ticket.innerHTML=db.p.filter(p=>id==null||p.id===id).map(p=>'<div style="break-inside:avoid;border:2px dashed;padding:15px;text-align:center;margin-bottom:8px">'+esc(db.shop||'Tezgâh')+'<h2>'+esc(p.n)+'</h2><b style="font-size:22px">'+money(p.s*(1-(p.rate||0)/100))+' / '+p.u+'</b><br>'+(p.special?'3 kg ve üzeri '+money(p.special*(1-(p.rate||0)/100))+' / kg<br>':'')+esc(p.code||'')+'</div>').join('');window.print()}
function orderForm(){show('Telefon siparişi',field('n','Müşteri','','text',true)+field('phone','Telefon','','tel',true)+field('address','Adres','','text',true)+input('fee','Servis ücreti',0,'.01')+'<small>Stok teslimatta düşer. Siparişler stok ayırmaz.</small>',f=>{let x=snapshot();x.t=cash(x.t+Number(f.fee));db.orders.unshift({...x,...f,fee:+f.fee,status:0,id:Date.now()});resetCart();view=11;save()})}
const stages=['Hazırlanıyor','Yolda','Teslim edildi','İptal']
function orders(){bodyArea.innerHTML=box('Paket servisi',btn('Kasa üzerinden sipariş oluştur','go(0)','primary')+'<p>Ürünleri sepete ekleyip Sipariş oluştur düğmesini kullanın.</p>'+db.orders.map((x,i)=>line('<b>'+esc(x.n)+' · '+stages[x.status]+'</b><br>'+esc(x.phone+' · '+x.address)+'<br><small>'+stamp(x.time)+' · '+x.a.map(y=>esc(y.n)+' '+fmt(y.m)+' '+y.u).join(', ')+' · Servis '+money(x.fee)+'</small>','<div class=row>'+money(x.t)+(x.status<2?btn(x.status?'Teslim et':'Yola çıkar','progressOrder('+i+')','primary')+btn('İptal','cancelOrder('+i+')'):'')+'</div>')).join(''))}
function cancelOrder(i){if(confirm('Sipariş iptal edilsin mi?')){db.orders[i].status=3;save()}}
function progressOrder(i){let o=db.orders[i];if(!o.status){o.status=1;save();return}
show('Teslimat · '+money(o.t),selectBox('type','Alınan ödeme',['Nakit','Kart'])+sel('deliveryStaff',db.staffList,role,operator),f=>{
if(o.a.some(x=>!product(x.id)||product(x.id).q<x.m))return alert('Stok yetersiz. Ürünleri kontrol edin.')
let notes=f.type==='Nakit'?o.t:0,a=o.a.map(x=>({...x,a:product(x.id).a}));a.forEach(x=>{let p=product(x.id);p.q=+(p.q-x.m).toFixed(3);log(p,'Satış',x.m);db.h[0].net=x.amount})
let op=+f.deliveryStaff,r={a,t:o.t,notes,card:cash(o.t-notes),fee:o.fee,role,operator:op,clerk:db.staffList.find(x=>x.id===op)?.n||role,shop:db.shop||'Tezgâh',time:Date.now(),type:f.type,received:o.t,order:o.id}
if(o.fee)service(o.fee);flow(notes,r.card,'Teslimat',o.t);db.receipts.unshift(r);o.status=2;save();receipt(0)})}
function refund(i,all){let r=db.receipts[i]
let form=r.a.map((x,j)=>{let q=+(x.m-(x.back||0)).toFixed(3);return q?input('q'+j,esc(x.n)+' · en fazla '+fmt(q)+' '+x.u,all?q:0,x.u==='kg'?'.001':1):''}).join('')
show(all?'Satışı iptal et':'Ürün iadesi',(all?'Kalan ürünler stoğa eklenecek ve kalan ödeme geri alınacak.':form)+'<p>Bu işlem ödeme kaydı oluşturur. Para iadesini ayrıca yapın.</p>',f=>{
let changes=[],t=0
for(let [j,x] of r.a.entries()){let left=+(x.m-(x.back||0)).toFixed(3),m=all?left:+f['q'+j]||0;if(!m)continue
if(m>left)return alert('Miktar kalan satışı aşıyor.')
let net=m===left?cash(x.amount-(x.returned||0)):cash(x.amount*((x.back||0)+m)/x.m-(x.returned||0));changes.push({x,m,net});t+=net}
if(!changes.length)return alert('İade miktarı girin.')
let full=r.a.every(x=>Math.abs(x.m-(x.back||0)-(changes.find(c=>c.x===x)?.m||0))<.0001)
if(full&&r.fee)t+=r.fee;t=cash(t)
let credit=r.customer?Math.min(t,Math.max(0,balance(r.customer))):0,notes=r.customer?cash(t-credit):Math.min(t,cash((r.notes??(r.type==='Nakit'?r.t:0))-(r.cashBack||0))),card=cash(t-credit-notes)
if(!confirm('Nakit '+money(notes)+' · Kart '+money(card)+' · Veresiye '+money(credit)+' iade edilsin mi?'))return
for(let {x,m,net} of changes){let p=product(x.id);if(!p){p={id:x.id,n:x.n+' (iade)',u:x.u,q:0,a:x.a,s:x.s,c:'Diğer',l:0};db.p.push(p)}
p.q=+(p.q+m).toFixed(3);x.back=+((x.back||0)+m).toFixed(3);x.returned=cash((x.returned||0)+net);log({...p,a:x.a},all?'İptal':'İade',-m);db.h[0].net=-net}
if(full&&r.fee)service(-r.fee)
if(credit)record(r.customer,-credit,'Satış iadesi')
if(full&&r.order){let o=db.orders.find(x=>x.id===r.order);if(o)o.status=3}
r.full=full;r.cancelled=all;r.refunded=cash((r.refunded||0)+t);r.cashBack=cash((r.cashBack||0)+notes);flow(-notes,-card,all?'İptal':'İade',-t);save()})}
function receiptList(){bodyArea.innerHTML=box('Satış fişleri',db.receipts.map((r,i)=>line(stamp(r.time)+' · '+r.type+' · '+esc(r.clerk||r.role)+(r.refunded?' · '+(r.cancelled?'İptal':'İade')+' '+money(r.refunded):''),'<div class=row>'+btn(money(r.t)+' · Fiş','receipt('+i+')')+(r.full?'':btn('İade','refund('+i+',false)')+btn('İptal','refund('+i+',true)'))+'</div>')).join(''))}
function team(){bodyArea.innerHTML=box('Ekip',btn('＋ Personel ekle','employee()','primary')+'<p>Kasada personeli seçerek satışları adına kaydedin.</p>'+db.staffList.map(x=>{
let a=db.receipts.filter(r=>r.operator===x.id),b=db.payouts.filter(y=>y.id===x.id&&day(y.time).slice(3)===day(Date.now()).slice(3)),paid=sum(b,y=>y.v),active=db.shifts.find(y=>y.id===x.id&&!y.end)
return line('<b>'+esc(x.n)+'</b> · '+(active?'Mesaide':'Mesai dışında')+'<br><small>Aylık maaş '+money(x.salary)+' · Bu ay ödenen '+money(paid)+' · Kalan '+money(x.salary-paid)+'<br>'+a.length+' fiş · Net satış '+money(sum(a,r=>r.t-(r.refunded||0)))+'</small>','<div class=row>'+btn(active?'Çıkış':'Giriş','shift('+x.id+')')+btn('Maaş / avans','salary('+x.id+')')+btn('Düzenle','employee('+x.id+')')+'</div>')}).join(''))+box('Mesai geçmişi',db.shifts.map(x=>line(esc(x.n),stamp(x.time)+' – '+(x.end?stamp(x.end):'Devam ediyor'))).join(''))+box('Ödeme geçmişi',db.payouts.map(x=>line(esc(x.n)+' · '+x.kind+' · '+stamp(x.time),money(x.v))).join(''))}
function employee(id){let x=db.staffList.find(y=>y.id===id);show('Personel',field('n','Ad soyad',x?.n,'text',true)+input('v','Aylık maaş',x?.salary||0,'.01'),f=>{if(!f.n.trim())return;if(!x){x={id:Date.now()};db.staffList.push(x)}Object.assign(x,{n:f.n,salary:+f.v});save()})}
function shift(id){let x=db.shifts.find(y=>y.id===id&&!y.end);if(x)x.end=Date.now();else db.shifts.unshift({id,n:db.staffList.find(y=>y.id===id).n,time:Date.now()});save()}
function salary(id){let n=db.staffList.find(y=>y.id===id).n;show(n,selectBox('kind','Ödeme türü',['Avans','Maaş'])+input('v','Tutar','','.01')+selectBox('src','Kaynak',['Kasa dışı','Kasa'])+'<small>Personel giderlerine otomatik eklenir.</small>',f=>{if(!+f.v)return alert('Tutar girin.');let v=+f.v,time=Date.now();db.payouts.unshift({id,n,v,time,kind:f.kind});db.costs.unshift({v,time,c:'Personel',note:n+' '+f.kind});if(f.src==='Kasa')flow(-v,0,f.kind);save()})}
db.closings??=[]
function drawer(){let a=db.flows.slice(0,db.flows.length-db.opening.index);return {a,expected:cash(db.opening.v+sum(a,x=>x.notes)),card:sum(a,x=>x.card),rev:sum(a,x=>x.revenue)}}
function closing(){let d=db.opening&&drawer()
bodyArea.innerHTML=box('Kasa sayımı',d?line('Açılış · '+stamp(db.opening.time),money(db.opening.v))+line('Net ciro',money(d.rev))+line('Kart',money(d.card))+line('Beklenen nakit',money(d.expected))+btn('Say ve kapat','countDrawer()','primary'):'<p>Gün başında kasadaki nakdi girin. Yalnızca açılıştan sonraki işlemler sayıma katılır.</p>'+btn('Kasayı aç','openDrawer()','primary'))+(d?box('Kasa hareketleri',d.a.map(x=>line(x.n+' · '+stamp(x.time),'Nakit '+money(x.notes)+' · Kart '+money(x.card))).join('')):'')+box('Kapanış geçmişi',db.closings.map(x=>line(stamp(x.start)+' – '+stamp(x.time)+'<br>Net ciro '+money(x.rev)+' · Kart '+money(x.card)+'<br>Beklenen '+money(x.expected)+' · Sayım '+money(x.actual),diff(x.actual-x.expected))).join(''))}
function openDrawer(){show('Kasa açılışı',input('v','Açılış nakdi',0,'.01'),f=>{db.opening={v:+f.v,time:Date.now(),index:db.flows.length};save()})}
const diff=v=>cash(v)===0?'Kasa denk':(v<0?'Eksik ':'Fazla ')+money(Math.abs(v))
function countDrawer(){let {expected,card,rev}=drawer();show('Gün sonu',input('v','Sayılan nakit','','.01')+'<p id=delta></p>',f=>{if(!confirm(diff(f.v-expected)+'. Kasa kapatılsın mı?'))return;db.closings.unshift({expected,card,rev,actual:+f.v,time:Date.now(),start:db.opening.time});db.opening=null;save()});entry.elements.v.oninput=e=>delta.textContent=diff(e.target.value-expected)}
function alertsList(){let a=[]
if(role==='Yönetici')db.p.forEach(p=>{if(!p.pending&&p.q<=p.l)a.push([esc(p.n)+' · '+(p.q?fmt(p.q)+' '+p.u+' kaldı':'Tükendi'),4]);if(p.q&&days(p)<=3)a.push([esc(p.n)+' · Tazelik kontrolü '+day(p.expiry),4])})
db.orders.forEach(x=>{if(x.status<2)a.push([esc(x.n)+' · '+stages[x.status],11])})
if(!db.opening)a.push(['Gün sonu sayımı için kasayı açın',13])
if(db.held.length)a.push([db.held.length+' bekleyen sepet',0]);return a}
function notices(){bodyArea.innerHTML=box('Güncel bildirimler',alertsList().map(([t,i])=>line(t,btn(names[i],'go('+i+')'))).join('')||'Yeni bildirim yok.')}
function home(){
let now=Date.now(),h=db.h.filter(x=>day(x.time)===day(now)),a=h.filter(x=>['Satış','İade','İptal','Servis'].includes(x.t)),value=x=>x.net??cash(x.s*x.m),rev=sum(a,value),cost=sum(a,x=>x.a*x.m)+sum(h.filter(x=>x.t==='Fire'),x=>x.a*x.m)+sum(db.costs.filter(x=>day(x.time)===day(now)),x=>x.v)
let stats=[['Bugünkü ciro',money(rev)],['Net kazanç',money(cash(rev-cost))],['Satış fişi',db.receipts.filter(x=>day(x.time)===day(now)&&!x.full).length],['Kritik stok',db.p.filter(p=>!p.pending&&p.q<=p.l).length]]
let bins=Array.from({length:12},(_,i)=>sum(a.filter(x=>Math.floor(new Date(x.time).getHours()/2)===i),value)),max=Math.max(...bins.map(Math.abs),1)
let rank=db.p.map(p=>({...p,v:sum(a.filter(x=>x.id===p.id),value)})).filter(p=>p.v>0).sort((x,y)=>y.v-x.v).slice(0,5)
bodyArea.innerHTML='<div class=cards>'+stats.map(([t,v],i)=>'<div class=card style="--ink:'+['white','#185737','#244971','#88491d'][i]+';--bg:'+['var(--accent)','#ddf0df','#e1ecfc','#ffedcf'][i]+'">'+icon([3,7,0,1][i])+t+'<b>'+v+'</b></div>').join('')+'</div><div class=overview><div>'+box('Bugünkü satışlar',line('İki saatlik net ciro',btn('Satış yap','go(0)','primary'))+'<div class=bars>'+bins.map((v,i)=>'<div title="'+money(v)+'"><div style="height:'+Math.max(2,Math.abs(v)*135/max)+'px;background:'+(v<0?'#d87855':'var(--accent)')+'"></div><small>'+String(i*2).padStart(2,'0')+'</small></div>').join('')+'</div>'+(a.length?'<small>En yüksek dönem '+money(Math.max(...bins))+'</small>':'<small>İlk satışınızla birlikte grafik güncellenir.</small>'))+box('Son hareketler',db.h.slice(0,6).map(x=>line(esc(x.n)+' · '+x.t+'<br><small>'+stamp(x.time)+'</small>',fmt(x.m)+' '+x.u)).join(''))+'</div><div>'+box('Bildirimler',alertsList().slice(0,4).map(([t,i])=>line(t,btn('Gör','go('+i+')','tiny'))).join('')||'Yeni bildirim yok.')+box('Ciroya göre ilk 5 ürün',rank.map(p=>line('<div class=item>'+photo(p)+esc(p.n)+'</div>',money(p.v))).join('')||'Bugün henüz ürün satılmadı.')+'</div></div>'}
function rateEdit(id){let x=db.accounts.find(x=>x.id===id);show(x.n,input('v','Kalıcı müşteri indirimi (%)',x.rate||0,'.01'),f=>{if(f.v>=100)return alert('Oran 100’den küçük olmalı.');x.rate=+f.v;save()})}
function enhance(){
let top=document.querySelector('#app .line .row')
if(top)top.insertAdjacentHTML('beforeend',btn(icon(15)+' '+alertsList().length,'go(14)'))
if(view===0){lookup.insertAdjacentHTML('beforebegin','<div class="row between quick">'+btn('Tam ekran','full()','tiny')+'<small>F2 Arama · F4 Beklet · F8 Sepet</small></div>')}
if(view===8)bodyArea.insertAdjacentHTML('beforeend',box('Tema rengi','<div class=row>'+['green','blue','purple','rust'].map((c,i)=>btn(['Orman','Deniz','Mor','Kiremit'][i],"db.color='"+c+"';save()",c===(db.color||'green')?'primary':'')).join('')+'</div>'))
if(view===5)bodyArea.insertAdjacentHTML('beforeend',box('Müşteri indirimleri',db.accounts.filter(x=>!x.vendor).map(x=>line(esc(x.n),btn('%'+(x.rate||0)+' · Değiştir','rateEdit('+x.id+')'))).join('')))
}
async function full(){try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{alert('Tarayıcıda F11 tuşunu kullanın.')}}
addEventListener('keydown',e=>{if(view||!role||modal.open)return;let f={F2:()=>lookup.focus(),F4:hold,F8:()=>basket.scrollIntoView()}[e.key];if(f){e.preventDefault();f()}})
setInterval(()=>{if(role&&view===9&&!modal.open)home()},60000)
const freshNames='armut şeftali erik kiraz kivi ananas kavun nar kabak karnabahar mantar sarımsak marul dereotu nane roka'.split(' ')
function extendCatalog(){
if(db.catalog24)return
const list=[
['Patates',16,24],['Üzüm',48,69],['Karpuz',12,19],['Limon',30,45],['Portakal',24,35],['Patlıcan',32,49],['Soğan',14,22],['Sivri biber',38,55],
['Armut',38,55],['Şeftali',42,62],['Erik',45,65],['Kiraz',80,115],['Kivi',54,79],['Ananas',65,95,'adet'],['Kavun',18,29],['Nar',35,52],
['Kabak',24,36],['Karnabahar',32,47],['Mantar',68,95],['Sarımsak',100,145],['Marul',14,22,'adet'],['Dereotu',6,12,'demet'],['Nane',7,13,'demet'],['Roka',6,12,'demet']]
const key=n=>lower(n.trim().normalize('NFC')).replace(/\s+/g,' ')
list.forEach(([n,a,s,u='kg'],i)=>{
if(db.p.some(p=>key(p.n)===key(n)))return
let id=24000+i
while(db.p.some(p=>p.id===id)||db.h.some(p=>p.id===id))id+=100
let c=i>=20?'Yeşillik':(i>=1&&i<=4||i>=8&&i<=15)?'Meyve':'Sebze'
db.p.push({id,n,c,q:0,a,s,u,l:3,d:true,pending:true})
})
db.catalog24=true
}
function activateProduct(id){
let p=product(id)
show(p.n+' · Stok girişi','<small>Örnek fiyatları kontrol edip kendi fiyatlarınızı girin.</small><br><br>'+input('qty','Miktar ('+p.u+')','',p.u==='kg'?'.001':1)+input('a','Birim alış fiyatı (₺)',p.a,'.01')+input('s','Birim satış fiyatı (₺)',p.s,'.01'),f=>{
if(!+f.qty||!+f.s)return alert('Miktar ve satış fiyatı sıfırdan büyük olmalı.')
Object.assign(p,{q:+f.qty,a:+f.a,s:+f.s,d:false,pending:false})
log(p,'Stok girişi',p.q);save()})
}
extendCatalog()

// Aralık 2026 için tahmini örnek alış ve satış fiyatları.
// Sadece eski iki varsayılan fiyatı da koruyan katalog kayıtlarını güncelle.
function updateDecemberPrices(data){
 if(data.priceDec2026)return
 const list=[
 ['Domates',28,40,62,85],['Elma',32,49,45,65],['Salatalık',25,38,61,85],['Muz',55,79,72,99],
 ['Havuç',18,29,23,35],['Çilek',80,120,237,320],['Brokoli',42,60,55,80],['Maydanoz',6,12,14,20],
 ['Patates',16,24,24,35],['Üzüm',48,69,85,120],['Karpuz',12,19,30,45],['Limon',30,45,32,49],
 ['Portakal',24,35,30,45],['Patlıcan',32,49,80,110],['Soğan',14,22,22,35],['Sivri biber',38,55,63,90],
 ['Armut',38,55,48,70],['Şeftali',42,62,125,175],['Erik',45,65,145,200],['Kiraz',80,115,320,450],
 ['Kivi',54,79,85,120],['Ananas',65,95,110,155],['Kavun',18,29,40,59],['Nar',35,52,48,69],
 ['Kabak',24,36,59,85],['Karnabahar',32,47,45,65],['Mantar',68,95,120,165],['Sarımsak',100,145,125,175],
 ['Marul',14,22,45,60],['Dereotu',6,12,13,20],['Nane',7,13,15,22],['Roka',6,12,14,20]]
 for(const p of data.p){
  const row=list.find(([n,a,s])=>n===p.n&&a===p.a&&s===p.s)
  if(row&&p.d===true&&!p.rate&&!p.special){p.a=row[3];p.s=row[4]}
 }
 data.priceDec2026=true
}
updateDecemberPrices(db)
draw()
