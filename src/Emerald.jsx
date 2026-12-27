import {MapContainer,TileLayer,CircleMarker,Popup,Polyline} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
const points=[[6.93,79.86],[7.09,80],[6.59,79.96],[7.29,80.63],[7.47,80.62],[6.95,80.79],[6.05,80.22],[5.95,80.55],[6.14,81.12],[9.66,80.02],[9.38,80.4],[8.98,79.9],[9.27,80.81],[8.75,80.5],[8.59,81.22],[7.73,81.67],[7.29,81.67],[7.49,80.36],[8.04,79.84],[8.31,80.4],[7.94,81],[6.99,81.06],[6.87,81.35],[6.69,80.39],[7.25,80.35]]
import React,{useState,useEffect} from 'react'
import {Link,useLocation} from 'react-router-dom'
import {Sprout,Truck,ShoppingBasket,Box,Store,House,ChartColumn,MapPin,Settings,Bell,Menu,ArrowRight,Sun,ClipboardList,Warehouse,ShoppingCart} from 'lucide-react'
import {ResponsiveContainer,AreaChart,Area,CartesianGrid,XAxis,YAxis,Tooltip} from 'recharts'
import './emerald.css'
const CATEGORIES = {
  Rice: ["Keeri Samba", "Samba", "Nadu", "Red Raw", "White Raw", "Basmati", "Suwandel"],
  Vegetables: ["Carrots", "Leeks", "Cabbage", "Beans", "Pumpkin", "Brinjal", "Bitter Gourd", "Big Onions", "Red Onions", "Potatoes"],
  Spices: ["Chilli Powder", "Curry Powder", "Turmeric", "Pepper", "Cinnamon", "Cardamom", "Cloves"],
  Essentials: ["White Sugar", "Brown Sugar", "Table Salt", "Crystal Salt", "Coconut Oil", "Dhal (Mysore)", "Milk Powder"]
};
const districts="Colombo|Gampaha|Kalutara|Kandy|Matale|Nuwara Eliya|Galle|Matara|Hambantota|Jaffna|Kilinochchi|Mannar|Mullaitivu|Vavuniya|Trincomalee|Batticaloa|Ampara|Kurunegala|Puttalam|Anuradhapura|Polonnaruwa|Badulla|Monaragala|Ratnapura|Kegalle".split("|");
CATEGORIES.Vegetables.push('Tomatoes');
const prices=[335,280,240,225,290,630,540,360,280,260,580,170,290,410,220,480,330,420,1450,1320,1850,2900,4100,7900,5300,270,310,110,100,860,340,2700];
const products=Object.entries(CATEGORIES).flatMap(([type,names])=>names.map(name=>({type,name}))).map((p,i)=>({...p,id:i+1,price:prices[i],unit:p.name==='Coconut Oil'?'L':'kg',district:districts[i===4?4:i===7?21:i===10?3:i===17?5:(i*7+19)%25],quantity:i%6===0?35+i:300+i*31,threshold:100}));
const date=d=>new Date(Date.UTC(2026,11,27-d)).toISOString().slice(0,10);
const orders=[],history=[];
for(let d=89;d>=0;d--){
 for(const p of products)history.push({date:date(d),product:p.id,price:Math.round(p.price*(1+.07*Math.sin(d/8+p.id)*Math.sin(d/17)))});
 for(let j=0;j<8;j++){
 const i=orders.length,p=products[i%products.length],qty=2+(i*13+d)%39,price=history[history.length-products.length+p.id-1].price;
 const stage=Math.min(d,3);
 orders.push({id:'LK-'+(10001+i),date:date(d),product:p.id,qty,price,total:price*qty,destination:districts[(i*3)%25],status:['Confirmed','Packed','In transit','Delivered'][stage],tracking:['Confirmed','Packed','In transit','Delivered'].slice(0,stage+1).map((status,k)=>({status,date:date(d-k)}))});
 }}
const alerts=products.filter(p=>p.quantity<p.threshold);
const forecast=products.map(p=>({product:p.id,weeklyDemand:Math.round(orders.filter(o=>o.product===p.id&&o.date>=date(27)).reduce((s,o)=>s+o.qty,0)/4)}));
const dataset={sample:true,asOf:date(0),currency:'LKR',districts,products,orders,history,alerts,forecast};

