import 'server-only';
import {cookies} from 'next/headers';
import {createServerClient,type CookieOptions} from '@supabase/ssr';
export function createClient(){
 const cookieStore=cookies();
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)throw new Error('Missing Supabase public env values');
 return createServerClient(url,key,{cookies:{
  get(name:string){return cookieStore.get(name)?.value},
  set(name:string,value:string,options:CookieOptions){try{cookieStore.set({name,value,...options})}catch{}},
  remove(name:string,options:CookieOptions){try{cookieStore.set({name,value:'',...options})}catch{}}
 }});
}
