'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import gsap from 'gsap';
const captions:Record<string,string[]>={
 'social':['Campaign post','Story set','Carousel','Launch visual','Motion concept','Editorial post','Product story','Social grid','Announcement','Lifestyle post','Seasonal story','Feed concept','Promo design','Typography post','Content series','Digital campaign'],
 'logo':['Wordmark','Monogram','Brand mark','Symbol study','Letterform','Logo grid','Initials','Icon system','Signature','Modern serif','Brand stamp','Typographic mark','Emblem','Logo variation','Visual mark','Identity symbol'],
 'brand':['Color palette','Business card','Brand pattern','Identity system','Brand guidelines','Packaging concept','Stationery','Visual direction','Letterhead','Brand application','Typography system','Color study','Brand collateral','Design language','Texture study','Identity detail'],
 'print':['Flyer','Poster','Brochure','Editorial spread','Book cover','Catalog','Foldout','Business stationery','Event poster','Print campaign','Publication','Invitation','Magazine cover','Art print','Layout study','Print collateral']
};
type Media={id:string;url:string;kind:'image'|'video'|'demo';caption:string;tile_size:string;position?:number};
const tileSizes:Record<string,[number,number]>={S:[230,185],M:[330,255],L:[435,325],portrait:[280,370],landscape:[440,260]};
const variants=['portrait','landscape','M','S','L','portrait','M','landscape','S','M','L','portrait','landscape','M','S','L'];
function demoMedia(project:any):Media[]{const text=`${project.category||project.title}`.toLowerCase();const k=text.includes('social')?'social':text.includes('logo')?'logo':text.includes('print')?'print':'brand';return captions[k].map((caption,i)=>({id:`demo-${i}`,url:'',kind:'demo',caption,tile_size:variants[i]}))}
const wrap=(v:number,period:number)=>((v%period)+period)%period;
export default function Gallery({project,media}:{project:any;media:Media[]}){
 const items=useMemo(()=>media.length?media:demoMedia(project),[media,project]);const demo=!media.length;
 const router=useRouter();const [view,setView]=useState<number|null>(null);const stage=useRef<HTMLDivElement>(null);const viewport=useRef<HTMLDivElement>(null);
 const state=useRef({x:0,y:0,active:false,startX:0,startY:0,originX:0,originY:0,moved:false,vx:0,vy:0,lastX:0,lastY:0});const inertia=useRef<gsap.core.Tween|null>(null);const didDrag=useRef(false);
 const W=1600,H=1610;const update=()=>{if(!stage.current)return;stage.current.style.transform=`translate3d(${wrap(state.current.x,W)-W}px,${wrap(state.current.y,H)-H}px,0)`};
 useEffect(()=>{update();const anim=gsap.fromTo('.gallery-tile',{scale:.92,opacity:0},{scale:1,opacity:1,duration:.5,stagger:{each:.008,from:'random'},ease:'power2.out'});return()=>{anim.kill();inertia.current?.kill()}},[]);
 useEffect(()=>{const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape'){if(view!==null)setView(null);else router.push('/work')}if(view!==null&&e.key==='ArrowRight')setView((view+1)%items.length);if(view!==null&&e.key==='ArrowLeft')setView((view+items.length-1)%items.length)};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey)},[view,items.length,router]);
 const down=(e:React.PointerEvent<HTMLDivElement>)=>{if(view!==null||(e.target as HTMLElement).closest('.gallery-close'))return;inertia.current?.kill();const s=state.current;s.active=true;s.startX=e.clientX;s.startY=e.clientY;s.lastX=e.clientX;s.lastY=e.clientY;s.originX=s.x;s.originY=s.y;s.moved=false;s.vx=0;s.vy=0;didDrag.current=false;};
 const move=(e:React.PointerEvent<HTMLDivElement>)=>{const s=state.current;if(!s.active)return;const dx=e.clientX-s.startX,dy=e.clientY-s.startY;if(Math.hypot(dx,dy)>7){s.moved=true;didDrag.current=true;(e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId)}s.vx=e.clientX-s.lastX;s.vy=e.clientY-s.lastY;s.lastX=e.clientX;s.lastY=e.clientY;s.x=s.originX+dx;s.y=s.originY+dy;update()};
 const up=(e:React.PointerEvent<HTMLDivElement>)=>{const s=state.current;if(!s.active)return;s.active=false;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);if(s.moved){inertia.current=gsap.to(s,{x:s.x+s.vx*9,y:s.y+s.vy*9,duration:.75,ease:'power3.out',onUpdate:update})}};
 const wheel=(e:React.WheelEvent<HTMLDivElement>)=>{if(view!==null)return;inertia.current?.kill();state.current.x-=e.deltaX+(e.shiftKey?e.deltaY:0);state.current.y-=e.shiftKey?0:e.deltaY;update()};
 const tileNodes=[] as React.ReactNode[];
 for(let gy=0;gy<3;gy++)for(let gx=0;gx<3;gx++)for(let i=0;i<items.length;i++){
  const m=items[i],dim=tileSizes[m.tile_size]||tileSizes.M,row=Math.floor(i/4),col=i%4;const x=gx*W+col*395+(row%2)*65+10,y=gy*H+row*390+(col%2)*45+10;
  tileNodes.push(<button className="gallery-tile" key={`${gx}-${gy}-${m.id}`} type="button" style={{left:x,top:y,width:dim[0],height:dim[1]}} onClick={()=>{if(!didDrag.current)setView(i)}} aria-label={`View ${m.caption||project.title}`}>
   {m.kind==='demo'?<div className={`demo-card demo-card-${i%8}`}><span className="demo-shape"/><span className="demo-index">HN / {String(i+1).padStart(2,'0')}</span><span className="demo-word">{m.caption}</span></div>:m.kind==='video'?<video src={m.url} autoPlay muted playsInline loop preload="metadata"/>:<Image src={m.url} alt={m.caption||project.title} fill sizes="(max-width:700px) 300px, 440px" style={{objectFit:'cover'}} unoptimized={m.url.startsWith('http')}/>}
   <span className="tile-caption">{m.caption}</span>
  </button>);
 }
 return <div className="gallery-overlay" role="region" aria-label={`${project.title} gallery`}><div className="gallery-viewport" ref={viewport} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onWheel={wheel}><div className="gallery-stage" ref={stage}>{tileNodes}</div></div><h1 className="gallery-heading">{project.title}</h1><Link href="/work" className="gallery-close" aria-label="Close gallery">✕</Link>{view!==null&&<div role="dialog" aria-modal="true" aria-label="Media preview" className="gallery-lightbox"><button aria-label="Close lightbox" className="lightbox-close" onClick={()=>setView(null)}>✕</button><div className="lightbox-image">{items[view].kind==='demo'?<div className={`demo-card demo-card-${view%8}`}><span className="demo-shape"/><span className="demo-word">{items[view].caption}</span></div>:items[view].kind==='video'?<video src={items[view].url} controls autoPlay style={{width:'100%',height:'100%',objectFit:'contain'}}/>:<Image src={items[view].url} alt={items[view].caption} fill style={{objectFit:'contain'}} unoptimized={items[view].url.startsWith('http')}/>}</div><div className="lightbox-controls"><button aria-label="Previous" onClick={()=>setView((view-1+items.length)%items.length)}>←</button><span>{items[view].caption} · {view+1}/{items.length}</span><button aria-label="Next" onClick={()=>setView((view+1)%items.length)}>→</button></div></div>}</div>
}
