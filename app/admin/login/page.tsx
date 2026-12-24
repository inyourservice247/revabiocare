'use client'
import {useState} from 'react'
export default function Login(){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false)
 async function submit(e:React.FormEvent<HTMLFormElement>){
 e.preventDefault();setBusy(true);setError('')
 try{const res=await fetch('/api/admin/login',{method:'POST',body:new FormData(e.currentTarget)})
 if(res.ok){location.replace('/admin');return}
 setError('Invalid credentials or too many attempts.')}catch{setError('Connection failed. Please try again.')}finally{setBusy(false)}
 }
 return <div className="rb"><main id="login"><div className="art"><div><p className="k">Reva Biocare / Administration</p><h1>Enquiries &amp;<br/>catalogue management</h1></div></div>
 <form className="auth" onSubmit={submit}><img src="/admin-logo.svg" alt="Reva Biocare"/><h1>Admin sign in</h1>
 <label htmlFor="user">Username</label><input id="user" name="username" autoComplete="username" required/>
 <label htmlFor="pass">Password</label><input id="pass" name="password" type="password" autoComplete="current-password" required/>
 <button className="gold" disabled={busy}>{busy?'Signing in…':'Sign in →'}</button>{error&&<p role="alert" className="error">{error}</p>}</form></main></div>
}
