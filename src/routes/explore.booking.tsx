import { createFileRoute } from '@tanstack/react-router';
import { BookingPage } from '@/features/explore/stay-and-booking';
import { exploreHead } from '@/lib/explore-meta';
import { validateSearch as staySearch } from '@/features/explore/inventory';
export const Route = createFileRoute('/explore/booking')({
validateSearch: (raw:Record<string,unknown>) => ({...staySearch(raw),id:typeof raw['id']==='string'?raw['id']:'',mode:typeof raw['mode']==='string'?raw['mode']:'Stay request'}),
head: () => exploreHead('Review your demo request', 'Check dates, pricing and terms before confirming a no-payment demo stay or tour request.'),
component: Page
});
function Page(){const search=Route.useSearch();return <BookingPage search={search}/>;}
