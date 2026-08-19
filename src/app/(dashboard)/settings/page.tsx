"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { usePlanLimits } from "@/lib/use-plan-limits";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { CheckoutModal } from "@/components/checkout-modal";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  User,
  Mail,
  Lock,
  Zap,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Eye,
  EyeOff,
  Loader2,
  KeyRound,
  Save,
  Check,
  ShieldCheck,
} from "lucide-react";

export default function SettingsPage() {
  const { user, refreshUser, signOut, isLoading: authLoading } = useAuth();
  const { isPro, usage, limits } = usePlanLimits(user?._id);

  // Profile State
  const [name, setName] = useState("");
  const [isSavingName, setIsSavingName] = useState(false);
  const [nameSavedSuccess, setNameSavedSuccess] = useState(false);
  const [nameError, setNameError] = useState("");

  // Password State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Modals State
  const [showCheckout, setShowCheckout] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Convex Mutations
  const updateNameMutation = useMutation(api.users.updateName);
  const deleteAccountMutation = useMutation(api.users.deleteUserAccount);

  // Sync user name
  useEffect(() => {
    if (user?.name) {
      setName(user.name);
    }
  }, [user?.name]);

  // Handle Name Update
  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?._id) return;
    if (!name.trim()) {
      setNameError("Name cannot be empty");
      return;
    }

    setIsSavingName(true);
    setNameError("");
    setNameSavedSuccess(false);

    try {
      await updateNameMutation({
        userId: user._id as any,
        name: name.trim(),
      });
      await refreshUser();
      setNameSavedSuccess(true);
      setTimeout(() => setNameSavedSuccess(false), 3000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update name";
      setNameError(msg);
    } finally {
      setIsSavingName(false);
    }
  };

  // Handle Password Change
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setIsChangingPassword(true);

    try {
      const res = await fetch("/api/user/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setPasswordError(data.error || "Failed to update password.");
        return;
      }

      setPasswordSuccess("Your password has been successfully updated.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setPasswordSuccess(""), 4000);
    } catch {
      setPasswordError("Network error. Please try again.");
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Handle Account Deletion
  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== "DELETE" || !user?._id) return;

    setIsDeletingAccount(true);
    setDeleteError("");

    try {
      await deleteAccountMutation({ userId: user._id as any });
      await signOut();
      window.location.href = "/";
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to delete account";
      setDeleteError(msg);
      setIsDeletingAccount(false);
    }
  };

  // Skeleton Loading State (Matches Dashboard Theme)
  if (authLoading) {
    return (
      <div className="px-4 py-4 space-y-4">
        <div>
          <Skeleton className="h-6 w-36 mb-1 rounded-lg" />
          <Skeleton className="h-4 w-72 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-1 space-y-4">
            <Skeleton className="h-[250px] rounded-2xl" />
            <Skeleton className="h-[240px] rounded-2xl" />
          </div>
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-[210px] rounded-2xl" />
            <Skeleton className="h-[250px] rounded-2xl" />
            <Skeleton className="h-[140px] rounded-2xl" />
            <Skeleton className="h-[140px] rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  const initials = (user?.name || user?.email || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="px-4 py-4 space-y-4">
      {/* Page Header */}
      <div>
        <h1 className="font-heading text-xl font-bold text-navy">
          Settings
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Manage your personal profile, credentials, active subscription, and data archive.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left Column: Identity Card & Plan Quotas */}
        <div className="lg:col-span-1 space-y-4">
          {/* Identity Snapshot Card */}
          <div className="bg-white rounded-2xl border border-border/80 p-5 shadow-2xs text-center relative overflow-hidden">
            <div className="w-16 h-16 rounded-2xl bg-navy text-lime font-heading text-xl font-bold flex items-center justify-center mx-auto mb-3 shadow-xs">
              {initials}
            </div>
            <h2 className="font-heading text-base font-bold text-navy truncate">
              {user?.name || "ShortList Member"}
            </h2>
            <p className="text-xs text-muted-foreground truncate mb-3">
              {user?.email}
            </p>

            <div className="flex items-center justify-center gap-1.5 mb-4">
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  isPro
                    ? "bg-lime text-navy"
                    : "bg-slate-100 text-slate-700 border border-slate-200"
                }`}
              >
                {isPro ? "★ Pro Member" : "Free Tier"}
              </span>
              {user?.role === "shortlist-admin" && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-navy text-white uppercase tracking-wider">
                  Admin
                </span>
              )}
            </div>

            <div className="border-t border-border/60 pt-3 text-left space-y-2 text-xs text-muted-foreground">
              <div className="flex items-center justify-between">
                <span>Account Status</span>
                <span className="font-semibold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Active
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Role</span>
                <span className="font-semibold text-navy">
                  {user?.role === "shortlist-admin" ? "Administrator" : "Standard Member"}
                </span>
              </div>
            </div>
          </div>

          {/* Subscription & Quota Card */}
          <div className="bg-navy text-white rounded-2xl p-5 shadow-md relative overflow-hidden border border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-lime" />
                <h3 className="font-heading text-sm font-bold text-white">
                  {isPro ? "ShortList Pro" : "Free Plan"}
                </h3>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-lime border border-lime/30">
                {isPro ? "$9.99 / mo" : "$0 / mo"}
              </span>
            </div>

            <p className="text-xs text-slate-300 mb-4 leading-relaxed">
              {isPro
                ? "You have full access to high-volume AI analyses, all 6 Anti-AI tones, and Interview Radar."
                : "Upgrade to Pro for 500 monthly analyses, tailored cover letters, and priority processing."}
            </p>

            {/* Quota Progress Bars */}
            <div className="space-y-3 mb-5">
              {/* Resume Analyses */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">AI Resume Scans</span>
                  <span className="font-bold text-lime">
                    {usage.analysesCount} / {limits.analysesPerMonth}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-lime transition-all duration-300"
                    style={{
                      width: `${Math.min(
                        100,
                        (usage.analysesCount / limits.analysesPerMonth) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              {/* Cover Letters */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Cover Letters</span>
                  <span className="font-bold text-lime">
                    {usage.coverLettersCount} / {limits.coverLettersPerMonth}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-lime transition-all duration-300"
                    style={{
                      width: `${Math.min(
                        100,
                        (usage.coverLettersCount / limits.coverLettersPerMonth) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {!isPro ? (
              <button
                type="button"
                onClick={() => setShowCheckout(true)}
                className="w-full py-2 px-3 rounded-xl bg-lime hover:bg-lime/90 text-navy font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
              >
                <Zap className="w-3.5 h-3.5" />
                Upgrade to Pro ($9.99/mo)
              </button>
            ) : (
              <div className="bg-white/10 rounded-xl p-2 text-center text-xs text-lime font-medium flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Active Monthly Subscription
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Settings Forms */}
        <div className="lg:col-span-2 space-y-4">
          {/* 1. Personal Information Section */}
          <div className="bg-white rounded-2xl border border-border/80 p-5 shadow-2xs">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-xl bg-cream flex items-center justify-center text-navy">
                <User className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-heading text-base font-bold text-navy">
                  Personal Information
                </h3>
                <p className="text-xs text-muted-foreground">
                  Update your display name and view verified credentials.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveName} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-navy mb-1 block">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full h-10 px-3 text-xs text-navy border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-lime/40 bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-navy mb-1 block">
                  Email Address
                </label>
                <div className="relative">
                  <input
                    type="email"
                    disabled
                    value={user?.email || ""}
                    className="w-full h-10 px-3 pr-24 text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl cursor-not-allowed"
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Check className="w-3 h-3" /> Verified
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-1">
                  Email address is linked to your billing account and cannot be changed directly.
                </p>
              </div>

              {nameError && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-2.5 text-xs text-red-700">
                  {nameError}
                </div>
              )}

              {nameSavedSuccess && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2 text-xs text-emerald-800 flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Profile name updated successfully!
                </div>
              )}

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={isSavingName}
                  className="inline-flex items-center gap-1.5 bg-navy text-white hover:bg-navy/90 font-bold text-xs h-9 px-4 rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-50"
                >
                  {isSavingName ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin text-lime" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-3 h-3 text-lime" />
                      Save Name
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* 2. Security & Password Section */}
          <div className="bg-white rounded-2xl border border-border/80 p-5 shadow-2xs">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-xl bg-cream flex items-center justify-center text-navy">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-heading text-base font-bold text-navy">
                  Security & Password
                </h3>
                <p className="text-xs text-muted-foreground">
                  Update your account password with current verification.
                </p>
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-navy mb-1 block">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password (if set)"
                    className="w-full h-10 px-3 pr-9 text-xs text-navy border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-lime/40 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-navy cursor-pointer"
                  >
                    {showCurrentPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-navy mb-1 block">
                    New Password (min. 8 chars)
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full h-10 px-3 pr-9 text-xs text-navy border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-lime/40 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-navy cursor-pointer"
                    >
                      {showNewPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-navy mb-1 block">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-10 px-3 text-xs text-navy border border-border/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-lime/40 bg-white"
                  />
                </div>
              </div>

              {passwordError && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-2.5 text-xs text-red-700">
                  {passwordError}
                </div>
              )}

              {passwordSuccess && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2 text-xs text-emerald-800 flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  {passwordSuccess}
                </div>
              )}

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="inline-flex items-center gap-1.5 bg-navy text-white hover:bg-navy/90 font-bold text-xs h-9 px-4 rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-50"
                >
                  {isChangingPassword ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin text-lime" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Lock className="w-3 h-3 text-lime" />
                      Update Password
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* 3. Danger Zone Section */}
          <div className="bg-red-50/40 rounded-2xl border border-red-200 p-5 shadow-2xs">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-xl bg-red-100 flex items-center justify-center text-red-600">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-heading text-base font-bold text-red-950">
                  Danger Zone
                </h3>
                <p className="text-xs text-red-700/80">
                  Permanently delete your account and all associated workspace data.
                </p>
              </div>
            </div>

            <p className="text-xs text-red-700/80 mb-4 leading-relaxed">
              Once your account is deleted, all stored resumes, application pipeline history, ATS analyses, and cover letters will be permanently erased. This action cannot be undone.
            </p>

            <button
              type="button"
              onClick={() => {
                setDeleteConfirmText("");
                setDeleteError("");
                setDeleteModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs h-9 px-4 rounded-xl transition-all cursor-pointer shadow-xs"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Account
            </button>
          </div>
        </div>
      </div>

      {/* Delete Account Confirmation Modal */}
      <Dialog open={deleteModalOpen} onOpenChange={isDeletingAccount ? undefined : setDeleteModalOpen}>
        <DialogContent className="bg-white sm:max-w-md p-5 rounded-3xl border border-red-200 shadow-2xl">
          <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center mx-auto mb-3 text-red-600">
            <AlertTriangle className="w-6 h-6" />
          </div>

          <DialogTitle className="font-heading text-base font-bold text-navy text-center">
            Are you absolutely sure?
          </DialogTitle>

          <DialogDescription className="text-xs text-muted-foreground text-center mt-1 mb-3">
            This will permanently delete your ShortList account (<span className="font-semibold text-navy">{user?.email}</span>), all resumes, application records, and cancel any active subscription.
          </DialogDescription>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 mb-3 text-xs text-slate-700">
            <p className="mb-1 font-medium">To confirm, please type <strong className="text-red-600 font-mono">DELETE</strong> below:</p>
            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="DELETE"
              className="w-full h-9 px-3 text-xs border border-border/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-400 bg-white font-mono"
            />
          </div>

          {deleteError && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-2.5 text-xs text-red-700 mb-3">
              {deleteError}
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              disabled={isDeletingAccount}
              onClick={() => setDeleteModalOpen(false)}
              className="flex-1 h-9 rounded-xl border border-border bg-cream hover:bg-cream/80 text-xs font-bold text-navy transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleteConfirmText !== "DELETE" || isDeletingAccount}
              onClick={handleDeleteAccount}
              className="flex-1 h-9 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-xs font-bold text-white transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              {isDeletingAccount ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="w-3.5 h-3.5" />
                  Permanently Delete
                </>
              )}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Pro Checkout Modal */}
      <CheckoutModal
        open={showCheckout}
        onClose={() => setShowCheckout(false)}
      />
    </div>
  );
}