const money=n=>'Rs. '+n.toLocaleString('en-LK')
const sum=(list,key)=>list.reduce((s,p)=>s+p[key],0)
const steps=[Sprout,ShoppingBasket,Warehouse,Store,Truck]
const tabs=['Overview','Inventory','Orders','Distribution','Forecasts','Reports','Alerts','Settings']
const icons=[House,Box,ClipboardList,Truck,ChartColumn,ClipboardList,Bell,Settings]
function Logo(){return <Link className="brand" to="/"><Sprout/> LK Supply</Link>}
function photo(p){
 const i=[18,8,11,5].indexOf(p.id)
 return i<0?<div className="crop placeholder"><Box size={40}/>{p.type}</div>:<div className="crop" style={{backgroundPosition:(i%2*100)+'% '+(i>1?100:0)+'%'}}/>
}
function csv(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([['id,date,product,quantity,unit,district,status,LKR',...orders.map(o=>[o.id,o.date,products[o.product-1].name,o.qty,products[o.product-1].unit,o.destination,o.status,o.total].join(','))].join('\n')],{type:'text/csv'}))
 a.download='LK-Supply-sample.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function Board({toggle,language}){
 const [tab,T]=useState(0),[fold,F]=useState(false),[q,Q]=useState(''),[week,W]=useState(0)
 const match=s=>s.toLowerCase().includes(q.trim().toLowerCase())
 const list=orders.filter(o=>match([o.id,o.destination,products[o.product-1].name,o.status].join(' '))).reverse()
 const days=Array.from({length:7},(_,i)=>{
 const d=date(week*7+6-i)
 return {day:d.slice(5),kg:sum(orders.filter(o=>o.tracking[3]?.date===d&&products[o.product-1].unit==='kg'),'qty')}
 })
 const labels=language?['සාරාංශය','තොග','ඇණවුම්','බෙදාහැරීම','පුරෝකථන','වාර්තා','දැනුම්දීම්','සැකසුම්']:tabs
 return <div className={'board '+(fold?'fold':'')}><aside><Logo/><button aria-label="Toggle menu" onClick={()=>F(!fold)}><Menu/></button>{icons.map((Icon,i)=><button key={i} title={labels[i]} className={tab===i?'active':''} onClick={()=>{T(i);Q('')}}><Icon/><span>{labels[i]}</span></button>)}<Link to="/" title="Storefront"><Store/><span>Storefront</span></Link></aside>
 <main><header><h2>{tab===0&&!language?'Operations overview':labels[tab]}</h2><small>Sample data · {date(0)}</small><button onClick={toggle}><Sun/></button></header>
 {!tab&&<><div className="stats">{[['Stock on hand',sum(products.filter(p=>p.unit==='kg'),'quantity').toLocaleString()+' kg'],['Open orders',orders.filter(o=>o.status!=='Delivered').length],['In transit',sum(orders.filter(o=>o.status==='In transit'&&products[o.product-1].unit==='kg'),'qty')+' kg'],['Low stock',alerts.length+' items']].map(([label,value],i)=><button key={label} onClick={()=>T([1,2,3,6][i])}><small>{label}</small><strong>{value}</strong></button>)}</div>
 <div className="split"><article><header><h3>Weekly deliveries</h3><select aria-label="Week ending" value={week} onChange={e=>W(+e.target.value)}>{Array.from({length:12},(_,i)=><option key={i} value={i}>To {date(i*7)}</option>)}</select></header><p>{sum(days,'kg')} kg delivered</p><ResponsiveContainer width="100%" height={205}><AreaChart data={days}><CartesianGrid vertical={false} strokeDasharray="4 4"/><XAxis dataKey="day"/><YAxis width={42}/><Tooltip/><Area type="monotone" dataKey="kg" stroke="#059669" fill="#34d399" strokeWidth={3} dot/></AreaChart></ResponsiveContainer></article>
 <article><h3>Distribution routes</h3><MapContainer style={{height:178,borderRadius:12,zIndex:0}} center={[7.85,80.72]} zoom={6} scrollWheelZoom={false}><TileLayer attribution="© OpenStreetMap contributors" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"/>{orders.filter(o=>o.status==='In transit').map(o=><Polyline key={o.id} positions={[points[districts.indexOf(products[o.product-1].district)],points[districts.indexOf(o.destination)]]} pathOptions={{color:'#059669'}}/>)}{points.map((p,i)=><CircleMarker key={i} center={p} radius={4} pathOptions={{color:'#064e3b'}}><Popup>{districts[i]}</Popup></CircleMarker>)}</MapContainer><p>Sample connections · district centres</p>{orders.filter(o=>o.status==='In transit').slice(0,1).map(o=><Link className="line" key={o.id} to={'/tracking?id='+o.id}><Truck/>{products[o.product-1].district} → {o.destination}</Link>)}<button onClick={()=>T(3)}>All districts →</button></article></div></>}
 {[1,2,3,4,6].includes(tab)&&<input placeholder="Search by name, district or ID" value={q} onChange={e=>Q(e.target.value)}/>}
 {(tab===0||tab===2)&&<article><h3>{tab?'Orders':'Recent orders'}</h3>{!list.length&&'No matches'}{list.slice(0,tab?720:5).map(o=><Link key={o.id} className="line" to={'/tracking?id='+o.id}><b>{o.id}</b><span>{products[o.product-1].name}</span><span>{o.destination}</span>{money(o.total)}<small>{o.status}</small></Link>)}</article>}
 {[1,4,6].includes(tab)&&<article>{tab===4&&<p>Estimated weekly demand from the last four weeks of sample orders.</p>}{(tab===6?alerts:products).filter(p=>match(p.name+p.district)).map(p=><div className="line" key={p.id}><b>{p.name}</b>{p.district}<small>{tab===4?forecast[p.id-1].weeklyDemand:p.quantity} {p.unit}{tab===4?' / week':p.quantity<100?' · Low stock':' available'}</small></div>)}</article>}
 {tab===3&&<article>{districts.filter(match).map(d=><div className="line" key={d}><MapPin/>{d}<b>{orders.filter(o=>o.destination===d).length} orders</b></div>)}</article>}
 {tab===5&&<article><h3>90-day sales · {money(sum(orders,'total'))}</h3><button onClick={csv}>Export orders CSV</button> <button onClick={()=>window.print()}>Print / PDF</button>{Array.from({length:12},(_,i)=><div key={i} className="line">Week ending {date(i*7)}<b>{money(sum(orders.filter(o=>o.date>=date(7*i+6)&&o.date<=date(i*7)),'total'))}</b></div>)}</article>}
 {tab===7&&<article><button onClick={toggle}>Switch theme</button><p>Sample workspace · No production records</p><Link to="/login">Staff sign in →</Link></article>}
 </main></div>
}

