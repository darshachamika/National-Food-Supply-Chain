import React,{useState} from 'react'
import {Link,NavLink,useLocation,useSearchParams} from 'react-router-dom'
import {Menu,X,Globe,Moon,Sun,UserRound,ShoppingCart,ChevronDown,Sprout,Truck,Box,Check,ClipboardList,MapPin,ArrowUpRight,Mail,ChartColumn,ShoppingBasket} from 'lucide-react'
import {MapContainer,TileLayer,Polyline,CircleMarker,Tooltip} from 'react-leaflet'
import './journey.css'

const pages=[['/marketplace','Buy Seeds','බීජ මිලදී ගන්න'],['/tracking','Track Order','ඇණවුම සොයන්න'],['/about','About','අප ගැන'],['/services','Services','සේවා'],['/contact','Contact','සම්බන්ධ වන්න']]
export function Links({si,language,dark,toggle,user,seeds,count}){
 const [open,setOpen]=useState('')
 const root=React.useRef(null)
 const trigger=React.useRef(null)
 const current=useLocation()
 const t=(en,s)=>si?s:en
 const primary=[['/','Home','මුල් පිටුව'],['/market','Marketplace','වෙළඳපොළ'],...pages.slice(0,2)]
 const secondary=[['/operations','Dashboard','පාලක පුවරුව'],...pages.slice(2)]
 React.useEffect(()=>setOpen(''),[current])
 React.useEffect(()=>{
   if(!open)return
   function close(e){if(!root.current?.contains(e.target))setOpen('')}
   function escape(e){if(e.key==='Escape'){setOpen('');trigger.current?.focus()}}
   const resize=()=>setOpen('')
   document.addEventListener('pointerdown',close)
   document.addEventListener('keydown',escape)
   window.addEventListener('resize',resize)
   return ()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',escape);window.removeEventListener('resize',resize)}
 },[open])
 const link=([path,en,s])=><NavLink end key={path} to={path} onClick={()=>setOpen('')}>{t(en,s)}</NavLink>
 const button=(name,content)=><button aria-expanded={open===name} aria-controls={'lk-'+name} aria-label={name==='menu'?t('Navigation menu','මෙනුව'):undefined} onClick={e=>{trigger.current=e.currentTarget;setOpen(open===name?'':name)}}>{content}</button>
 const tools=<><button onClick={language} title={si?'English':'සිංහල'}><Globe size={17}/>{si?'EN':'සිංහල'}</button><button onClick={toggle} aria-label={dark?'Light mode':'Dark mode'}>{dark?<Sun size={19}/>:<Moon size={19}/>}</button></>
 const cart=t(seeds?'Seed cart':'Sample basket',seeds?'බීජ කරත්තය':'ආදර්ශ කූඩය')
 return <nav className="lkbar" aria-label="Main navigation" ref={root} onBlur={e=>{if(e.relatedTarget&&!root.current.contains(e.relatedTarget))setOpen('')}}>
 <Link className="lklogo" to="/"><Sprout/>LK Supply</Link>
 <div className="lkprimary">{primary.map(link)}
 <div className="lkmore">{button('more',<>{t('More','තවත්')}<ChevronDown size={15}/></>)}
 <div id="lk-more" hidden={open!=='more'}>{secondary.map(link)}</div></div></div>
 <div className="lktools">{tools}</div>
 <Link className="lkcart" to={seeds?'/cart':'/basket'} aria-label={cart+' '+count} title={cart}><ShoppingCart size={21}/><span>{count>99?'99+':count}</span></Link>
 <Link className="lkaccount" to={user?'/account':'/login'} aria-label={user?.name||t('Sign in','පිවිසෙන්න')}><UserRound size={17}/><span>{user?.name||t('Sign in','පිවිසෙන්න')}</span></Link>
 <div className="lkmenu">{button('menu',open==='menu'?<X/>:<Menu/>)}
 <div id="lk-menu" hidden={open!=='menu'}>{[...primary,...secondary].map(link)}<div>{tools}</div></div></div>
 </nav>
}
export function End(){
 return <footer className="endcap"><section><Link className="brand" to="/"><Sprout/> LK Supply</Link><p>From farm to future.</p><Link to="/tracking">Track an order <ArrowUpRight size={16}/></Link></section>
 {Object.entries({Market:[['/market','Fresh produce'],pages[0],['/cart','Seed cart']],Explore:[pages[2],pages[3],['/operations','Operations dashboard']],Help:[pages[4],['/account','My account'],['/login','Sign in']]}).map(([title,links])=><section key={title}><b>{title}</b>{links.map(([path,label])=><Link key={path} to={path}>{label}</Link>)}</section>)}
 <div>© {new Date().getFullYear()} LK Supply · Independent project<Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><button onClick={()=>window.scrollTo(0,0)}>Back to top ↑</button></div></footer>
}
export function Tracking({orders,products,points,districts,photo}){
 const [params,set]=useSearchParams()
 const id=(params.get('id')||'LK-10704').trim().toUpperCase()
 const order=orders.find(o=>o.id===id)
 const p=order&&products[order.product-1]
 const route=order&&[p.district,order.destination].map(d=>points[districts.indexOf(d)])
 const icons=[ClipboardList,Box,Truck,Check]
 return <main className="trace">
 <section className="banner"><span>LK SUPPLY　 /　 SAMPLE ORDERS</span><h1>Track your order</h1>
 <form key={id} onSubmit={e=>{e.preventDefault();set({id:e.currentTarget.elements.code.value.trim().toUpperCase()})}}><input aria-label="Order number" name="code" placeholder="Enter order number" defaultValue={id} required maxLength={32}/><button>Track order →</button></form>
 <div>Try a sample　{['LK-10720','LK-10704','LK-10696'].map(code=><button key={code} onClick={()=>set({id:code})}>{code}</button>)}</div></section>
 {!order?<article role="alert">No matching order. Check the number or choose a sample above.</article>:<div className="routegrid" key={id}>
 <article aria-live="polite"><header><h3>{order.id}</h3><small>{order.status}</small></header>
 <div className="cargo">{photo(p)}<div><b>{p.name}</b><p>{order.qty} {p.unit} · Rs. {order.total.toLocaleString('en-LK')}</p></div></div>
 <ol>{['Confirmed','Packed','In transit','Delivered'].map((label,i)=>{
 const event=order.tracking[i],Icon=icons[i]
 return <li key={label} className={event?'reached':''} aria-current={order.status===label?'step':undefined}><Icon/><div><b>{label}</b><p>{[p.district+' · Order received','Prepared for dispatch','To '+order.destination,order.destination][i]}</p></div><time>{event?new Date(event.date+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short'}):'Pending'}</time></li>
 })}</ol></article>
 <article><header><MapPin/><h3>{p.district} → {order.destination}</h3></header>
 <MapContainer className="journeyMap" bounds={route} boundsOptions={{padding:[38,38],maxZoom:10}} scrollWheelZoom={false}>
 <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap contributors"/>
 <Polyline positions={route} pathOptions={{weight:4,color:'#047857',dashArray:'9 8',className:order.status==='In transit'?'moving':''}}/>
 {route.map((pos,i)=><CircleMarker key={i} center={pos} radius={9} pathOptions={{weight:3,color:'white',fillColor:'#047857',fillOpacity:1}}><Tooltip permanent direction={i?'bottom':'top'}>{i?order.destination:p.district}</Tooltip></CircleMarker>)}</MapContainer>
 <p>Illustrative link between district centres. No live GPS data.</p><Link to="/contact">Need help with an order? →</Link></article></div>}
 </main>
}
const services=[
 [ShoppingBasket,'Fresh produce','Compare sample prices in rupees and explore 90 days of price history.','/market'],
 [Sprout,'Seeds & supplies','Sign in to browse the connected seed, plant and fertilizer catalogue.','/marketplace'],
 [Truck,'Order tracking','Follow a sample order from confirmation to delivery.','/tracking'],
 [ChartColumn,'Operations','Review stock alerts, weekly demand and orders across 25 districts.','/operations']
]
export function Info({path}){
 const about=path==='/about',contact=path==='/contact'
 return <main className="trace"><section className="banner"><span>LK SUPPLY　 /　 SRI LANKA</span><h1>{about?'About LK Supply':contact?'How can we help?':'Our services'}</h1><p>{about?'An independent project exploring how food moves from Sri Lankan farms to local markets.':contact?'Find an order, get help signing in or write to the team.':'Choose a task to get started.'}</p></section>
 {contact?<div className="routegrid"><article><Mail/><h3>Contact the team</h3><p>support@lksupply.lk</p><form onSubmit={e=>{e.preventDefault();const f=new FormData(e.target);window.location.href='mailto:support@lksupply.lk?subject='+encodeURIComponent(f.get('topic'))+'&body='+encodeURIComponent(f.get('message'))}}>
 <select aria-label="Topic" name="topic"><option>Order tracking</option><option>Account help</option><option>Marketplace</option><option>Feedback</option></select>
 <textarea placeholder="Describe your question. Please leave out passwords." aria-label="Message" name="message" maxLength={900} required/><button className="mint">Open email app ↗</button></form></article>
 <article><h3>Quick answers</h3>{[['Where is my order?','Select a sample ID to see its last recorded stage.','/tracking'],['How do I sign in?','Use your username and password. New customers can create an account.','/login'],['Does checkout place a real order?','The sample basket simulates checkout without payment or shipment.','/basket']].map(([title,body,url])=><details key={title}><summary>{title}</summary><p>{body}</p><Link to={url}>Open page →</Link></details>)}</article></div>:
 <>{about&&<article><h3>What you can explore</h3><p>Follow crops through a market, compare weekly demand and see how shortages affect stock planning. The public dashboard uses 720 fictional orders. Customer accounts and the connected catalogue are separate from this sample data.</p></article>}
 <div className="routegrid">{services.map(([Icon,title,body,url])=><Link to={url} key={url}><article><Icon/><h3>{title} ↗</h3><p>{body}</p></article></Link>)}</div></>}
 </main>
}