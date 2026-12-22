"use client";

import { useState, useEffect, useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { UpgradeModal } from "@/components/dashboard/UpgradeModal";
import { RenewalModal } from "@/components/renewal/RenewalModal";
import { OverviewTab } from "./OverviewTab";
import { AnalyticsTab } from "./AnalyticsTab";
import { SettingsTab } from "./SettingsTab";
import {
  LayoutDashboard,
  QrCode,
  Settings,
  BarChart3,
  MessageSquare,
  LogOut,
  Plus,
  ExternalLink,
  Copy,
  Download,
  Star,
  Users,
  Eye,
  TrendingUp,
  MapPin,
  Globe,
  Palette,
  Sparkles,
  Lock,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  ThumbsDown,
  Menu,
  X,
} from "lucide-react";
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";
import { API_BASE_URL } from "@/lib/api-config";

export function DashboardClient({
  initialTab = "overview",
}: {
  initialTab?: "overview" | "qr" | "analytics" | "reviews" | "subscription";
}) {
  const router = useRouter();
  const [businessData, setBusinessData] = useState<any>(null);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [linkCopied, setLinkCopied] = useState(false);
  const [isOnboarded, setIsOnboarded] = useState(true);
  
  // Renewal system state
  const [renewalStatus, setRenewalStatus] = useState<any>(null);
  const [adminSettings, setAdminSettings] = useState<any>(null);
  const [isRenewalModalOpen, setIsRenewalModalOpen] = useState(false);
  const [analyticsSummary, setAnalyticsSummary] = useState<any>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const [qrCodes, setQrCodes] = useState<any[]>([]);
  const [statusError, setStatusError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setStatusError(null);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        router.push("/login");
        return;
      }
      const res = await fetch(`${API_BASE_URL}/api/onboarding/status`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        localStorage.removeItem("token");
        router.push("/login");
        return;
      }
      if (!res.ok) throw new Error("Failed to fetch dashboard data");

        const data = await res.json();
        if (data.is_onboarded && data.business) {
          setIsOnboarded(true);
          setBusinessData(data.business);
          localStorage.setItem(
            "glowqr_business_data",
            JSON.stringify(data.business),
          );

          // Fetch QR codes
          const qrRes = await fetch(`${API_BASE_URL}/api/business/qr-codes`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (qrRes.ok) {
            const qrData = await qrRes.json();
            setQrCodes(qrData.qr_codes || []);
          }

          // Fetch renewal status & admin settings
          const [renewalRes, settingsRes] = await Promise.all([
            fetch(`${API_BASE_URL}/api/renewal/status`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null),
            fetch(`${API_BASE_URL}/api/admin/settings`, { headers: { Authorization: `Bearer ${token}` } }).catch(() => null)
          ]);
          if (renewalRes && renewalRes.ok) setRenewalStatus(await renewalRes.json());
          if (settingsRes && settingsRes.ok) setAdminSettings(await settingsRes.json());

          const headers = { Authorization: `Bearer ${token}` };
          const [
            analyticsRes,
            catRatingsRes,
            scansChartRes,
            topMenuItemsRes,
            allReviewsRes,
            meRes,
            reviewsDataRes
          ] = await Promise.all([
            fetch(`${API_BASE_URL}/api/analytics/summary`, { headers }).catch(() => ({ ok: false, json: async () => ({}) } as any)),
            fetch(`${API_BASE_URL}/api/analytics/category-ratings`, { headers }).catch(() => ({ ok: false, json: async () => ({}) } as any)),
            fetch(`${API_BASE_URL}/api/analytics/scans-chart`, { headers }).catch(() => ({ ok: false, json: async () => ({}) } as any)),
            fetch(`${API_BASE_URL}/api/analytics/top-menu-items`, { headers }).catch(() => ({ ok: false, json: async () => ({}) } as any)),
            fetch(`${API_BASE_URL}/api/analytics/all-reviews`, { headers }).catch(() => ({ ok: false, json: async () => ({}) } as any)),
            fetch(`${API_BASE_URL}/api/auth/me`, { headers }).catch(() => ({ ok: false, json: async () => ({}) } as any)),
            fetch(`${API_BASE_URL}/api/analytics/reviews-data`, { headers }).catch(() => ({ ok: false, json: async () => ({}) } as any))
          ]);
          
          if (meRes.ok) {
            const meData = await meRes.json();
            // update business plan
            data.business.plan = meData.user.plan;
            setUserData(meData.user);
            setBusinessData({...data.business});
            
            if (analyticsRes.ok) {
              const analyticsData = await analyticsRes.json();
              if (catRatingsRes.ok) analyticsData.category_ratings = await catRatingsRes.json();
              if (scansChartRes.ok) analyticsData.scans_chart = await scansChartRes.json();
              if (topMenuItemsRes.ok) analyticsData.top_menu_items = await topMenuItemsRes.json();
              if (allReviewsRes.ok) analyticsData.all_reviews = (await allReviewsRes.json()).reviews;
              if (reviewsDataRes.ok) analyticsData.reviews_data = await reviewsDataRes.json();
              
              analyticsData.current_period_end = meData.user.current_period_end || meData.user.trial_ends_at;
              analyticsData.plan = meData.user.plan;
              
              // premium fetches
              if (analyticsData.plan === 'premium') {
                try {
                  const [heatmapRes, funnelRes, negAlertsRes, aiInsightsRes, bombAlertsRes] = await Promise.all([
                     fetch(`${API_BASE_URL}/api/analytics/heatmap`, { headers }).catch(() => ({ ok: false, json: async () => ({}) } as any)),
                     fetch(`${API_BASE_URL}/api/analytics/funnel`, { headers }).catch(() => ({ ok: false, json: async () => ({}) } as any)),
                     fetch(`${API_BASE_URL}/api/analytics/negative-alerts`, { headers }).catch(() => ({ ok: false, json: async () => ({}) } as any)),
                     fetch(`${API_BASE_URL}/api/analytics/ai-insights`, { headers }).catch(() => ({ ok: false, json: async () => ({}) } as any)),
                     fetch(`${API_BASE_URL}/api/bomb-alerts/${data.business.id}`, { headers }).catch(() => ({ ok: false, json: async () => ({}) } as any))
                  ]);
                  if (heatmapRes.ok) analyticsData.heatmap = (await heatmapRes.json()).heatmap;
                  if (funnelRes.ok) analyticsData.funnel = (await funnelRes.json()).funnel;
                  if (negAlertsRes.ok) analyticsData.negative_alerts = (await negAlertsRes.json()).alerts;
                  if (aiInsightsRes.ok) analyticsData.ai_insights = (await aiInsightsRes.json()).insights;
                  if (bombAlertsRes.ok) {
                    const ba = await bombAlertsRes.json();
                    analyticsData.bomb_alerts = ba.alerts;
                    analyticsData.flagged_count = ba.flagged_count;
                  }
                } catch (e) { console.error('Premium fetch error', e); }
              }
              setAnalyticsSummary(analyticsData);
            }
          } else {
             // Fallback if meRes fails but analyticsRes succeeds
             if (analyticsRes.ok) {
               const analyticsData = await analyticsRes.json();
               if (catRatingsRes.ok) analyticsData.category_ratings = await catRatingsRes.json();
               if (scansChartRes.ok) analyticsData.scans_chart = await scansChartRes.json();
               if (topMenuItemsRes.ok) analyticsData.top_menu_items = await topMenuItemsRes.json();
               if (allReviewsRes.ok) analyticsData.all_reviews = (await allReviewsRes.json()).reviews;
               if (reviewsDataRes.ok) analyticsData.reviews_data = await reviewsDataRes.json();
               setAnalyticsSummary(analyticsData);
              }
          }
        } else {
          setIsOnboarded(false);
          if (data.business) {
            setBusinessData(data.business);
          } else {
            localStorage.removeItem("glowqr_business_data");
          }
        }
      } catch (err) {
        console.error(err);
        setStatusError("Could not load your account and subscription status. Please try again.");
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    fetchDashboardData();
  }, [router]);

  const [qrCodeLoaded, setQrCodeLoaded] = useState(false);
  const qrRef = useRef<any>(null);
  const qrCode = useRef<any>(null);

  const b = businessData || {
    name: "Your Business",
    tagline: "Premium Experience",
    category: "Restaurant",
    phone_number: "+1 234 567 8900",
    website: "yourwebsite.com",
    google_review_url: "google.com",
    address: "India",
    primaryColor: "#1a8a3c",
    logo: null,
  };

  const user = {
    plan: userData?.plan || b?.plan || "trial",
    trialEndsAt:
      userData?.trial_ends_at || b?.trialEndsAt || null,
    subscription_status: userData?.subscription_status || (userData?.plan === "premium" ? "Active" : "Trial"),
    current_period_end: userData?.current_period_end || null,
    billing_cycle: userData?.billing_cycle || null,
    trial_blocked: Boolean(userData?.trial_blocked),
  };

  const formatPlanName = (plan?: string | null) => {
    const p = (plan || "").toLowerCase();
    if (p === "premium") return "Premium";
    if (p === "basic") return "Basic";
    if (p === "trial") return "Free Trial";
    if (p === "expired") return "Expired";
    return plan || "—";
  };

  const formatPlanDuration = (plan?: string | null, cycle?: string | null) => {
    if ((plan || "").toLowerCase() === "trial") return "Free trial";
    if (cycle === "1-year") return "1 Year";
    if (cycle === "2-year") return "2 Years";
    if (cycle === "yearly") return "1 Year";
    if (cycle === "quarterly") return "Quarterly";
    if (cycle === "monthly") return "Monthly";
    return cycle || "—";
  };

  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradePlan, setUpgradePlan] = useState<"basic" | "premium">("basic");
  const [activeTab, setActiveTab] = useState<
    "overview" | "reviews" | "qr" | "analytics" | "subscription" | "settings"
  >("overview");

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const openUpgradeModal = (plan: "basic" | "premium") => {
    setUpgradePlan(plan);
    setUpgradeModalOpen(true);
  };

  const fallbackSlug = (b.name || "business")
    .toLowerCase()
    .replace(/\s+/g, "-");
  const reviewUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/r/${b.slug || b.qr_slug || fallbackSlug}`
      : `https://glowqr.com/r/${b.slug || b.qr_slug || fallbackSlug}`;

  useEffect(() => {
    // Legacy qr-code-styling removed in favor of qrcode.react
    setQrCodeLoaded(true);
  }, [reviewUrl, b.logo_url, b.primaryColor, user.plan, loading]);

  const handleDownloadPng = () => {
    const canvas = document.getElementById("active-qr-canvas") as HTMLCanvasElement;
    if (canvas) {
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(b.name || "glowqr").toLowerCase().replace(/\s+/g, "-")}-qr.png`;
      a.click();
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(reviewUrl).then(() => {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("glowqr_business_data");
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center dashboard-root">
        <div className="w-12 h-12 rounded-full border-4 border-slate-200 border-t-slate-900 animate-spin" />
      </div>
    );
  }

  if (statusError) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 dashboard-root">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center shadow-sm space-y-4">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">Unable to load dashboard</h2>
          <p className="text-sm text-slate-600">{statusError}</p>
          <button
            onClick={fetchDashboardData}
            className="px-6 py-2.5 bg-slate-900 text-white rounded-xl font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#F8FAFC] flex font-sans dashboard-root"
      suppressHydrationWarning
    >
      <style>{`
        .dashboard-root, .dashboard-root * {
          font-family: 'Google Sans', 'Plus Jakarta Sans', 'Roboto', sans-serif !important;
        }
        .dashboard-root h1, .dashboard-root h2, .dashboard-root h3, .dashboard-root h4 {
          font-family: 'Google Sans', 'Plus Jakarta Sans', 'Roboto', sans-serif !important;
          letter-spacing: -0.02em;
        }
      `}</style>
  
        {/* Sidebar */}
        <aside className={`print:hidden bg-white border-r border-slate-200 flex flex-col shadow-sm h-screen overflow-y-auto sticky top-0 transition-all duration-300 ${isSidebarCollapsed ? 'w-20 p-4' : 'w-64 p-6'}`}>
          <div className={`flex items-center mb-10 ${isSidebarCollapsed ? 'justify-center' : 'justify-between'} px-2`}>
            {!isSidebarCollapsed ? (
              <>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white shadow-md flex-shrink-0">
                    <QrCode className="w-6 h-6" />
                  </div>
                  <span className="text-xl font-black tracking-tight text-slate-900 whitespace-nowrap">
                    GlowQR
                  </span>
                </div>
                <button onClick={() => setIsSidebarCollapsed(true)} className="text-slate-400 hover:text-slate-600 transition-colors hidden md:block" title="Collapse Sidebar">
                  <Menu className="w-5 h-5" />
                </button>
              </>
            ) : (
              <button onClick={() => setIsSidebarCollapsed(false)} className="text-slate-700 hover:text-slate-900 transition-colors hidden md:block p-2 bg-slate-100 rounded-xl shadow-sm" title="Expand Sidebar">
                <Menu className="w-6 h-6" />
              </button>
            )}
          </div>

        <nav className="flex-1 space-y-1">
          {[
            {
              id: "overview",
              icon: LayoutDashboard,
              label: "Overview",
              action: () => setActiveTab("overview"),
            },
            {
              id: "onboarding",
              icon: Settings,
              label: "Onboarding Setup",
              action: () => router.push("/onboarding"),
            },
            {
              id: "analytics",
              icon: BarChart3,
              label: "Analytics",
              action: () => setActiveTab("analytics"),
            },
            {
              id: "reviews",
              icon: MessageSquare,
              label: "Reviews",
              action: () => setActiveTab("reviews"),
            },
            {
              id: "subscription",
              icon: Star,
              label: "Subscription",
              action: () => setActiveTab("subscription"),
            },
            {
              id: "ai_profile",
              icon: Sparkles,
              label: "AI Profile (Pilot)",
              action: () => window.open(`/business/${b?.slug}`, "_blank"),
            },
            {
              id: "settings",
              icon: Settings,
              label: "Settings",
              action: () => setActiveTab("settings"),
            },
          ].map((item) => {
              if (item.id === "ai_profile" && b?.slug !== "house-of-aadayein-a4d823") return null;
              return (
              <button
                key={item.label}
                onClick={item.action}
                title={isSidebarCollapsed ? item.label : undefined}
                className={`w-full flex items-center ${isSidebarCollapsed ? 'justify-center p-3' : 'gap-3 px-4 py-3'} rounded-xl text-sm font-bold transition-all ${activeTab === item.id || (item.id === "qr" && activeTab === "overview") ? "bg-slate-900 text-white shadow-md" : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"}`}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {!isSidebarCollapsed && <span>{item.label}</span>}
              </button>
            )})}
          </nav>
  
          <button
            onClick={handleLogout}
            title={isSidebarCollapsed ? "Logout" : undefined}
            className={`mt-auto flex items-center ${isSidebarCollapsed ? 'justify-center p-3' : 'gap-3 px-4 py-3'} rounded-xl text-sm font-bold text-red-500 hover:text-red-600 hover:bg-red-50 transition-all`}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!isSidebarCollapsed && <span>Logout</span>}
          </button>
        </aside>

      {/* Main Content */}
      <main className="flex-1 p-10 overflow-y-auto relative">
        {user.trial_blocked && (
          <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3 text-amber-900">
              <AlertCircle className="w-5 h-5 shrink-0 text-amber-600" />
              <span className="text-sm font-semibold">
                A trial was already used for this business. Choose a plan to continue.
              </span>
            </div>
            <Link
              href="/pricing"
              className="shrink-0 inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 transition-colors"
            >
              Choose a plan →
            </Link>
          </div>
        )}
        
        {!isOnboarded ? (
          <div className="w-full h-full flex flex-col items-center justify-center pt-10">
            <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-200 max-w-lg text-center">
              <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6 text-amber-600">
                <AlertCircle className="w-10 h-10" />
              </div>
              <h2 className="text-3xl font-black text-slate-900 mb-4">
                Complete Your Setup
              </h2>
              <p className="text-slate-500 mb-8 leading-relaxed">
                You need to finish setting up your business profile before you can access the dashboard and view your analytics.
              </p>

              <div className="space-y-4">
                <button
                  onClick={() => router.push("/onboarding")}
                  className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                >
                  Resume Onboarding <ChevronRight className="w-5 h-5" />
                </button>
                <button
                  onClick={() => window.open("/onboarding/tutorial", "_blank")}
                  className="w-full py-4 border-2 border-slate-200 rounded-2xl font-bold text-slate-700 hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                >
                  Watch Tutorial Video
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
        {/* Renewal Banners */}
        {renewalStatus && (
          <div className="w-full mb-6">
            {renewalStatus.pending_renewal && (
              <div className="w-full bg-blue-50 border border-blue-200 rounded-xl px-6 py-4 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-600" />
                  <p className="text-blue-800 font-medium">🕐 Renewal request received. We'll activate your plan within a few hours.</p>
                </div>
              </div>
            )}
            
            {!renewalStatus.pending_renewal && renewalStatus.is_expired && (
              <div className="w-full bg-red-50 border border-red-200 rounded-xl px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <p className="text-red-800 font-medium">🔴 Your plan has expired. Your QR code is currently inactive.</p>
                </div>
                <button 
                  onClick={() => setIsRenewalModalOpen(true)}
                  className="whitespace-nowrap px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors"
                >
                  Renew Now
                </button>
              </div>
            )}

            {!renewalStatus.pending_renewal && !renewalStatus.is_expired && renewalStatus.is_expiring_soon && (
              <div className="w-full bg-yellow-50 border border-yellow-200 rounded-xl px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-yellow-600" />
                  <p className="text-yellow-800 font-medium">
                    ⚠️ Your {renewalStatus.plan} plan expires in {renewalStatus.days_remaining} days.
                  </p>
                </div>
                <button 
                  onClick={() => setIsRenewalModalOpen(true)}
                  className="whitespace-nowrap px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-lg transition-colors"
                >
                  Renew Now
                </button>
              </div>
            )}
          </div>
        )}

        <UpgradeModal
          isOpen={upgradeModalOpen}
          onClose={() => setUpgradeModalOpen(false)}
          defaultPlan={upgradePlan}
        />

        {user.plan === "expired" && (
          <div className="absolute inset-0 z-40 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center pt-20 pb-20">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl border border-slate-200 max-w-md text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6 text-red-600">
                <Lock className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-black text-slate-900 mb-2">
                Your plan has expired
              </h2>
              <p className="text-slate-600 mb-8">
                Upgrade to continue accessing your dashboard
              </p>

              <div className="space-y-3 mb-6">
                <button
                  onClick={() => openUpgradeModal("premium")}
                  className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all"
                >
                  Upgrade to Premium (₹2,000/year)
                </button>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Your QR code still works for customers (Basic scan)
              </p>
            </div>
          </div>
        )}

        {activeTab === "subscription" && (
          <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">
              Subscription Details
            </h1>
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">
                    Current Plan:{" "}
                    <span className="text-[#1A8A3C]">
                      {formatPlanName(user.plan)}
                    </span>
                  </h2>
                  {user.plan === "trial" && (
                    <p className="text-slate-500 font-medium text-lg">
                      Trial ends in {analyticsSummary?.trial_days_left || 3}{" "}
                      days
                    </p>
                  )}
                </div>
                {(user.plan === "trial" || user.plan === "basic") && (
                  <button
                    onClick={() => openUpgradeModal("premium")}
                    className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all"
                  >
                    Upgrade Plan
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                  <h3 className="font-bold text-slate-700 mb-2">
                    Status
                  </h3>
                  <p className="text-slate-900 text-xl font-black capitalize">
                    {user.subscription_status || "Trial"}
                  </p>
                </div>
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                  <h3 className="font-bold text-slate-700 mb-2">
                    Plan Duration
                  </h3>
                  <p className="text-slate-900 text-xl font-black">{formatPlanDuration(user.plan, user.billing_cycle)}</p>
                </div>
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                  <h3 className="font-bold text-slate-700 mb-2">
                    Valid Until
                  </h3>
                  <p className="text-slate-900 text-xl font-black">
                    {user.plan === "trial"
                      ? "Upgrade required"
                      : user.current_period_end 
                        ? new Date(user.current_period_end).toLocaleDateString("en-US", { year: 'numeric', month: 'short', day: 'numeric' })
                        : "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <SettingsTab user={userData} business={businessData} onUpdate={() => window.location.reload()} />
        )}

        {activeTab === "reviews" && (
          <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h2 className="text-2xl font-black text-slate-900 mb-6">All Reviews</h2>
            
            {user.plan === 'premium' && analyticsSummary?.flagged_count > 0 && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-amber-900 text-sm">Action Recommended: Review Bomb Detected</h4>
                  <p className="text-sm text-amber-800 mt-1">
                    {analyticsSummary.flagged_count} sessions were flagged as suspicious and excluded from your organic rating. Check your Analytics tab to download the evidence report to dispute them on Google.
                  </p>
                </div>
              </div>
            )}
            
            {(!analyticsSummary?.all_reviews || analyticsSummary.all_reviews.length === 0) ? (
              <div className="p-12 text-center bg-slate-50 rounded-3xl border border-slate-200">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
                  <MessageSquare className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">No reviews yet</h3>
                <p className="text-slate-500 text-sm">When customers scan your QR code and leave a review, they will appear here.</p>
              </div>
            ) : (
                <div className="grid gap-4 max-h-[800px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200">
                  {analyticsSummary.all_reviews.map((rev: any, i: number) => {
                  const isPositive = (rev.overall_rating || 5) >= 3;
                  const bgColor = isPositive ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200";
                  const starColor = isPositive ? "text-emerald-500" : "text-red-500";
                  const statusBg = rev.redirected_to_google ? "bg-blue-100 text-blue-800" : "bg-slate-200 text-slate-600";
                  
                  return (
                  <div key={i} className={`p-6 rounded-[2rem] border shadow-sm ${bgColor}`}>
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-4">
                        <div className={`flex items-center gap-1 ${starColor}`}>
                          {Array.from({ length: 5 }).map((_, j) => (
                            <Star key={j} className={`w-4 h-4 ${j < (rev.overall_rating || 5) ? 'fill-current' : 'text-slate-300'}`} />
                          ))}
                        </div>
                        <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${statusBg}`}>
                          {rev.redirected_to_google ? "Posted on Google" : "Not posted"}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-slate-400">
                        {rev.created_at ? new Date(rev.created_at).toLocaleDateString() : 'Recent'}
                      </span>
                    </div>
                    {rev.selected_items && rev.selected_items.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {rev.selected_items.map((item: string, j: number) => (
                          <span key={j} className="px-2 py-1 bg-white text-slate-600 rounded-md text-[10px] font-bold tracking-wider uppercase shadow-sm">
                            {item}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="text-sm text-slate-700 leading-relaxed italic">
                      "{rev.review_text || `Customer left a rating.`}"
                    </p>
                  </div>
                )})}
              </div>
            )}
          </div>
        )}

        {(activeTab === "overview" || activeTab === "qr") && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <OverviewTab 
              user={user} 
              b={b} 
              analyticsSummary={analyticsSummary} 
              qrCodes={qrCodes} 
              openUpgradeModal={openUpgradeModal} 
              setActiveTab={setActiveTab} 
              reviewUrl={reviewUrl} 
            />
          </div>
        )}

        {activeTab === "analytics" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 w-full overflow-x-hidden">
            <AnalyticsTab businessId={b?.id} businessData={b} />
          </div>
        )}
          </>
        )}
              </main>
      
      {/* Renewal Modal */}
      {isRenewalModalOpen && (
        <RenewalModal 
          isOpen={isRenewalModalOpen} 
          onClose={() => setIsRenewalModalOpen(false)} 
          currentPlan={renewalStatus?.plan}
        />
      )}
    </div>
  );
}

function Building2(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
      <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" />
      <path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" />
      <path d="M10 6h4" />
      <path d="M10 10h4" />
      <path d="M10 14h4" />
      <path d="M10 18h4" />
    </svg>
  );
}
