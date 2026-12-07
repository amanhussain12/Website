import 'server-only';
import {createClient as createSupabaseClient} from '@supabase/supabase-js';
/** Server scripts and trusted server actions only; never import into client components. */
export function createAdminClient(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!key)throw new Error('Missing server Supabase credentials');
 return createSupabaseClient(url,key,{auth:{autoRefreshToken:false,persistSession:false}});
}
