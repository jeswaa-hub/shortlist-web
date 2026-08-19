"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  ScanSearch,
  Mail,
  Settings,
  ShieldCheck,
  Users,
  Zap,
  BarChart3,
  LogOut,
  ArrowLeftRight,
  Menu,
} from "lucide-react";

const memberNavItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/resumes", label: "My Resumes", icon: FileText },
  { href: "/dashboard/applications", label: "Applications", icon: Briefcase },
  { href: "/dashboard/ats-scanner", label: "ATS Scanner", icon: ScanSearch },
  { href: "/dashboard/cover-letters", label: "Cover Letters", icon: Mail },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

const adminNavItems = [
  { href: "/admin", label: "Control Center", icon: ShieldCheck },
  { href: "/admin/users", label: "User Management", icon: Users },
  { href: "/admin/ai-pools", label: "AI Key Pools", icon: Zap },
  { href: "/admin/analytics", label: "Platform Analytics", icon: BarChart3 },
];

export function MobileNav() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  const isAdmin = user?.role === "shortlist-admin";

  return (
    <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-border bg-white">
      <Link href={isAdmin ? "/admin" : "/dashboard"} className="flex items-center gap-2.5">
        <img
          src="/shortlist-logo-removebg-preview.png"
          alt="ShortList"
          className="h-9 w-9"
        />
        <div className="flex flex-col">
          <span className="font-heading text-lg font-bold text-navy tracking-tight leading-none">
            ShortList
          </span>
          {isAdmin && (
            <span className="text-[9px] font-bold text-navy/70 uppercase tracking-widest mt-0.5">
              Admin Suite
            </span>
          )}
        </div>
      </Link>
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-navy rounded-full flex items-center justify-center">
          <span className="text-xs font-semibold text-lime">
            {user?.name?.charAt(0)?.toUpperCase() ?? "U"}
          </span>
        </div>
        <Sheet>
          <SheetTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 cursor-pointer"
              >
                <Menu className="h-5 w-5 text-navy" />
              </Button>
            }
          />
          <SheetContent side="left" className="w-64 bg-white p-0">
            {/* Logo */}
            <div className="px-5 pt-6 pb-5">
              <Link href={isAdmin ? "/admin" : "/dashboard"} className="flex items-center gap-3">
                <img
                  src="/shortlist-logo-removebg-preview.png"
                  alt="ShortList"
                  className="h-11 w-11"
                />
                <div className="flex flex-col">
                  <span className="font-heading text-xl font-bold text-navy tracking-tight leading-none">
                    ShortList
                  </span>
                  {isAdmin && (
                    <span className="text-[10px] font-bold text-navy/70 uppercase tracking-widest mt-1">
                      Admin Suite
                    </span>
                  )}
                </div>
              </Link>
            </div>

            <div className="mx-5 border-t border-border/60" />

            {/* Navigation */}
            <nav className="px-3 py-4 space-y-1 overflow-y-auto max-h-[calc(100vh-220px)]">
              {isAdmin ? (
                <>
                  <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Admin Navigation
                  </div>
                  {adminNavItems.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      (item.href !== "/admin" && pathname.startsWith(item.href));
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] font-medium transition-all duration-200 cursor-pointer",
                          isActive
                            ? "bg-navy text-white shadow-sm"
                            : "text-muted-foreground hover:bg-cream hover:text-navy"
                        )}
                      >
                        <item.icon
                          className={cn(
                            "h-[18px] w-[18px] shrink-0",
                            isActive ? "text-lime" : ""
                          )}
                        />
                        {item.label}
                      </Link>
                    );
                  })}

                  <div className="pt-4 mt-4 border-t border-border/60">
                    <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Job Seeker Portal
                    </div>
                    <Link
                      href="/dashboard?view=member"
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-slate-600 hover:bg-cream hover:text-navy transition-all duration-200 cursor-pointer"
                    >
                      <ArrowLeftRight className="h-[16px] w-[16px] shrink-0 text-slate-400" />
                      <span>Member Portal</span>
                    </Link>
                  </div>
                </>
              ) : (
                memberNavItems.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    (item.href !== "/dashboard" &&
                      pathname.startsWith(item.href));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] font-medium transition-all duration-200 cursor-pointer",
                        isActive
                          ? "bg-navy text-white shadow-sm"
                          : "text-muted-foreground hover:bg-cream hover:text-navy"
                      )}
                    >
                      <item.icon
                        className={cn(
                          "h-[18px] w-[18px] shrink-0",
                          isActive ? "text-lime" : ""
                        )}
                      />
                      {item.label}
                    </Link>
                  );
                })
              )}
            </nav>

            {/* User card */}
            <div className="px-3 mt-2">
              <div className="mx-5 border-t border-border/60 mb-3" />
              <div className="px-3 py-2.5 rounded-xl bg-cream/80 mb-1">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-navy flex items-center justify-center shrink-0">
                    <span className="text-sm font-semibold text-lime">
                      {user?.name?.charAt(0)?.toUpperCase() ?? "U"}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-navy truncate">
                      {user?.name ?? "User"}
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {user?.email ?? ""}
                    </p>
                  </div>
                </div>
              </div>
              <button
                onClick={signOut}
                className="flex items-center gap-2.5 w-full text-left text-[13px] font-medium text-red-500 hover:text-red-700 px-3 py-2.5 rounded-xl border border-red-200 hover:bg-red-50 transition-colors duration-200 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
