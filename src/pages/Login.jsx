import React,{useState} from 'react'
import {Link,useLocation,useNavigate} from 'react-router-dom'
import {Sprout,UserRound,LockKeyhole,Eye,EyeOff,ArrowRight,ArrowLeft,LoaderCircle} from 'lucide-react'
import api from '../api/axios'
import './access.css'

export default function Login({setUser}){
 const signup=useLocation().pathname==='/signup'
 const navigate=useNavigate()
 const [show,toggle]=useState(false)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 const [slow,setSlow]=useState(false)
 async function submit(e){
   e.preventDefault()
   if(busy)return
   const form=new FormData(e.currentTarget)
   const username=form.get('username').trim(),password=form.get('password')
   setError('')
   if(!username)return setError('Enter your username.')
   if(signup&&password!==form.get('confirm'))return setError('The two passwords don’t match.')
   if(new TextEncoder().encode(password).length>72)return setError('Use a password of 72 bytes or fewer.')
   setBusy(true)
   let created=false, signedIn=false
   const timer=setTimeout(()=>setSlow(true),6000)
   try{
     if(signup){
       const res=await api.post('/auth/register',{username,password})
       if(res.status!==201)throw Error()
       created=true
     }
     const login=await api.post('/auth/login',{username,password})
     if(!login.data?.name)throw Error()
     signedIn=true
     const {data}=await api.get('/auth/me')
     if(!data?.username||data.username!==login.data.name)throw Error()
     setUser(data)
     navigate(['ADMIN','MANAGER'].includes(data.role)?'/dashboard':'/account',{replace:true})
   }catch(err){
     const s=err.response?.status
     setError((created?'Your account was created. Switch to Sign in to retry. ':'')+
       (signedIn?'The browser could not confirm your session. Allow cookies and try again.':
        s===409?'That username is unavailable. Choose another or sign in.':
        s===401?'Username or password is incorrect.':
        s===400?'Check your username and password format.':
        s===403?'Session check failed. Refresh and try again.':
        s===429?'Too many attempts. Please wait before trying again.':
        'The account service is unavailable. Please try again shortly.'))
   }finally{clearTimeout(timer);setSlow(false);setBusy(false)}
 }
 return <main className="access">
  <section className="access-photo">
   <Link to="/"><Sprout size={34}/> LK Supply</Link>
   <div><p>SRI LANKA  /  LK SUPPLY</p><h1>From farm<br/>to <span>future.</span></h1></div>
  </section>
  <section className="access-pane">
   <div className="access-form">
    <Link to="/" className="access-back"><ArrowLeft size={16}/> Back to market</Link>
    <h2>{signup?'Create account':'Welcome back'}</h2>
    <p>{signup?'Create a customer account for LK Supply.':'Sign in to your LK Supply account.'}</p>
    <nav aria-label="Account access">{[['/login','Sign in'],['/signup','Create account']].map(([url,label])=><Link key={url} aria-current={(url==='/signup')===signup?'page':undefined} to={url}>{label}</Link>)}</nav>
    <form onSubmit={submit}>
     <label htmlFor="username">Username</label>
     <div className="access-field"><UserRound/><input id="username" name="username" required autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="Your username" pattern={signup?'[a-zA-Z0-9._\\-]{3,32}':undefined} title={signup?'Use 3–32 letters, numbers, dots, underscores or hyphens':undefined}/></div>
     {signup&&<small>3–32 letters, numbers, dots, underscores or hyphens.</small>}
     <label htmlFor="password">Password</label>
     <div className="access-field"><LockKeyhole/><input id="password" name="password" type={show?'text':'password'} required minLength={signup?10:1} autoComplete={signup?'new-password':'current-password'} placeholder={signup?'At least 10 characters':'Your password'}/><button type="button" onClick={()=>toggle(!show)} aria-label={show?'Hide password':'Show password'}>{show?<EyeOff/>:<Eye/>}</button></div>
     {signup&&<><label htmlFor="confirm">Confirm password</label><div className="access-field"><LockKeyhole/><input id="confirm" name="confirm" type={show?'text':'password'} required autoComplete="new-password" placeholder="Repeat your password"/></div></>}
     {error&&<div role="alert">{error}</div>}
     <button className="access-submit" disabled={busy}>{busy?<><LoaderCircle className="animate-spin"/>Connecting…</>:<>{signup?'Create account':'Sign in'}<ArrowRight/></>}</button>
     {slow&&<p role="status">The server is waking up. This may take a minute.</p>}
    </form>
    <Link className="access-guest" to="/operations">Explore the sample dashboard →</Link>
   </div>
  </section>
 </main>
}
