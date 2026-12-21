import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";
import { useQueryClient } from "@tanstack/react-query";

import type { loadDashboard } from "@/server/views/dashboard";
import { AppearanceProvider } from "@/components/providers/appearance-provider";
import { Navbar } from "@/app/(platform)/(dashboard)/_components/navbar";
import { OnboardingTour } from "@/components/onboarding/onboarding-tour";
import { GuestTour } from "@/components/onboarding/guest-tour";
import { SettingsDialog } from "@/components/settings/settings-dialog";
import { skeletonForPath, ViewLoadError, ViewSkeleton } from "@/components/view-skeleton";

import { useAuth } from "../lib/auth";
import { prefetchRouteViews } from "../lib/prefetch-route";

import { useView } from "../lib/use-view";
import { isUnavailableViewError } from "@/lib/fetcher";

export type DashboardView = Awaited<ReturnType<typeof loadDashboard>>;

// Child views start loading now instead of after /dashboard returns and the Outlet mounts.
// Own component: reading the location here keeps navigations from re-rendering the navbar and dialogs.
const PrefetchRouteViews = ({ userId }: { userId: string | null }) => {
  const queryClient = useQueryClient();
  const { pathname, search } = useLocation();

  useEffect(() => {
    if (userId) prefetchRouteViews(queryClient, pathname, search);
  }, [userId, pathname, search, queryClient]);

  return null;
};

export default function DashboardLayoutRoute() {
  const { userId, isAnonymous } = useAuth();
  const { data, isError, error, refetch } = useView<DashboardView>("/dashboard", { userId, enabled: Boolean(userId) });
  const { pathname } = useLocation();

  useEffect(() => {
    if (isAnonymous) document.documentElement.classList.remove("dark");
  }, [isAnonymous]);

  const workspace = <><Navbar /><Outlet /></>;
  const content = isError && (!data || isUnavailableViewError(error)) ? (
    <ViewLoadError retry={refetch} />
  ) : data ? (
    <AppearanceProvider key={userId} initialAppearance={data.appearance}>
      {isAnonymous && userId ? (
        <GuestTour userId={userId}>{workspace}</GuestTour>
      ) : (
        <>{workspace}<OnboardingTour key={userId} /></>
      )}
      <SettingsDialog />
    </AppearanceProvider>
  ) : (
    // Where the navbar will be; static, so it never flashes.
    <div className="h-screen pt-14">
      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-14 border-b border-border bg-background" />
      <ViewSkeleton
        variant={skeletonForPath(pathname)}
        className={pathname.startsWith("/board/") ? undefined : "px-4 py-7 sm:px-7 lg:px-10"}
      />
    </div>
  );

  return (
    <>
      <PrefetchRouteViews userId={userId} />
      {content}
    </>
  );
}
