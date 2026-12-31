"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { getOptimizedImageUrl } from "@/lib/cloudinary";
import {
  GraduationCap,
  ShieldCheck,
  Award,
  Users,
  ArrowRight,
  CheckCircle2,
  FileText,
  BookOpen,
  MapPin,
  Laptop,
  PhoneCall,
} from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";

interface HeroSectionProps {
  onOpenEnquiry: () => void;
  onOpenAdmissionForm?: () => void;
}

export default function HeroSection({ onOpenEnquiry, onOpenAdmissionForm }: HeroSectionProps) {
  const [heroImage, setHeroImage] = useState<string>(
    "https://res.cloudinary.com/ec4srd3k/image/upload/v1788449371/school_website/hmwpzxl2utdpplrtzbwe.jpg"
  );

  useEffect(() => {
    fetch(`/api/website-media?t=${Date.now()}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.hero?.bannerImage) {
          setHeroImage(data.hero.bannerImage);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-slate-100/90 via-slate-50 to-white text-slate-900 pt-4 pb-8 sm:pt-6 sm:pb-10 lg:py-8 xl:py-12 border-b border-slate-200/90"
    >
      <div className="max-w-7xl 2xl:max-w-[1440px] mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 xl:gap-12 items-center">
          {/* Left Column: Core School Information, Mobile Visual & Actions */}
          <div className="lg:col-span-7 space-y-3.5 sm:space-y-4 text-center lg:text-left">
            {/* Government Official Recognition Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-emerald-50 border border-emerald-300/80 shadow-xs text-emerald-900 text-[10px] sm:text-xs font-black max-w-full text-left">
              <span className="flex h-2 w-2 rounded-full bg-emerald-600 shrink-0 animate-pulse" />
              <span className="truncate sm:whitespace-normal">
                उत्तर प्रदेश बेसिक शिक्षा परिषद से मान्यता प्राप्त • UDISE: 09670707502
              </span>
            </div>

            {/* Main Headline */}
            <div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-[2.2rem] xl:text-[2.65rem] 2xl:text-5xl font-black text-slate-950 tracking-tight leading-[1.18]">
                संस्कार, अनुशासन और <br />
                <span className="text-[#0f285a]">आधुनिक शिक्षा</span> का 21 वर्षों से केंद्र
              </h1>
              <div className="flex items-center justify-center lg:justify-start gap-1.5 pt-1.5 text-slate-700 font-extrabold text-xs sm:text-sm">
                <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-600 shrink-0" />
                <span>St. G.N.G. School — सलारपुर, रसूलगढ़, वाराणसी (Estd. 2005)</span>
              </div>
            </div>

            {/* ─── MOBILE-FIRST HERO PHOTO (Full 4-story building visible without clipping) ─── */}
            <div className="lg:hidden relative rounded-2xl overflow-hidden border-2 border-white shadow-md bg-slate-950 my-3">
              <div className="relative aspect-[4/3.9] w-full">
                <img
                  src={getOptimizedImageUrl(heroImage, 800)}
                  alt="St. G.N.G. School Building Salarpur Varanasi"
                  className="w-full h-full object-cover object-center"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/images/st_gng_school_building.jpg";
                  }}
                />
                {/* Top Pill on Mobile Image */}
                <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
                  <span className="px-2.5 py-0.5 rounded-lg bg-slate-950/80 backdrop-blur-md text-amber-300 text-[9px] font-black uppercase tracking-wider border border-white/20">
                    🏛️ Estd. 2005
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-emerald-700/90 backdrop-blur-md text-white text-[9px] font-black uppercase tracking-wider border border-emerald-400/30">
                    Govt. Recognized
                  </span>
                </div>
                {/* Bottom Gradient Label */}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-transparent p-3 pt-6 text-white text-left">
                  <p className="text-xs font-black text-amber-300">St. G.N.G. School Campus</p>
                  <p className="text-[10px] text-slate-200">सलारपुर, रसूलगढ़ (वाराणसी) • नर्सरी से 8वीं</p>
                </div>
              </div>
            </div>

            {/* Subtitle */}
            <p className="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed max-w-xl mx-auto lg:mx-0">
              सलारपुर और वाराणसी के स्थानीय परिवारों का 21 वर्षों से अटूट विश्वास।
              <strong> नर्सरी से कक्षा 8वीं</strong> तक अनुभवी शिक्षकों द्वारा व्यक्तिगत देखभाल, कम्प्यूटर शिक्षा
              और भारतीय संस्कारों के साथ मजबूत बुनियादी शिक्षा।
            </p>

            {/* ─── 3 Highlights in a COMPACT 1-Row Grid ─── */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-1 max-w-xl mx-auto lg:mx-0">
              <div className="p-2 sm:p-3 xl:p-3.5 rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-2xs text-center sm:text-left flex flex-col items-center sm:items-start min-w-0">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-indigo-50 text-indigo-900 flex items-center justify-center mb-1 sm:mb-2 font-black border border-indigo-100 shrink-0">
                  <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <h4 className="text-[10px] sm:text-xs xl:text-[13px] font-black text-slate-900 leading-tight truncate sm:whitespace-normal">Nursery - 8th</h4>
                <p className="text-[9px] sm:text-[10px] text-slate-500 font-medium mt-0.5 hidden sm:block truncate">बेसिक शिक्षा परिषद</p>
              </div>

              <div className="p-2 sm:p-3 xl:p-3.5 rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-2xs text-center sm:text-left flex flex-col items-center sm:items-start min-w-0">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center mb-1 sm:mb-2 font-black border border-emerald-100 shrink-0">
                  <Laptop className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <h4 className="text-[10px] sm:text-xs xl:text-[13px] font-black text-slate-900 leading-tight truncate sm:whitespace-normal">कम्प्यूटर लैब</h4>
                <p className="text-[9px] sm:text-[10px] text-slate-500 font-medium mt-0.5 hidden sm:block truncate">आधुनिक व स्मार्ट क्लास</p>
              </div>

              <div className="p-2 sm:p-3 xl:p-3.5 rounded-xl sm:rounded-2xl bg-white border border-slate-200 shadow-2xs text-center sm:text-left flex flex-col items-center sm:items-start min-w-0">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center mb-1 sm:mb-2 font-black border border-amber-100 shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <h4 className="text-[10px] sm:text-xs xl:text-[13px] font-black text-slate-900 leading-tight truncate sm:whitespace-normal">CCTV व संस्कार</h4>
                <p className="text-[9px] sm:text-[10px] text-slate-500 font-medium mt-0.5 hidden sm:block truncate">सुरक्षित परिसर</p>
              </div>
            </div>

            {/* ─── Call to Actions & Direct Parent Touchpoints ─── */}
            <div className="space-y-2.5 pt-1">
              {/* Primary Big Online Admission Form Button */}
              {onOpenAdmissionForm ? (
                <button
                  type="button"
                  onClick={onOpenAdmissionForm}
                  className="w-full sm:w-auto px-5 sm:px-6 py-3 sm:py-3.5 rounded-2xl bg-[#0f285a] hover:bg-[#091b3d] text-white font-black text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4 text-amber-400" />
                  <span>ऑनलाइन प्रवेश फॉर्म (Online Admission Form)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <Link
                  href="/admissions"
                  className="w-full sm:w-auto px-5 sm:px-6 py-3 sm:py-3.5 rounded-2xl bg-[#0f285a] hover:bg-[#091b3d] text-white font-black text-xs sm:text-sm shadow-md transition-all inline-flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4 text-amber-400" />
                  <span>ऑनलाइन प्रवेश फॉर्म (Online Admission Form)</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}

              {/* Secondary Touch Actions: WhatsApp, Call, Quick Enquiry */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 sm:gap-2.5">
                <a
                  href="https://wa.me/919452824318?text=%E0%A4%A8%E0%A4%AE%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%87%20St.%20GNG%20School,%20%E0%A4%B9%E0%A4%AE%E0%A5%87%E0%A4%82%20%E0%A4%8F%E0%A4%A1%E0%A4%AE%E0%A4%BF%E0%A4%B6%E0%A4%A8%20%E0%A4%95%E0%A5%87%20%E0%A4%AC%E0%A4%BE%E0%A4%B0%E0%A5%87%20%E0%A4%AE%E0%A5%87%E0%A4%82%20%E0%A4%9C%E0%A4%BE%E0%A4%A8%E0%A4%95%E0%A4%BE%E0%A4%B0%E0%A5%80%20%E0%A4%9A%E0%A4%BE%E0%A4%B9%E0%A4%BF%E0%A4%8F%E0%A5%A4"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 sm:flex-initial px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[11px] sm:text-xs shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 whitespace-nowrap"
                >
                  <WhatsAppIcon className="w-4 h-4 text-white shrink-0" />
                  <span>WhatsApp चैट</span>
                </a>

                <a
                  href="tel:9452824318"
                  className="flex-1 sm:flex-initial px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-[11px] sm:text-xs shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 whitespace-nowrap"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-amber-400" />
                  <span>सीधे कॉल करें</span>
                </a>

                <button
                  type="button"
                  onClick={onOpenEnquiry}
                  className="w-full sm:w-auto px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-extrabold text-[11px] sm:text-xs shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 whitespace-nowrap"
                >
                  <FileText className="w-3.5 h-3.5 text-indigo-900" />
                  <span>प्रवेश पूछताछ (Enquiry)</span>
                </button>
              </div>
            </div>

            {/* Helper Route Notice */}
            <p className="text-[10px] sm:text-[11px] text-slate-500 font-bold pt-1">
              📍 सलारपुर, रसूलगढ़, दीनापुर, रघुनाथपुर एवं खालिसपुर के छात्रों हेतु • सत्र 2026-27 प्रवेश प्रारंभ
            </p>
          </div>

          {/* ─── DESKTOP HERO VISUAL (Right Column, hidden on Mobile) ─── */}
          <div className="hidden lg:block lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Main Photo Frame showcasing the real green building */}
              <div className="relative rounded-3xl overflow-hidden border-4 border-white shadow-2xl bg-slate-900 group">
                <img
                  src={getOptimizedImageUrl(heroImage, 1400)}
                  alt="St. G.N.G. School Building Salarpur Varanasi"
                  className="w-full h-[360px] sm:h-[400px] md:h-[420px] lg:h-[430px] xl:h-[470px] 2xl:h-[520px] max-h-[60vh] object-cover object-top sm:object-center group-hover:scale-102 transition-transform duration-700"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/images/st_gng_school_building.jpg";
                  }}
                />

                {/* Top Glass Badge */}
                <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 flex items-center justify-between pointer-events-none">
                  <span className="px-2.5 sm:px-3 py-1 rounded-xl bg-slate-950/75 backdrop-blur-md text-amber-300 text-[10px] font-black uppercase tracking-wider border border-white/20">
                    🏛️ Estd. 2005
                  </span>
                  <span className="px-2.5 sm:px-3 py-1 rounded-xl bg-emerald-700/85 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-wider border border-emerald-400/30">
                    Govt. Recognized
                  </span>
                </div>

                {/* Bottom Overlay Badge with School Details */}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-transparent p-4 sm:p-5 pt-12 sm:pt-14 text-white">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-black uppercase tracking-wider text-amber-300">
                        St. G.N.G. School
                      </p>
                      <p className="text-sm font-extrabold text-white truncate mt-0.5">
                        सलारपुर, रसूलगढ़ (वाराणसी)
                      </p>
                      <p className="text-[10px] text-slate-300 mt-0.5 truncate">
                        21+ वर्षों से सलारपुर में शिक्षा एवं संस्कारों की अनवरत सेवा
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="inline-block px-2.5 py-1 rounded-lg bg-white/20 backdrop-blur-md text-white text-[10px] font-black uppercase border border-white/30">
                        Nursery to 8th
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ─── 4 Pillar Quick Counter Bar ─── */}
        <div className="mt-6 sm:mt-8 lg:mt-10 pt-4 sm:pt-6 border-t border-slate-200/90 grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3.5 lg:gap-5 text-center">
          <div className="p-3 sm:p-4 rounded-2xl bg-white border border-slate-200 shadow-xs min-w-0">
            <div className="text-lg sm:text-2xl md:text-3xl font-black text-[#0f285a]">2005</div>
            <div className="text-[10px] sm:text-xs font-extrabold text-slate-800 mt-0.5">स्थापना वर्ष (Estd.)</div>
            <p className="text-[9px] sm:text-[10px] text-slate-500 mt-0.5">21+ वर्षों की अनवरत सेवा</p>
          </div>

          <div className="p-3 sm:p-4 rounded-2xl bg-white border border-slate-200 shadow-xs min-w-0">
            <div className="text-lg sm:text-2xl md:text-3xl font-black text-amber-600">KG - 8th</div>
            <div className="text-[10px] sm:text-xs font-extrabold text-slate-800 mt-0.5">शैक्षणिक विंग्स</div>
            <p className="text-[9px] sm:text-[10px] text-slate-500 mt-0.5">मजबूत बुनियादी शिक्षा</p>
          </div>

          <div className="p-3 sm:p-4 rounded-2xl bg-white border border-slate-200 shadow-xs min-w-0">
            <div className="text-lg sm:text-2xl md:text-3xl font-black text-emerald-700">1:25</div>
            <div className="text-[10px] sm:text-xs font-extrabold text-slate-800 mt-0.5">शिक्षक-छात्र अनुपात</div>
            <p className="text-[9px] sm:text-[10px] text-slate-500 mt-0.5">प्रत्येक बच्चे पर व्यक्तिगत ध्यान</p>
          </div>

          <div className="p-3 sm:p-4 rounded-2xl bg-white border border-slate-200 shadow-xs min-w-0">
            <div className="text-lg sm:text-2xl md:text-3xl font-black text-slate-900">500+</div>
            <div className="text-[10px] sm:text-xs font-extrabold text-slate-800 mt-0.5">संतुष्ट स्थानीय परिवार</div>
            <p className="text-[9px] sm:text-[10px] text-slate-500 mt-0.5">सलारपुर, रसूलगढ़ व आसपास</p>
          </div>
        </div>
      </div>
    </section>
  );
}
