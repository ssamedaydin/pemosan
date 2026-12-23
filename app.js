const $=s=>document.querySelector(s)
const arrow='<svg aria-hidden="true"><use href="#arrow"/></svg>'
const products=[
 ['Luna','Ceviz','Ahşap','Çizgili yüzey',0],
 ['Vera','Kırık beyaz','Lake','Klasik panel',1],
 ['Natura','Meşe','Ahşap','Düz yüzey',2],
 ['Linea','Antrasit','Camlı','Fitilli cam',3]
]
const palette=[
 ['Yüzey',['Ceviz','#714631'],['Kırık beyaz','#efeadf'],['Meşe','#bd925e'],['Antrasit','#353533']],
 ['Kol',['Siyah','#161615'],['Pirinç','#d4aa61'],['Krom','#bfc2c2']],
 ['Duvar',['Kum','#cebcaa'],['Adaçayı','#97a493'],['Gri','#999995'],['Krem','#eee8db']],
 ['Zemin',['Meşe','#bc966c'],['Ceviz','#78513a'],['Taş','#bbb7ae']]
]
let slide=0, selection=[0,0,0,0,0,0], compared=[]
const dialog=$('dialog')
function icons(){document.querySelectorAll('i').forEach(el=>el.outerHTML=arrow)}
function showSlide(n){
 slide=(n+4)%4
 $('#back').className=slide?'alternate':''
 $('#back').style.setProperty('--pos',(slide-1)*50+'%')
 $('#count').textContent='0'+(slide+1)
 $('#line').style.setProperty('--w',(slide+1)*25+'%')
 $('#featured').innerHTML=products[slide].slice(0,2).join(' / ')+arrow
 $('#back').animate([{opacity:.45},{opacity:1}],{duration:450})
}
$('#prev').onclick=()=>showSlide(slide-1)
$('#next').onclick=()=>showSlide(slide+1)
$('#featured').onclick=()=>details([slide])
showSlide(0)
$('#menu').onclick=()=>$('nav').classList.toggle('open')
document.querySelectorAll('header a').forEach(a=>a.onclick=()=>$('nav').classList.remove('open'))
function updateNav(){
 $('header').classList.toggle('scrolled',scrollY>30)
 let current=[...document.querySelectorAll('section,footer')].filter(el=>el.getBoundingClientRect().top<150).pop()
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',current&&a.hash==='#'+current.id))
}
onscroll=updateNav
updateNav()
const photo=i=>'<span class="photo p'+i+'" style="--p:'+(i-1)*50+'%"></span>'
const glass=i=>i===3?'Camlı':'Camsız'
function render(){
 let full=!$('#filters').hidden
 $('#cards').innerHTML=products.map(([name,color,type,pattern],i)=>{
 if(full&&((!products[i].join(' ').toLocaleLowerCase('tr').includes($('#search').value.trim().toLocaleLowerCase('tr')))||($('#type').value&&$('#type').value!==type)||($('#glass').value&&$('#glass').value!==glass(i))))return ''
 return `<article><button style="width:100%" aria-label="${name} detayları" onclick="details([${i}])">${photo(i)}</button><h3>${name}</h3>${type} · ${color}<div class="row"><button onclick="details([${i}])">İncele ${arrow}</button>${full?`<label><input type="checkbox" onchange="toggle(${i})" ${compared.includes(i)?'checked':compared.length>=2?'disabled':''}>Karşılaştır</label>`:''}</div></article>`
 }).join('')||'<p>Sonuç bulunamadı. Filtreleri değiştirin.</p>'
 $('#compare').textContent='Karşılaştır ('+compared.length+'/2)'
 $('#compare').disabled=compared.length!==2
}
function toggle(i){compared=compared.includes(i)?compared.filter(n=>n!==i):[...compared,i];render()}
$('#compare').onclick=()=>details(compared)
$('#all').onclick=()=>{
 $('#filters').hidden=!$('#filters').hidden
 $('#all').innerHTML=($('#filters').hidden?'Tüm Ürünler':'Filtreleri Kapat')+arrow
 render()
}
for(let type of new Set(products.map(p=>p[2])))$('#type').add(new Option(type))
$('#filters').oninput=render
function modal(html){$('#content').innerHTML=html;dialog.showModal()}
$('#close').onclick=()=>dialog.close()
function details(ids){
 modal('<div class="details">'+ids.map(i=>{
 let [name,color,type,pattern]=products[i]
 return `<div>${photo(i)}<h3>${name}</h3><p>${color}<br>${type} · ${glass(i)}<br>${pattern}</p><button onclick="choose(${i})">Kapını Tasarla ${arrow}</button></div>`
 }).join('')+'</div>')
}
function choose(i){
 selection[0]=i;selection[1]=i
 draw();dialog.close();location.hash='tasarla'
}
products.forEach(([name],i)=>$('#model').add(new Option(name,i)))
$('#model').onchange=e=>choose(+e.target.value)
$('#scene').onchange=e=>{selection[5]=e.target.selectedIndex;draw()}
function draw(){
 $('#scene').selectedIndex=selection[5]
 window.updateStudio?.(selection,palette[2][selection[3]+1][1])
 const [model,wood,handle,wall,floor]=selection
 $('#model').value=model
 $('#colors').innerHTML=palette.map(([label,...colors],i)=>{
 const selected=selection[i+1]
 return '<div><span>'+label+' · '+colors[selected][0]+'</span>'+colors.map(([name,c],j)=>`<button class="swatch ${selected===j?'on':''}" aria-label="${label} ${name}" aria-pressed="${selected===j}" title="${name}" style="--c:${c}" onclick="selection[${i+1}]=${j};draw()"></button>`).join('')+'</div>'
 }).join('')
 const room=$('#room')
 ;['wood','handle','wall','floor'].forEach((k,i)=>room.style.setProperty('--'+k,palette[i][selection[i+1]+1][1]))
 room.dataset.model=model
 room.style.setProperty('--panel',model===3?'repeating-linear-gradient(90deg,#8c8982,#d1cec5 4px,#88847b 6px)':wood===0||wood===2?'repeating-linear-gradient(89deg,#fff1,transparent 3px,#0001 5px,transparent 8px),var(--wood)':'var(--wood)')
 $('#save').textContent='Tasarımı Paylaş'
}
const params=new URLSearchParams(location.search).get('tasarim')
if(params&&/^[0-3][0-3][0-2][0-3][0-2][0-3]?$/.test(params))selection=Array.from(params.padEnd(6,"0"),Number)
$('#save').onclick=async()=>{
 const link=new URL(location.href);link.search='tasarim='+selection.join('');link.hash='tasarla'
 try{await navigator.clipboard.writeText(link.href);$('#save').textContent='Bağlantı kopyalandı'}catch{prompt('Tasarım bağlantısı',link.href)}
}
function summary(){return [$("#scene").value,products[selection[0]][0],...palette.map(([label,...items],i)=>label+' · '+items[selection[i+1]][0])].join(' / ')}
function quote(){
 const offline=true
 modal(`<h3>Teklif Al</h3><p>${summary()}</p><a href="#tasarla" onclick="dialog.close()">Tasarımı değiştir ${arrow}</a><p>Bu bir önizlemedir. Taslak yalnızca bu tarayıcıda saklanır ve Pemosan’a gönderilmez.</p><form><input required name="name" placeholder="Adınız ve soyadınız" maxlength="120"><input required name="contact" placeholder="Telefon veya e-posta" maxlength="160"><textarea name="note" placeholder="Ölçü, adet ve proje notları" maxlength="1200"></textarea><button class="pill">Taslağı Kaydet</button><output></output></form>`)
 $('form').onsubmit=async e=>{
 e.preventDefault()
 const form=e.target
 form.querySelector('button').disabled=true
 try{
 if(offline){
 localStorage.setItem('pemosan-'+Date.now(),JSON.stringify({...Object.fromEntries(new FormData(form)),design:summary()}))
 }else{
 const res=await fetch('/teklif',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(new FormData(form)),design:summary()})})
 if(!res.ok)throw Error() 
 }
 $('#content').innerHTML='<h3>Taslak bu tarayıcıya kaydedildi.</h3><p>'+summary()+'</p>'
 }catch{$('output').textContent='Kayıt başarısız. Tarayıcının depolama ayarlarını kontrol edin.';form.querySelector('button').disabled=false}
 }
}
document.querySelectorAll('.quote').forEach(b=>b.onclick=quote)
render();draw();icons()