export default function Emerald({user,logout}){
 const {pathname,search}=useLocation()
 const home=pathname==='/',track=pathname==='/tracking',basket=pathname==='/basket'
 const [si,S]=useState(localStorage.lkLanguage==='si'),[dark,D]=useState(localStorage.lkTheme==='dark')
 const [q,Q]=useState(''),[category,C]=useState('All'),[id,I]=useState(new URLSearchParams(search).get('id')||''),[cart,A]=useState(()=>JSON.parse(sessionStorage.lkSample||'[]')),[done,B]=useState(false)
 const toggle=()=>{localStorage.lkTheme=dark?'light':'dark';D(!dark)}
 const t=(a,b)=>si?b:a
 useEffect(()=>{sessionStorage.lkSample=JSON.stringify(cart)},[cart])
 useEffect(()=>{I(new URLSearchParams(search).get('id')||'');B(false)},[search,pathname])
 const order=orders.find(o=>o.id===id.trim().toUpperCase())
 const items=home?[18,8,11,5].map(i=>products[i-1]):products.filter(p=>(category==='All'||p.type===category)&&(p.name+' '+p.district).toLowerCase().includes(q.trim().toLowerCase()))
 return <div className={'emerald '+(dark?'night':'')}>{pathname==='/operations'?<Board toggle={toggle} language={si}/>:<>
 {home&&<div className="seed"><Sprout size={66}/>LK Supply</div>}
 <nav><Logo/><Link to="/">{t('Home','මුල් පිටුව')}</Link><Link to="/market">{t('Marketplace','වෙළඳපොළ')}</Link><Link to="/tracking">{t('Track order','ඇණවුම සොයන්න')}</Link><Link to="/operations">{t('Dashboard','පාලක පුවරුව')}</Link>
 <button onClick={()=>{localStorage.lkLanguage=si?'en':'si';S(!si)}}>{si?'EN':'සිංහල'}</button><button aria-label="Theme" onClick={toggle}><Sun/></button><Link to="/basket"><ShoppingCart/>{cart.length}</Link><Link className="pill" to={user?'/account':'/login'}>{user?user.name:t('Sign in','පිවිසෙන්න')}</Link></nav>
 {home&&<><section className="hero"><h1>{t('From farm','ගොවිපළෙන්')}<br/>{t('to ','')}<em>{t('future.','අනාගතයට.')}</em></h1><p>{t('Find fresh produce and follow your delivery across Sri Lanka.','නැවුම් අස්වැන්න සොයන්න. ඔබේ ඇණවුම නිරීක්ෂණය කරන්න.')}</p><Link className="mint" to="/market">{t('Explore marketplace','වෙළඳපොළට')} <ArrowRight/></Link><Link className="glass" to="/tracking"><MapPin/>{t('Track order','ඇණවුම සොයන්න')}</Link></section>
 <section className="journey">{steps.map((Icon,i)=><div key={i}><Icon style={{animationDelay:i*1.6+'s'}}/>{t(['Farm','Collection','Distribution','Retail','Delivery'][i],['ගොවිපළ','එකතු කිරීම','බෙදාහැරීම','වෙළඳසැල','බෙදාදීම'][i])}</div>)}</section></>}
 <main><header><h2>{track?t('Track order','ඇණවුම සොයන්න'):basket?t('Your basket','ඔබේ කූඩය'):home?t('Fresh this week.','නැවුම් අස්වැන්න'):pathname==='/account'?'Profile':t('Marketplace','වෙළඳපොළ')}</h2>{pathname!=='/account'&&<small>{t('Sample data','ආදර්ශ දත්ත')}</small>}{home&&<Link to="/market">View all →</Link>}</header>
 {pathname==='/account'?<article>{user?<><h3>{user.name}</h3><p>{user.role}</p><button className="mint" onClick={logout}>Sign out</button><Link to="/marketplace">Connected marketplace →</Link>{['ADMIN','MANAGER'].includes(user.role)&&<p><Link to="/dashboard">Staff dashboard →</Link></p>}</>:<Link to="/login">Sign in</Link>}</article>:track?<article><p>Enter a sample order number, for example <button onClick={()=>I('LK-10712')}>LK-10712</button></p><input aria-label="Order number" value={id} placeholder="LK-10712" onChange={e=>I(e.target.value)}/>{order?<><h3>{products[order.product-1].name} → {order.destination}</h3>{order.tracking.map(s=><div className="line" key={s.status}><Truck/>{s.status}<b>{s.date}</b></div>)}</>:id&&'No matching sample order.'}</article>:basket?<article>{cart.map((i,index)=><div className="line" key={index}>{products[i-1].name} · 1 {products[i-1].unit} {money(products[i-1].price)}<button onClick={()=>A(cart.filter((_,j)=>j!==index))}>Remove</button></div>)}{cart.length?<><h3>Total {money(cart.reduce((s,i)=>s+products[i-1].price,0))}</h3><button className="mint" onClick={()=>{A([]);B(true)}}>Simulate checkout</button></>:done?'Simulation complete. No payment or delivery was requested.':<Link to="/market">Browse products →</Link>}</article>:<>
 {!home&&<><input value={q} onChange={e=>Q(e.target.value)} placeholder="Search product or district"/><select aria-label="Category" value={category} onChange={e=>C(e.target.value)}>{['All',...Object.keys(CATEGORIES)].map(c=><option key={c}>{c}</option>)}</select></>}
 <section className="goods">{items.map(p=><article key={p.id}>{photo(p)}<div><h3>{p.name}</h3><button disabled={cart.filter(i=>i===p.id).length>=p.quantity} onClick={()=>A([...cart,p.id])}>+ {t('Add','එකතු කරන්න')}</button><p>{p.district}</p><b>{money(p.price)} / {p.unit}</b>{!home&&<details><summary>Stock & price trend</summary>{p.quantity} {p.unit} available · 90 days<svg viewBox="0 0 89 20"><polyline stroke="#059669" fill="none" points={history.filter(h=>h.product===p.id).map((h,i)=>i+','+(10-100*(h.price/p.price-1))).join(' ')}/></svg></details>}</div></article>)}</section>{!items.length&&'No matching products.'}</>}
 </main><footer><Logo/><Link to="/operations">Sample dashboard</Link><Link to="/marketplace">Connected marketplace</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></footer></>}</div>
}
