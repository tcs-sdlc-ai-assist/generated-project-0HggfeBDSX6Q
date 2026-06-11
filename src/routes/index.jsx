import React, { Suspense } from 'react';

const Dashboard = React.lazy(() => import('../pages/Dashboard'));
const Eligibility = React.lazy(() => import('../pages/Eligibility'));
const Enrollment = React.lazy(() => import('../pages/Enrollment'));
const Benefits = React.lazy(() => import('../pages/Benefits'));
const ProviderNetwork = React.lazy(() => import('../pages/ProviderNetwork'));
const CareManagement = React.lazy(() => import('../pages/CareManagement'));
const Claims = React.lazy(() => import('../pages/Claims'));
const Compliance = React.lazy(() => import('../pages/Compliance'));

function PageSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-12">
      <div className="animate-pulse rounded-card bg-surface h-64 ring-1 ring-border" />
    </div>
  );
}

function withSuspense(Component) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Component />
    </Suspense>
  );
}

export const routeConfig = [
  { path: '/', index: true, element: withSuspense(Dashboard) },
  { path: '/eligibility', element: withSuspense(Eligibility) },
  { path: '/enrollment', element: withSuspense(Enrollment) },
  { path: '/benefits', element: withSuspense(Benefits) },
  { path: '/provider-network', element: withSuspense(ProviderNetwork) },
  { path: '/care-management', element: withSuspense(CareManagement) },
  { path: '/claims', element: withSuspense(Claims) },
  { path: '/compliance', element: withSuspense(Compliance) },
];
