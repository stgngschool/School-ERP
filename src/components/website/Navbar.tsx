"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Phone,
  Mail,
  MapPin,
  LogIn,
  Menu,
  X,
  GraduationCap,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  UserCheck,
  ArrowUpRight,
  Bell,
  Clock,
  BookOpen,
  FileSpreadsheet,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ActiveTabKey } from "./SchoolWebsite";

interface NavbarProps {
  onOpenEnquiryModal?: () => void;
  user?: any;
  activeRole?: string | null;
  onGoToPortal?: () => void;
  activeTabKey?: ActiveTabKey;
  onTabSelect?: (tab: ActiveTabKey) => void;
}

export default function Navbar({
  onOpenEnquiryModal,
  user,
  activeRole,
  onGoToPortal,
  activeTabKey = "HOME",
  onTabSelect,
}: NavbarProps) {
  const [mounted, setMounted] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  // Sliding Liquid Pill State & Refs (true leading/trailing-edge elastic rubber physics)
  const navContainerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const pillInitializedRef = useRef(false);
  const lastObservedWidthRef = useRef<number | null>(null);
  const lastLeftRef = useRef<number>(0);
  const hasTabSelect = Boolean(onTabSelect);
  const [pillStyle, setPillStyle] = useState<{
    left: number;
    right: number;
    opacity: number;
    animate: boolean;
    direction: "left" | "right";
    distance: number;
  }>({
    left: 0,
    right: 0,
    opacity: 0,
    animate: false,
    direction: "right",
    distance: 0,
  });

  const getPillTransition = (direction: "left" | "right", distance: number, animate: boolean) => {
    if (!animate) return "none";
    const leadProp = direction === "right" ? "right" : "left";
    const trailProp = direction === "right" ? "left" : "right";

    // Distance-scaled elastic rubber physics so overshoot stays ~4-10px
    // and long jumps (Home <-> Contact) glide smoothly without inverting or leaving the track.
    let leadMs = 230;
    let trailMs = 350;
    let leadEase = "cubic-bezier(0.25, 1, 0.4, 1.3)";
    let trailEase = "cubic-bezier(0.3, 1, 0.45, 1.2)";

    if (distance > 360) {
      leadMs = 350;
      trailMs = 420;
      leadEase = "cubic-bezier(0.22, 1, 0.36, 1.03)";
      trailEase = "cubic-bezier(0.26, 1, 0.42, 1.02)";
    } else if (distance > 160) {
      leadMs = 290;
      trailMs = 390;
      leadEase = "cubic-bezier(0.22, 1, 0.38, 1.1)";
      trailEase = "cubic-bezier(0.28, 1, 0.42, 1.07)";
    }

    return `${leadProp} ${leadMs}ms ${leadEase}, ${trailProp} ${trailMs}ms ${trailEase}, opacity 180ms ease`;
  };

  const navLinks: { name: string; shortName?: string; href: string; key: ActiveTabKey }[] = [
    { name: "Home", href: "/", key: "HOME" },
    { name: "About Us", shortName: "About", href: "/about", key: "ABOUT" },
    { name: "Academics", href: "/academics", key: "ACADEMICS" },
    { name: "Notice Board", shortName: "Notices", href: "/notices", key: "NOTICES" },
    { name: "Facilities", href: "/facilities", key: "FACILITIES" },
    { name: "Admissions", href: "/admissions", key: "ADMISSIONS" },
    { name: "Gallery & Videos", shortName: "Gallery", href: "/gallery", key: "GALLERY" },
    { name: "Contact", href: "/contact", key: "CONTACT" },
  ];

  // Keep latest measurement function accessible to mount-only ResizeObserver / window resize
  const updatePillRef = useRef<(forceSnap?: boolean) => void>(() => {});
  updatePillRef.current = (forceSnap = false) => {
    const activeIndex = navLinks.findIndex((link) => {
      if (hasTabSelect) {
        return activeTabKey === link.key;
      }
      return pathname === link.href;
    });

    const containerEl = navContainerRef.current;
    const activeEl = activeIndex !== -1 ? itemRefs.current[activeIndex] : null;
    if (!containerEl || !activeEl) return;

    const containerRect = containerEl.getBoundingClientRect();
    const activeRect = activeEl.getBoundingClientRect();
    if (activeRect.width <= 0) return;

    const left = activeRect.left - containerRect.left - containerEl.clientLeft;
    const right = Math.max(0, containerEl.clientWidth - (left + activeRect.width));

    const delta = left - lastLeftRef.current;
    const shouldAnimate = pillInitializedRef.current && !forceSnap && Math.abs(delta) > 0.5;
    const direction: "left" | "right" = delta >= 0 ? "right" : "left";
    pillInitializedRef.current = true;
    lastLeftRef.current = left;

    setPillStyle({
      left,
      right,
      opacity: 1,
      animate: shouldAnimate,
      direction,
      distance: Math.abs(delta),
    });
  };

  // Animate Liquid Sliding Pill on tab/route change
  useEffect(() => {
    setMounted(true);
    updatePillRef.current(false);
  }, [activeTabKey, pathname, hasTabSelect]);

  // Snap only on genuine container resize or initial font load (never on tab click)
  useEffect(() => {
    const handleResize = () => updatePillRef.current(true);
    window.addEventListener("resize", handleResize);

    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined" && navContainerRef.current) {
      resizeObserver = new ResizeObserver((entries) => {
        const nextWidth = entries[0]?.contentRect?.width ?? 0;
        if (lastObservedWidthRef.current === null) {
          lastObservedWidthRef.current = nextWidth;
          return;
        }
        if (Math.abs(nextWidth - lastObservedWidthRef.current) > 1) {
          lastObservedWidthRef.current = nextWidth;
          updatePillRef.current(true);
        }
      });
      resizeObserver.observe(navContainerRef.current);
    }

    if (typeof document !== "undefined" && (document as any).fonts && (document as any).fonts.status !== "loaded") {
      (document as any).fonts.ready.then(() => {
        updatePillRef.current(true);
      });
    }

    return () => {
      window.removeEventListener("resize", handleResize);
      resizeObserver?.disconnect();
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleEnquiryClick = () => {
    if (onOpenEnquiryModal) {
      onOpenEnquiryModal();
    } else if (onTabSelect) {
      onTabSelect("ADMISSIONS");
    } else {
      window.location.href = "/admissions";
    }
  };

  const handleLinkClick = (e: React.MouseEvent, link: (typeof navLinks)[0]) => {
    if (onTabSelect) {
      e.preventDefault();
      onTabSelect(link.key);
      setMobileMenuOpen(false);
    }
  };

  const isLinkActive = (link: (typeof navLinks)[0]) => {
    if (onTabSelect) {
      return activeTabKey === link.key;
    }
    return pathname === link.href;
  };

  const handleLoginClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (user && activeRole) {
      if (onGoToPortal) {
        onGoToPortal();
      } else {
        window.location.href = "/?view=erp";
      }
    } else {
      window.location.href = "/login";
    }
  };

  const { schoolInfo } = useAuth();

  const DEFAULT_MARQUEE =
    "Admissions Open for Session 2026-2027 (Nursery to Class 8th) • U.P. Govt. Recognized • UDISE: 09670707502";

  const [schoolData, setSchoolData] = useState<any>({
    phone: "9452824318",
    email: "stgng2005@gmail.com",
    schoolTimings: "8:00 AM - 1:30 PM",
    marqueeText: DEFAULT_MARQUEE,
  });

  useEffect(() => {
    fetch("/api/school", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setSchoolData(data);
      })
      .catch(() => {});
  }, []);

  // Hydration-safe: use server-safe fallback until client mounts
  const liveMarquee =
    mounted && schoolInfo?.marqueeText !== undefined && schoolInfo?.marqueeText !== ""
      ? schoolInfo.marqueeText
      : schoolData.marqueeText || DEFAULT_MARQUEE;

  const livePhone = (mounted && schoolInfo?.phone) || schoolData.phone || "9452824318";
  const liveEmail = (mounted && schoolInfo?.email) || schoolData.email || "stgng2005@gmail.com";
  const liveTimings = (mounted && schoolInfo?.schoolTimings) || schoolData.schoolTimings || "8:00 AM - 1:30 PM";

  return (
    <header className="sticky top-0 z-50 w-full transition-all duration-300 font-sans shadow-xs">
      {/* ─── Top Urgent Bulletin Strip ─── */}
      <div className="bg-slate-950 text-slate-200 text-xs py-1.5 px-4 sm:px-6 border-b border-slate-800/80">
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto flex items-center justify-between gap-4">
          {/* Left: Ticker / Alert */}
          <div className="flex items-center gap-2.5 overflow-hidden min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase tracking-wider shrink-0 border border-amber-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span>Notice</span>
            </span>
            <Link
              href="/notices"
              suppressHydrationWarning
              onClick={(e) => {
                if (onTabSelect) {
                  e.preventDefault();
                  onTabSelect("NOTICES");
                }
              }}
              className="text-xs font-medium text-slate-300 truncate hover:text-white transition-colors"
            >
              {liveMarquee}
            </Link>
          </div>

          {/* Right: Quick Contact & Timings (Desktop) */}
          <div suppressHydrationWarning className="hidden md:flex items-center gap-4 xl:gap-6 text-[11px] font-semibold text-slate-400 shrink-0">
            <a
              href={`tel:${livePhone}`}
              suppressHydrationWarning
              className="flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-400" />
              <span suppressHydrationWarning>+91 {livePhone}</span>
            </a>
            <a
              href={`mailto:${liveEmail}`}
              suppressHydrationWarning
              className="flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-indigo-400" />
              <span suppressHydrationWarning>{liveEmail}</span>
            </a>
            <div suppressHydrationWarning className="flex items-center gap-1.5 text-slate-400">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span suppressHydrationWarning>{liveTimings}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Logged-In User Banner ─── */}
      {mounted && user && activeRole && (
        <div className="bg-indigo-900 text-indigo-100 py-1.5 px-4 sm:px-6 text-xs font-medium border-b border-indigo-800 shadow-inner">
          <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 truncate">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span className="truncate text-xs">
                Logged in as <strong>{user.name || user.username}</strong> ({activeRole})
              </span>
            </div>
            {onGoToPortal ? (
              <button
                onClick={onGoToPortal}
                className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer shrink-0"
              >
                <span>ERP Dashboard</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <Link
                href="/?view=erp"
                className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer shrink-0"
              >
                <span>ERP Dashboard</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* ─── Main Navigation Bar with iOS Liquid Sliding Capsule ─── */}
      <nav
        className={`w-full transition-all duration-300 ${
          isScrolled
            ? "bg-white/95 backdrop-blur-md shadow-md border-b border-slate-200/90 py-2 sm:py-2.5"
            : "bg-white border-b border-slate-200/80 py-2.5 sm:py-3"
        }`}
      >
        <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
          {/* 1. Left: School Brand & Crest */}
          <Link
            href="/"
            onClick={(e) => {
              if (onTabSelect) {
                e.preventDefault();
                onTabSelect("HOME");
              }
            }}
            className="flex items-center gap-2 sm:gap-2.5 group shrink-0 min-w-0"
          >
            <img
              src="/logo.png"
              alt="St. GNG School Logo"
              className="h-9 sm:h-11 md:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105 shrink-0"
              onError={(e) => {
                (e.target as HTMLElement).style.display = "none";
              }}
            />
            <div className="flex flex-col justify-center min-w-0">
              <span className="text-sm sm:text-base lg:text-lg xl:text-xl font-black text-slate-900 tracking-tight leading-tight truncate">
                St. G.N.G. School
              </span>
              <p className="text-[9px] sm:text-[10px] xl:text-[11px] font-bold text-slate-500 tracking-normal mt-0.5 truncate">
                <span className="hidden 2xl:inline">Salarpur, Varanasi • Estd. 2005 (Nursery to 8th)</span>
                <span className="2xl:hidden">Salarpur, Varanasi</span>
              </p>
            </div>
          </Link>

          {/* 2. Center: iOS Liquid Sliding Capsule Navigation Island (Screens >= 1024px) */}
          <div className="hidden lg:flex items-center justify-center shrink-0 mx-auto px-1">
            <div
              ref={navContainerRef}
              className="relative flex items-center p-1 rounded-2xl bg-slate-100/85 backdrop-blur-md border border-slate-200/80 shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)]"
            >
              {/* 🌊 ColorOS-Style Elastic Rubber Pill (leading edge sprints, trailing edge snaps after) */}
              <div
                className="absolute top-1 bottom-1 rounded-xl pointer-events-none"
                style={{
                  left: `${pillStyle.left}px`,
                  right: `${pillStyle.right}px`,
                  opacity: pillStyle.opacity,
                  transition: getPillTransition(pillStyle.direction, pillStyle.distance, pillStyle.animate),
                  willChange: "left, right",
                  background:
                    "linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(243, 246, 255, 0.88) 100%)",
                  boxShadow:
                    "inset 0 1.5px 1px 0 rgba(255, 255, 255, 1), 0 5px 16px -1px rgba(99, 102, 241, 0.2), 0 2px 4px -1px rgba(0, 0, 0, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.95)",
                }}
              >
                {/* Liquid Glass Top Sheen & Rim Highlight */}
                <div className="absolute inset-x-2 top-0.5 h-[45%] rounded-t-lg bg-gradient-to-b from-white/90 to-transparent pointer-events-none opacity-90" />
              </div>

              {navLinks.map((link, idx) => {
                const active = isLinkActive(link);
                return (
                  <Link
                    key={link.name}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link)}
                    className={`relative z-10 inline-flex items-center justify-center px-2.5 xl:px-3.5 py-1.5 text-xs lg:text-[11.5px] xl:text-[13px] font-bold rounded-xl transition-colors duration-200 whitespace-nowrap cursor-pointer select-none leading-none ${
                      active
                        ? "text-indigo-600"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <span className="hidden 2xl:inline">{link.name}</span>
                    <span className="2xl:hidden">{link.shortName || link.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* 3. Right: Action CTAs & Navigation Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 xl:gap-2.5 shrink-0 pr-1 sm:pr-0">
            {/* Enquiry Button: visible on wide screens (>= 1536px), while "Admissions" tab is always in center capsule */}
            <button
              onClick={handleEnquiryClick}
              className="hidden 2xl:flex px-2.5 xl:px-3.5 py-1.5 xl:py-2 rounded-xl text-xs font-extrabold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 shadow-xs transition-all cursor-pointer whitespace-nowrap items-center gap-1.5"
            >
              <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
              <span>Enquiry</span>
            </button>

            {/* Examination Result Desk Direct CTA - Compact on Mobile, Full on Tablet/Desktop */}
            <button
              onClick={(e) => {
                if (onTabSelect) {
                  e.preventDefault();
                  onTabSelect("RESULTS");
                } else {
                  window.location.href = "/?tab=results";
                }
              }}
              className="px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-black text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 shadow-xs transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap active:scale-95"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-600" />
              <span className="hidden xs:inline sm:inline">Results</span>
            </button>

            {/* Always-visible Portal Login Button */}
            <Link
              href={mounted && user && activeRole ? "/?view=erp" : "/login"}
              onClick={(e) => {
                if (mounted && user && activeRole && onGoToPortal) {
                  e.preventDefault();
                  onGoToPortal();
                }
              }}
              className="px-2.5 sm:px-3 xl:px-4 py-1.5 xl:py-2 rounded-xl text-xs font-black text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{mounted && user && activeRole ? "Portal ERP" : "Login"}</span>
            </Link>

            {/* Menu Hamburger Toggle (Visible on screens < 1024px) */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation"
              className="lg:hidden p-1.5 sm:p-2 rounded-xl text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer flex items-center justify-center shrink-0"
            >
              {mobileMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
          </div>
        </div>

        {/* ─── Slide-out Drawer (Visible on screens < 1024px when toggled) ─── */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3 animate-fade-in shadow-xl">
            <div className="grid grid-cols-2 gap-1.5 pb-2 border-b border-slate-100">
              {navLinks.map((link) => {
                const active = isLinkActive(link);
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link)}
                    className={`px-3 py-2 text-xs font-bold rounded-lg transition-colors flex items-center justify-between whitespace-nowrap cursor-pointer ${
                      active
                        ? "bg-indigo-50 text-indigo-700 font-black"
                        : "text-slate-700 hover:bg-indigo-50 hover:text-indigo-600"
                    }`}
                  >
                    <span>{link.name}</span>
                    <ChevronRight className="w-3 h-3 text-slate-400" />
                  </Link>
                );
              })}
            </div>

            <div className="space-y-2 pt-1">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleEnquiryClick();
                }}
                className="w-full py-2.5 rounded-xl text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <GraduationCap className="w-4 h-4" />
                <span>Apply for Admission 2026-27 (Nursery to 8th)</span>
              </button>

              <Link
                href={mounted && user && activeRole ? "/?view=erp" : "/login"}
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{mounted && user && activeRole ? "Open School ERP Dashboard" : "School ERP & Parent Portal Login"}</span>
              </Link>
            </div>

            <div className="pt-2 text-[11px] text-slate-500 flex flex-col gap-1">
              <p className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">Salarpur, Rasulgarh, Varanasi - 221007</span>
              </p>
              <p className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>Helpline: +91 {livePhone}</span>
              </p>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
