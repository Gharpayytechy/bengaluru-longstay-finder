import { createFileRoute } from '@tanstack/react-router';
import { TripsPage } from '@/features/explore/account-pages';
import { exploreHead } from '@/lib/explore-meta';
export const Route = createFileRoute('/explore/trips')({
head: () => exploreHead('My demo trips', 'Review demo stay and tour requests, check extensions and get sample support.'),
component: TripsPage
});

