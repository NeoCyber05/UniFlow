"use client";

import Link from "@/web/shims/next-link";
import { tr } from "@/lib/i18n";
import { useEffect } from "react";
import { useNavigate } from "react-router";

import { useUser, signOut } from "@/web/lib/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Settings } from "lucide-react";

import { MobileSidebar } from "./mobile-sidebar";
import { NotificationsPopover } from "@/components/notifications-popover";
import { NotificationToasts } from "@/components/notifications/notification-toasts";
import { RealtimeNotificationSync } from "@/components/notifications/realtime-notification-sync";
import { WorkspaceSearch } from "@/components/workspace-search";
import { BoardSidebarToggle } from "../board/[boardId]/_components/board-sidebar-toggle";
import { useSettingsModal } from "@/hooks/use-settings-modal";

const UserMenu = () => {
  const { user } = useUser();
  const navigate = useNavigate();
  const settingsModal = useSettingsModal();

  if (!user) return null;

  const displayName = user.isAnonymous ? tr("guest.displayName") : (user.fullName || tr("navbar.userFallback"));
  const emailText = user.isAnonymous ? tr("guest.emailFallback") : user.primaryEmailAddress?.emailAddress;
  const initials = user.isAnonymous
    ? "G"
    : (user.fullName || user.username || "U")
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

  const handleSignOut = async () => {
    await signOut();
    navigate(user.isAnonymous ? "/sign-in" : "/");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="relative flex size-8 shrink-0 items-center justify-center rounded-full outline-hidden ring-offset-background transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Avatar className="size-8">
            <AvatarImage src={user.imageUrl} alt={user.fullName || "Avatar"} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{displayName}</p>
            {emailText && (
              <p className="text-xs leading-none text-muted-foreground">
                {emailText}
              </p>
            )}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => settingsModal.onOpen()}
          className="cursor-pointer"
        >
          <Settings className="mr-2 h-4 w-4" />
          {tr("common.settings")}
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          onClick={handleSignOut}
          className="cursor-pointer"
        >
          {user.isAnonymous ? tr("guest.signInAccount") : tr("navbar.signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

/** Ctrl/⌘+J mở trang Trợ lý cá nhân từ bất kỳ trang nào. */
const useAssistantShortcut = () => {
  const navigate = useNavigate();
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "j" && !event.isComposing) {
        event.preventDefault();
        navigate("/assistant");
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [navigate]);
};

export const Navbar = () => {
    useAssistantShortcut();
    const { user } = useUser();
    return (
        <nav aria-label={tr("navbar.toolbar")} className="fixed z-50 top-0 px-4 md:px-6 w-full h-14 border-b border-border glass-surface flex items-center justify-between gap-x-3">
            <RealtimeNotificationSync />
            <NotificationToasts />

            {/* Left Section */}
            <div className="flex items-center gap-x-2 md:gap-x-3 shrink-0">
                <MobileSidebar />
                <div className="flex items-center gap-x-2">
                    <Link href="/my/today" aria-label={tr("navbar.homeLabel")} className="flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground">
                      <img src="/logo.svg" alt="" aria-hidden="true" className="size-7 rounded-lg" />
                      <span className="hidden sm:inline">UniFlow</span>
                      <span className="ml-1 hidden text-[10px] font-normal tracking-normal text-muted-foreground lg:inline">HUST</span>
                    </Link>
                    <BoardSidebarToggle />
                </div>
            </div>

            {/* Center Section */}
            <div className="flex-1 flex justify-center max-w-xl mx-auto">
                <WorkspaceSearch />
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-x-3 shrink-0">
                {user?.isAnonymous && (
                  <span className="hidden sm:inline-flex items-center rounded-full border border-violet-500/20 bg-violet-500/10 px-2.5 py-0.5 text-[11px] font-medium text-violet-700 dark:text-violet-300">
                    {tr("guest.badge")}
                  </span>
                )}
                <NotificationsPopover />
                <UserMenu />
            </div>
        </nav>
    );
};
