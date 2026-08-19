"use client";

import { useState, useMemo } from "react";
import { useAuth } from "@/lib/auth-context";
import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import Link from "next/link";
import { useToast } from "@/components/ui/toast";
import {
  Users,
  Search,
  Filter,
  ShieldCheck,
  Sparkles,
  Trash2,
  Lock,
  ArrowLeft,
  UserCheck,
  UserX,
  FileText,
  Briefcase,
} from "lucide-react";

export default function AdminUsersPage() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "shortlist-admin" | "shortlist-members">("all");
  const [planFilter, setPlanFilter] = useState<"all" | "free" | "pro">("all");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Queries
  const usersList = useQuery(
    api.users.getAllUsersAdmin,
    user ? { requesterId: user._id as Id<"users"> } : "skip"
  );

  // Mutations
  const updateUserRole = useMutation(api.users.updateUserRoleAdmin);
  const updateUserPlan = useMutation(api.users.updateUserPlanAdmin);
  const deleteUser = useMutation(api.users.deleteUserAdmin);

  const isAdmin = user?.role === "shortlist-admin";

  // Filtered Users List
  const filteredUsers = useMemo(() => {
    if (!usersList) return [];
    return usersList.filter((u) => {
      const matchesSearch =
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole =
        roleFilter === "all" ? true : u.role === roleFilter;
      const matchesPlan =
        planFilter === "all" ? true : u.plan === planFilter;
      return matchesSearch && matchesRole && matchesPlan;
    });
  }, [usersList, searchTerm, roleFilter, planFilter]);

  // Handlers
  const handleTogglePlan = async (userId: Id<"users">, currentPlan: "free" | "pro") => {
    const newPlan = currentPlan === "pro" ? "free" : "pro";
    setActionLoadingId(userId);
    try {
      await updateUserPlan({ userId, plan: newPlan });
      toast(`User plan updated to ${newPlan.toUpperCase()}`, "success");
    } catch {
      toast("Failed to update user plan", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleToggleRole = async (userId: Id<"users">, currentRole: string) => {
    const isCurrentlyAdmin = currentRole === "shortlist-admin" || currentRole === "admin";
    const newRole = isCurrentlyAdmin ? "shortlist-members" : "shortlist-admin";
    if (userId === user?._id && newRole === "shortlist-members") {
      const confirmDemote = window.confirm(
        "Warning: You are about to remove your own Admin privileges. Are you sure?"
      );
      if (!confirmDemote) return;
    }
    setActionLoadingId(userId);
    try {
      await updateUserRole({ userId, role: newRole as any });
      toast(
        `User role updated to ${newRole === "shortlist-admin" ? "ShortList Admin" : "ShortList Member"}`,
        "success"
      );
    } catch {
      toast("Failed to update user role", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteUser = async (userId: Id<"users">, email: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete user "${email}" and all their resumes, applications, and analyses? This cannot be undone.`
    );
    if (!confirmed) return;

    setActionLoadingId(userId);
    try {
      await deleteUser({ userId });
      toast("User deleted permanently", "success");
    } catch {
      toast("Failed to delete user", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Unauthorized Guard
  if (!isLoading && (!user || !isAdmin)) {
    return (
      <div className="max-w-2xl mx-auto my-12 bg-white border border-border/80 rounded-3xl p-8 shadow-sm text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center mx-auto mb-4">
          <Lock className="w-8 h-8" />
        </div>
        <h1 className="font-heading text-2xl font-bold text-navy mb-2">
          Admin Access Required
        </h1>
        <p className="text-sm text-muted-foreground mb-6 max-w-md mx-auto">
          You do not have administrator permissions to view this user directory.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center gap-2 bg-lime text-navy hover:bg-lime/90 font-semibold text-sm px-6 py-2.5 rounded-xl transition-colors duration-200 cursor-pointer"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const adminCount = usersList?.filter((u) => u.role === "shortlist-admin" || u.role === "admin").length ?? 0;
  const proCount = usersList?.filter((u) => u.plan === "pro").length ?? 0;
  const freeCount = (usersList?.length ?? 0) - proCount;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-border/60 p-6 rounded-3xl shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-navy text-lime flex items-center justify-center shadow-sm">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-heading text-2xl font-bold text-navy">
                User Management Directory
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-navy text-lime uppercase tracking-wider">
                {usersList?.length ?? 0} Total
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Search, filter, manage roles, upgrade membership tiers, and supervise accounts.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin"
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border bg-cream hover:bg-cream/80 text-navy text-xs font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Control Center</span>
          </Link>
        </div>
      </div>

      {/* Quick Summary Pill Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white border border-border/60 p-3.5 rounded-2xl flex items-center justify-between shadow-2xs">
          <div>
            <span className="text-[11px] text-muted-foreground font-medium">ShortList Admins</span>
            <p className="font-heading text-lg font-bold text-navy">{adminCount}</p>
          </div>
          <ShieldCheck className="w-5 h-5 text-navy" />
        </div>

        <div className="bg-white border border-border/60 p-3.5 rounded-2xl flex items-center justify-between shadow-2xs">
          <div>
            <span className="text-[11px] text-muted-foreground font-medium">Pro Subscribers</span>
            <p className="font-heading text-lg font-bold text-emerald-600">{proCount}</p>
          </div>
          <Sparkles className="w-5 h-5 text-lime fill-lime" />
        </div>

        <div className="bg-white border border-border/60 p-3.5 rounded-2xl flex items-center justify-between shadow-2xs">
          <div>
            <span className="text-[11px] text-muted-foreground font-medium">Free Plan Members</span>
            <p className="font-heading text-lg font-bold text-navy">{freeCount}</p>
          </div>
          <Users className="w-5 h-5 text-slate-400" />
        </div>
      </div>

      {/* User Management Table Card */}
      <div className="bg-white border border-border/60 rounded-3xl shadow-xs overflow-hidden">
        {/* Table Header & Controls */}
        <div className="p-5 border-b border-border/60 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-lg font-bold text-navy">
              Active Accounts ({filteredUsers.length})
            </h2>
            <p className="text-xs text-muted-foreground">
              Filter by membership tier or role status.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative min-w-[220px]">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-cream border border-border/80 rounded-xl text-navy focus:outline-none focus:border-navy"
              />
            </div>

            {/* Role Filter */}
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as any)}
              className="text-xs bg-cream border border-border/80 rounded-xl px-2.5 py-1.5 text-navy focus:outline-none focus:border-navy cursor-pointer font-medium"
            >
              <option value="all">All Roles</option>
              <option value="shortlist-admin">ShortList Admins</option>
              <option value="shortlist-members">ShortList Members</option>
            </select>

            {/* Plan Filter */}
            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value as any)}
              className="text-xs bg-cream border border-border/80 rounded-xl px-2.5 py-1.5 text-navy focus:outline-none focus:border-navy cursor-pointer font-medium"
            >
              <option value="all">All Plans</option>
              <option value="pro">Pro Only</option>
              <option value="free">Free Only</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-cream/50 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider border-b border-border/60">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Plan</th>
                <th className="py-3 px-4">Usage Stats</th>
                <th className="py-3 px-4">Joined</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 text-xs">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-muted-foreground">
                    No users found matching the filter criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isCurrentUser = u._id === user?._id;
                  const isActionLoading = actionLoadingId === u._id;
                  const isUserAdmin = u.role === "shortlist-admin" || u.role === "admin";

                  return (
                    <tr
                      key={u._id}
                      className="hover:bg-cream/40 transition-colors duration-150"
                    >
                      {/* User Avatar + Info */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-navy text-lime flex items-center justify-center font-bold text-xs shrink-0">
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="font-semibold text-navy truncate">
                                {u.name}
                              </p>
                              {isCurrentUser && (
                                <span className="text-[10px] bg-navy/10 text-navy font-bold px-1.5 rounded">
                                  You
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-muted-foreground truncate">
                              {u.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Role Badge */}
                      <td className="py-3 px-4">
                        {isUserAdmin ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-navy text-lime border border-lime/30">
                            <ShieldCheck className="w-3 h-3" />
                            ShortList Admin
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-medium bg-slate-100 text-slate-700">
                            ShortList Member
                          </span>
                        )}
                      </td>

                      {/* Plan Badge */}
                      <td className="py-3 px-4">
                        {u.plan === "pro" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-lime text-navy">
                            <Sparkles className="w-3 h-3 fill-navy" />
                            PRO
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600">
                            Free
                          </span>
                        )}
                      </td>

                      {/* Usage Stats */}
                      <td className="py-3 px-4 text-muted-foreground">
                        <span className="font-medium text-navy">{u.resumesCount}</span> resumes ·{" "}
                        <span className="font-medium text-navy">{u.applicationsCount}</span> apps
                      </td>

                      {/* Joined Date */}
                      <td className="py-3 px-4 text-muted-foreground">
                        {new Date(u.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Toggle Plan */}
                          <button
                            onClick={() => handleTogglePlan(u._id, u.plan)}
                            disabled={isActionLoading}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all duration-200 cursor-pointer ${
                              u.plan === "pro"
                                ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                : "bg-lime text-navy hover:bg-lime/90 shadow-2xs"
                            }`}
                            title={u.plan === "pro" ? "Downgrade to Free" : "Upgrade to Pro"}
                          >
                            {u.plan === "pro" ? "Set Free" : "Set Pro"}
                          </button>

                          {/* Toggle Role */}
                          <button
                            onClick={() => handleToggleRole(u._id, u.role)}
                            disabled={isActionLoading}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-navy text-white hover:bg-navy/80 transition-all duration-200 cursor-pointer shadow-2xs"
                            title={isUserAdmin ? "Demote to ShortList Member" : "Promote to ShortList Admin"}
                          >
                            {isUserAdmin ? "Demote" : "Make Admin"}
                          </button>

                          {/* Delete User */}
                          {!isCurrentUser && (
                            <button
                              onClick={() => handleDeleteUser(u._id, u.email)}
                              disabled={isActionLoading}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors duration-200 cursor-pointer"
                              title="Delete user"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
