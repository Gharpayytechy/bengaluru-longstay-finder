import { createFileRoute } from '@tanstack/react-router';
import { StayPage } from '@/features/explore/stay-and-booking';
import { exploreHead } from '@/lib/explore-meta';
import { validateSearch as staySearch } from '@/features/explore/inventory';
export const Route = createFileRoute('/explore/stay/$id')({
validateSearch: staySearch,
head: () => exploreHead('Your longer-stay home', 'Review illustrative photos, sample availability, prices and written stay terms.'),
component: Page
});
function Page(){const {id}=Route.useParams();const search=Route.useSearch();return <StayPage id={id} search={search}/>;}
