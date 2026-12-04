import { createFileRoute } from '@tanstack/react-router';
import { CompaniesPage } from '@/features/explore/companies';
import { exploreHead } from '@/lib/explore-meta';

export const Route = createFileRoute('/companies')({
  head: () => exploreHead('Relocation stays for HR & People Ops', 'Preview a synthetic 14-day relocation cohort with allowances, request approvals, allocations, extensions and aggregate demo reporting.'),
  component: CompaniesPage,
});
