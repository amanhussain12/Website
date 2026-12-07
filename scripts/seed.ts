import {config} from 'dotenv';
config({path:'.env.local'});
import {createClient} from '@supabase/supabase-js';

const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
if(!url||!key)throw new Error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local');
const db=createClient(url,key,{auth:{persistSession:false}});
async function upsert(table:string, rows:Record<string,unknown>[], onConflict='id'){
 const {error}=await db.from(table).upsert(rows,{onConflict});
 if(error)throw new Error(`${table}: ${error.message}`);
 console.log(`Seeded ${table}: ${rows.length}`);
}
const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const services:[string,string[]][]=[
 ['Social Media Design',['Eye-catching posts and stories tailored for each platform','Consistent themes to match your brand’s personality','Optimized sizes and layouts for all screen types','Creative campaigns to increase engagement']],
 ['Logo Design',['Unique concepts that reflect your brand vision','Versatile formats for print, web, and social media','Balanced typography and iconography','Clean, timeless designs that stand out']],
 ['Branding & Visual Design',['Cohesive color palettes and style guides','Custom patterns, icons, and brand assets','Consistency across all digital and print materials','Brand storytelling through visual design']],
 ['Photo Manipulation & Composite Editing',['Seamless blending of multiple images','Creative scene building and surreal effects','High-quality retouching for realism','Precise color matching and lighting adjustments']],
 ['Product Photo Editing & Retouching',['Clean background removal for e-commerce','Color correction and exposure balancing','Sharp, high-resolution output for print and web','Dust, scratch, and blemish removal']],
 ['Twitch or Streaming Layout',['Custom overlays, panels, and alerts designed to match your brand','Stream-ready graphics optimized for clarity and engagement','Unique layouts that enhance viewer experience and keep streams professional','Consistent branding across all elements: starting soon, BRB, offline screens']],
 ['Social Media Management',['Custom visual content creation for Facebook & Instagram','Content scheduling and publishing using platform-native tools','Brand consistency maintenance across all social platforms','Consistent branding across all elements']],
 ['Custom Design Requests',['Unique solutions crafted for your specific needs','Flexible design services beyond the listed categories','Collaboration to bring your creative ideas to life','Open to experimenting with new tools, styles, and formats']],
];
const testimonials:[string,string,string][]=[
 ['David Wilson','Social Media Manager','Huzaifa designed a full set of Instagram posts for my brand, and the results were incredible. The designs instantly grabbed attention and helped boost engagement on my page.'],
 ['Ali Khan','Marketing Head','Huzaifa designed our social media posts for a clothing campaign, and the response was amazing. The designs truly captured our brand’s vibe and helped us connect better with our audience.'],
 ['Emma Parker','Entrepreneur','Working with Huzaifa was super easy. He understood my ideas, added his own creativity, and delivered designs that exceeded my expectations.'],
 ['Hira Sheikh','Founder','We needed professional product photo editing for our brand, and Huzaifa delivered top-notch results. The pictures looked clean, attractive, and ready for e-commerce platforms.'],
 ['Adeel Rahman','Founder','Huzaifa created a complete visual identity for my brand. From the logo to the overall design style, everything felt cohesive, professional, and perfectly aligned with my business vision.'],
];
async function main(){
 await upsert('site_settings',[{id:'main',site_name:'Huzaifa Nawaz',logo_text:'HUZAIFA®',availability_text:'Open for collaborations and new projects.',seo_title:'Huzaifa Nawaz | Graphic Designer',seo_description:'Brand identity, editorial, print and digital graphic design by Huzaifa Nawaz.',accent_color:'#19c6bf',preloader_enabled:true,preloader_text:'Hello, Welcome to my Portfolio',preloader_background:'#1e1e1e',preloader_silhouette_image:'/images/huzaifa-silhouette.png'}]);
 await upsert('hero',[{id:'main',small_name:'HUZAIFA NAWAZ',left_word:'GRAPHIC',right_word:'DESIGNER',description:"I'm Huzaifa, a graphic designer turning complex ideas into clear identities, thoughtful layouts and impactful visuals.",cta_label:'Explore My Work ↗',tags:['Brand Identity','Editorial','Print','Digital'],cutout_image:'/images/huzaifa-cutout.png',background_image:'/images/hero-smoke.webp',bold_headline:'GRAPHIC DESIGNER',bold_description:'Graphic designer turning complex ideas into clear identities, thoughtful layouts and impactful visuals.',bold_location:'Based in Karachi, Pakistan, working with clients worldwide.',bold_origin:'From Pakistan with Love',bold_cta:"Let's Work Together!"}]);
 await upsert('about',[{id:'main',heading:'About me',story:"Hi, I'm Huzaifa Nawaz — a creative graphic designer specializing in social media, branding, and visual design. I transform ideas into impactful visuals that connect with audiences. My work blends creativity, strategy, and a touch of boldness to make brands stand out.",portrait:'/images/huzaifa-cutout.png',services_intro:'I design visuals that tell your story, build your brand, and inspire action — blending creativity, precision, and a touch of wow.'}]);
 await upsert('services',services.map(([title,bullets],i)=>({id:id(100+i),title,bullets,position:i+1,visible:true})));
 // These three statistics are explicitly UNVERIFIED placeholders from the brief.
 await upsert('stats',[['Years of Experience',3,'+'],['Completed Projects',150,'+'],['Clients Worldwide',50,'+']].map(([label,number,suffix],i)=>({id:id(200+i),label,number,suffix,position:i+1,visible:false})));
 await upsert('projects',[['Social Media','social-media'],['Logo Design','logo-design'],['Branding & Visuals Design','branding-visuals-design'],['Print Media','print-media']].map(([title,slug],i)=>({id:id(300+i),title,slug,description:'Selected work and visual explorations.',category:title,position:i+1,featured:true,published:true})));
 await upsert('testimonials',testimonials.map(([name,role,quote],i)=>({id:id(400+i),name,role,quote,position:i+1,visible:true})));
 await upsert('contact_info',[{id:'main',email:'huzaifanawaz0905@gmail.com',phone:'+92 335 2429352',whatsapp:'https://wa.me/message/XJQLPLI5UBKRM1',linkedin:'https://www.linkedin.com/in/huzaifa-dzynz-05b7b7248/',facebook:'https://www.facebook.com/huzaifadzynz2023',instagram:'https://www.instagram.com/huzaifadzynz2023/',behance:'https://www.behance.net/huzaifadzynz',dribbble:'https://dribbble.com/huzaifadzynz',location:'Karachi, Pakistan'}]);
 console.log('Done. Project galleries intentionally empty. Never seed fake gallery images.');
}
main().catch(e=>{console.error(e);process.exit(1)});
