import { createFileRoute } from '@tanstack/react-router';
import { OwnersPage } from '@/features/explore/account-pages';
import { exploreHead } from '@/lib/explore-meta';
export const Route = createFileRoute('/explore/for-owners')({
head: () => exploreHead('Host a longer stay', 'Preview a sample Stay Passport with nightly rate floor, blocked dates and written terms.'),
component: OwnersPage
});

