'use client';
import Link from 'next/link';
import { useState,useEffect,useRef } from 'react';
const slides=[["Reva Biocare", "A clearer path from requirement to commercial discussion.", "Your Trusted Sourcing Partner in Pharmaceuticals, Nutraceuticals, Amino Acids and more. Tell us your requirements."], ["Pharmaceuticals & veterinary", "Human & veterinary<br>pharmaceuticals.", "Active pharmaceutical ingredients, excipients, coated pellets and granules for direct compression."], ["Nutrition & wellness", "Amino acids &<br>nutraceuticals.", "Amino acids, protein derivatives, vitamins, coenzymes and specialty lipids for supplements and sports nutrition."], ["Food & botanicals", "Food ingredients &<br>botanical extracts.", "Herbal extracts, essential oils, enzymes, sweeteners, colours and flavours for food and beverages."], ["Agriculture & specialty chemicals", "Agrochemicals &<br>specialty ingredients.", "Agricultural inputs, preservatives and functional ingredients. Ask us to source materials beyond our listed range."]];
export default function HomeSlider(){
 const [index,setIndex]=useState(0);
 const [playing,setPlaying]=useState(false);
 const touch=useRef([0,0]);
 function choose(i:number){setPlaying(false);setIndex((i+slides.length)%slides.length)}
 useEffect(()=>{setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)},[]);
 useEffect(()=>{
  if(!playing)return;
  const timer=setInterval(()=>{if(!document.hidden)setIndex(i=>(i+1)%slides.length)},6000);
  return ()=>clearInterval(timer);
 },[playing]);
 return <section className="hero show" aria-label="Product ranges" aria-roledescription="carousel"
 onTouchStart={e=>{touch.current=[e.touches[0].clientX,e.touches[0].clientY]}}
 onTouchEnd={e=>{const dx=touch.current[0]-e.changedTouches[0].clientX;if(Math.abs(dx)>Math.max(50,Math.abs(touch.current[1]-e.changedTouches[0].clientY)))choose(index+Math.sign(dx))}}
 onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft')choose(index+(e.key==='ArrowRight'?1:-1))}}>
 <div className="photo">{slides.map(([label],i)=><img key={label} className={i===index?'active':''} src={'/home/'+i+'.webp'} alt="" fetchPriority={i===0?'high':'low'}/>)}</div>
 <div className="shell">
 <div id="copy" style={{display:'grid'}}>{slides.map(([label,title,description],i)=>
 <div key={label} aria-hidden={i!==index} style={{gridArea:'1 / 1',minWidth:0,visibility:i===index?'visible':'hidden'}}>
 {i===index?<h1 className={i===0?'intro':''} dangerouslySetInnerHTML={{__html:title}}/>:<div className={'measure-title '+(i===0?'intro':'')} dangerouslySetInnerHTML={{__html:title}}/>}
 <p className="lede">{description}</p></div>)}</div>
 <div className="hero-actions"><Link className="button" href="/contact">Send a Requirement</Link><Link className="button button-secondary" href="/products">Explore Products</Link></div>
 <div className="ctrl">
 {[-1,1].map(d=><button key={d} className="arrow" aria-label={d===1?'Next slide':'Previous slide'} onClick={()=>choose(index+d)}><svg viewBox="0 0 24 24"><path d={d===1?'M3 12h18m-7-7 7 7-7 7':'M21 12H3m7-7-7 7 7 7'}/></svg></button>)}
 <div className="dots">{slides.map(([label],i)=><button key={label} aria-label={label} aria-pressed={index===i} onClick={()=>choose(i)}/>)}</div>
 <button id="play" aria-label={playing?'Pause slideshow':'Play slideshow'} onClick={()=>setPlaying(!playing)}><svg viewBox="0 0 24 24"><path d={playing?'M9 5V19M15 5V19':'M7 4V20L20 12Z'}/></svg></button>
 </div></div></section>
}