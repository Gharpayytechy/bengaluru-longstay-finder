import { createFileRoute } from '@tanstack/react-router';
import { RelocatePage } from '@/features/explore/relocation';
import { exploreHead } from '@/lib/explore-meta';

export const Route = createFileRoute('/relocate')({
  head: () => exploreHead('Your first 14 days', 'Plan a sample 14-night relocation stay near work, compare funding pathways and review itemized costs without payment.'),
  component: RelocatePage,
});
