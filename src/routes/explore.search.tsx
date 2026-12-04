import { createFileRoute } from '@tanstack/react-router';
import { SearchPage } from '@/features/explore/discovery';
import { exploreHead } from '@/lib/explore-meta';
import { validateSearch as staySearch } from '@/features/explore/inventory';
export const Route = createFileRoute('/explore/search')({
validateSearch: staySearch,
head: () => exploreHead('Search Bengaluru stays', 'Filter sample extended stays by dates, locality, guests, amenities and all-in price.'),
component: Page
});
function Page(){const search=Route.useSearch();return <SearchPage search={search}/>;}
