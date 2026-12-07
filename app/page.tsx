import {getSite} from '@/lib/content';
import Hero from '@/components/Hero';
export default async function Home(){const site=await getSite();return <Hero hero={site.hero} contact={site.contact}/>}
