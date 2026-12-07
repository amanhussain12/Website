import {NextResponse,type NextRequest} from 'next/server';
import {createServerClient,type CookieOptions} from '@supabase/ssr';
export async function middleware(request:NextRequest){
 if(!request.nextUrl.pathname.startsWith('/admin')||request.nextUrl.pathname==='/admin/login')return NextResponse.next();
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key||url.includes('YOUR_PROJECT'))return NextResponse.redirect(new URL('/admin/login',request.url));
 let response=NextResponse.next({request});
 const db=createServerClient(url,key,{cookies:{
  get(name:string){return request.cookies.get(name)?.value},
  set(name:string,value:string,options:CookieOptions){request.cookies.set({name,value,...options});response=NextResponse.next({request});response.cookies.set({name,value,...options})},
  remove(name:string,options:CookieOptions){request.cookies.set({name,value:'',...options});response.cookies.set({name,value:'',...options})}
 }});
 const {data:{user}}=await db.auth.getUser();if(!user)return NextResponse.redirect(new URL('/admin/login',request.url));
 const {data}=await db.rpc('is_site_admin');if(data!==true)return NextResponse.redirect(new URL('/admin/login?denied=1',request.url));
 return response;
}
export const config={matcher:['/admin/:path*']};
