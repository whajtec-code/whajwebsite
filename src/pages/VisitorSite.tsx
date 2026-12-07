import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Armchair,
  ArrowLeft,
  AtSign,
  Building2,
  Camera,
  Check,
  Cloud,
  FileDown,
  Fingerprint,
  GraduationCap,
  HardHat,
  Home,
  Laptop,
  Mail,
  MapPin,
  Menu,
  Network,
  PackageCheck,
  Phone,
  Printer,
  Projector,
  Server,
  Store,
  Warehouse,
  X,
} from 'lucide-react';
import { WahjLogo } from '../components/WahjLogo';
import type { PublicSiteData, ServiceGroup } from '../types';

const SERVICE_GROUPS: Array<'الكل' | ServiceGroup> = [
  'الكل',
  'حلول بيئات العمل',
  'الأجهزة وأنظمة الطباعة والعرض',
  'الأنظمة الأمنية والحضور',
  'الشبكات والبنية التحتية',
  'الحلول السحابية',
];

function getServiceIcon(order: string, group: ServiceGroup) {
  switch (order) {
    case '01':
      return PackageCheck;
    case '02':
      return Armchair;
    case '03':
      return Printer;
    case '04':
      return Camera;
    case '05':
      return Laptop;
    case '06':
      return Projector;
    case '07':
      return Fingerprint;
    case '08':
      return Network;
    case '09':
      return Server;
    case '10':
      return Cloud;
    default:
      if (group === 'الأنظمة الأمنية والحضور') return Camera;
      if (group === 'الشبكات والبنية التحتية') return Network;
      if (group === 'الحلول السحابية') return Cloud;
      return Server;
  }
}

function getSectorIcon(order: string) {
  switch (order) {
    case '01':
      return Building2;
    case '02':
      return GraduationCap;
    case '03':
      return Store;
    case '04':
      return Warehouse;
    case '05':
      return Home;
    case '06':
    default:
      return HardHat;
  }
}

export function VisitorSite() {
  const [data, setData] = useState<PublicSiteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedServiceGroup, setSelectedServiceGroup] = useState<'الكل' | ServiceGroup>('الكل');

  // Essential inquiry form state
  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedCode, setSubmittedCode] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/public?track=1')
      .then(async (res) => {
        if (!res.ok) throw new Error('تعذر تحميل بيانات الموقع');
        return (await res.json()) as PublicSiteData;
      })
      .then((payload) => {
        if (!active) return;
        setData(payload);
        if (payload.services.length > 0) {
          setServiceType(payload.services[0].title);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError('حدث خطأ أثناء تحميل بيانات الموقع. يرجى إعادة المحاولة.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredServices = useMemo(() => {
    if (!data) return [];
    if (selectedServiceGroup === 'الكل') return data.services;
    return data.services.filter((s) => s.group === selectedServiceGroup);
  }, [data, selectedServiceGroup]);

  function scrollToSection(id: string) {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleSelectService(serviceTitle: string) {
    setServiceType(serviceTitle);
    setSubmittedCode('');
    scrollToSection('contact');
  }

  async function handleSubmitInquiry(e: FormEvent) {
    e.preventDefault();
    setSubmitError('');

    if (clientName.trim().length < 2) {
      setSubmitError('يرجى إدخال الاسم الكامل.');
      return;
    }
    if (!phone.trim() && !email.trim()) {
      setSubmitError('يرجى إدخال رقم الجوال أو البريد الإلكتروني.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setSubmitError('صيغة البريد الإلكتروني غير صحيحة.');
      return;
    }
    if (details.trim().length < 8) {
      setSubmitError('يرجى كتابة تفاصيل الطلب (8 أحرف على الأقل).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName,
          phone,
          email,
          company,
          serviceType,
          details,
        }),
      });
      const result = await res.json();
      if (!res.ok) {
        setSubmitError(result.error || 'تعذر إرسال الطلب.');
      } else {
        setSubmittedCode(result.inquiry?.code || 'WHJ-NEW');
        setClientName('');
        setPhone('');
        setEmail('');
        setCompany('');
        setDetails('');
      }
    } catch {
      setSubmitError('تعذر الاتصال بالخادم، يرجى المحاولة لاحقاً.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030A1C] text-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-8 space-y-10">
          <div className="h-14 border-b border-white/10 flex items-center justify-between">
            <div className="w-40 h-7 bg-white/10 rounded animate-pulse" />
            <div className="w-72 h-4 bg-white/10 rounded animate-pulse hidden md:block" />
            <div className="w-28 h-9 bg-white/10 rounded-lg animate-pulse" />
          </div>
          <div className="h-72 rounded-2xl bg-[#081636] border border-white/10 animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#030A1C] flex items-center justify-center px-6">
        <div className="max-w-md w-full bg-[#081636] border border-white/10 rounded-xl p-8 text-center space-y-4">
          <h1 className="font-display text-xl font-bold text-white">تعذر تحميل الموقع</h1>
          <p className="text-sm text-slate-300">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 bg-[#E5A926] text-[#030A1C] text-sm font-semibold rounded-lg hover:bg-[#F2C14E] transition-colors cursor-pointer"
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  const { settings, sectors, methodology, whyWahj } = data;

  return (
    <div className="min-h-screen bg-[#030A1C] text-slate-100 flex flex-col">
      {/* Top Bar: 3 clean zones */}
      <header className="sticky top-0 z-40 bg-[#030A1C]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E5A926] rounded-md"
          >
            <WahjLogo variant="dark" />
          </a>

          <nav
            aria-label="التنقل الرئيسي"
            className="hidden lg:flex items-center gap-8 text-sm font-medium text-slate-300"
          >
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="hover:text-white hover:underline underline-offset-8 decoration-[#E5A926] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              من نحن
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('services')}
              className="hover:text-white hover:underline underline-offset-8 decoration-[#E5A926] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              الخدمات
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('sectors')}
              className="hover:text-white hover:underline underline-offset-8 decoration-[#E5A926] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              القطاعات
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('methodology')}
              className="hover:text-white hover:underline underline-offset-8 decoration-[#E5A926] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              منهجية العمل
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-[#030A1C] bg-[#E5A926] hover:bg-[#F2C14E] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {settings.heroPrimaryCta}
            </button>
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/15 bg-[#081636] text-white cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/10 bg-[#06112C] px-6 py-4 space-y-2">
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="block w-full text-right py-2.5 text-sm font-medium text-slate-200 hover:text-white"
            >
              من نحن
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('services')}
              className="block w-full text-right py-2.5 text-sm font-medium text-slate-200 hover:text-white"
            >
              الخدمات
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('sectors')}
              className="block w-full text-right py-2.5 text-sm font-medium text-slate-200 hover:text-white"
            >
              القطاعات
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('methodology')}
              className="block w-full text-right py-2.5 text-sm font-medium text-slate-200 hover:text-white"
            >
              منهجية العمل
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="w-full mt-2 px-5 py-3 text-sm font-semibold text-[#030A1C] bg-[#E5A926] rounded-lg"
            >
              {settings.heroPrimaryCta}
            </button>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* HERO SECTION — Crisp dark architectural backdrop */}
        <section className="wahj-arch-bg border-b border-white/10">
          <div className="max-w-6xl mx-auto px-6 py-20 lg:py-24">
            <div className="max-w-3xl">
              <p className="text-xs sm:text-sm font-medium text-[#F2C14E] mb-4 tracking-wide">
                {settings.heroKicker}
              </p>
              <h1 className="font-display text-[36px] sm:text-[46px] lg:text-[52px] font-bold leading-[1.18] tracking-tight text-white mb-6">
                {settings.heroTitle}
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-[1.8] mb-9 max-w-2xl">
                {settings.heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-[#030A1C] bg-[#E5A926] hover:bg-[#F2C14E] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{settings.heroPrimaryCta}</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>

                {settings.profilePdfUrl && (
                  <a
                    href={settings.profilePdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    download="WAHJ-Profile.pdf"
                    className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium text-slate-200 bg-[#081636] border border-white/15 hover:border-[#E5A926]/60 hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    <FileDown className="w-4 h-4 text-[#F2C14E]" />
                    <span>البروفايل التعريفي (PDF)</span>
                  </a>
                )}
              </div>
            </div>

            <div className="mt-14 pt-9 border-t border-white/10 grid grid-cols-3 gap-6 max-w-2xl">
              <div>
                <div className="font-mono tabular-nums text-3xl sm:text-4xl font-semibold text-[#F2C14E]">
                  {String(settings.stats.specialisedServices).padStart(2, '0')}
                </div>
                <div className="mt-1.5 text-xs sm:text-sm text-slate-300">خدمات متخصصة</div>
              </div>
              <div>
                <div className="font-mono tabular-nums text-3xl sm:text-4xl font-semibold text-[#F2C14E]">
                  {String(settings.stats.sectorsServed).padStart(2, '0')}
                </div>
                <div className="mt-1.5 text-xs sm:text-sm text-slate-300">قطاعات مستهدفة</div>
              </div>
              <div>
                <div className="font-mono tabular-nums text-3xl sm:text-4xl font-semibold text-[#F2C14E]">
                  {String(settings.stats.deliveryStages).padStart(2, '0')}
                </div>
                <div className="mt-1.5 text-xs sm:text-sm text-slate-300">مراحل عمل</div>
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT, VISION, MISSION & VALUES */}
        <section id="about" className="bg-[#06112C] border-b border-white/10 py-20">
          <div className="max-w-6xl mx-auto px-6 space-y-12">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold text-[#F2C14E] mb-2">01 · من نحن</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-4">
                {settings.brandName}
              </h2>
              <p className="text-base text-slate-300 leading-[1.85]">
                {settings.aboutDescription}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-xl border border-white/10 bg-[#081636] p-7">
                <p className="text-xs font-semibold text-[#F2C14E] mb-2">رؤيتنا</p>
                <p className="text-sm sm:text-base text-slate-100 leading-[1.8] font-medium">
                  {settings.vision}
                </p>
              </div>
              <div className="rounded-xl border border-[#E5A926]/35 bg-[#0B1B42] p-7">
                <p className="text-xs font-semibold text-[#F2C14E] mb-2">رسالتنا</p>
                <p className="text-sm sm:text-base text-slate-100 leading-[1.8] font-medium">
                  {settings.mission}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-2">
              {settings.values.map((val, idx) => (
                <div
                  key={val.title}
                  className="rounded-xl border border-white/10 bg-[#081636] hover:border-[#E5A926]/40 transition-colors p-6"
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#F2C14E]">
                      0{idx + 1}.
                    </span>
                    <span dir="ltr" className="font-mono text-[11px] text-slate-400">
                      {val.englishTitle}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-white mb-1.5">
                    {val.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {val.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 10 SERVICES */}
        <section id="services" className="py-20 bg-[#030A1C] border-b border-white/10">
          <div className="max-w-6xl mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold text-[#F2C14E] mb-2">02 · خدماتنا</p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  الخدمات التقنية والمكتبية
                </h2>
              </div>
            </div>

            <div
              role="group"
              aria-label="تصفية الخدمات حسب المجال"
              className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#081636] border border-white/10 rounded-xl mb-9"
            >
              {SERVICE_GROUPS.map((group) => {
                const active = selectedServiceGroup === group;
                return (
                  <button
                    key={group}
                    type="button"
                    onClick={() => setSelectedServiceGroup(group)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#E5A926] text-[#030A1C]'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {group}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredServices.map((service) => {
                const Icon = getServiceIcon(service.order, service.group);
                const isCloud = service.order === '10';
                return (
                  <article
                    key={service.id}
                    className={`rounded-xl border p-6 flex flex-col justify-between transition-colors ${
                      isCloud
                        ? 'border-[#E5A926]/40 bg-[#0B1B42]'
                        : 'border-white/10 bg-[#081636] hover:border-[#E5A926]/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-[#0E2252] border border-white/10 text-[#F2C14E] flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="text-xs text-slate-400">{service.group}</span>
                        </div>
                        <span className="font-mono tabular-nums text-sm font-semibold text-[#F2C14E]">
                          {service.order}
                        </span>
                      </div>

                      <h3 className="font-display text-lg font-bold text-white mb-1">
                        {service.title}
                      </h3>
                      <p dir="ltr" className="font-mono text-[11px] text-slate-400 text-right mb-3">
                        {service.englishTitle}
                      </p>
                      <p className="text-sm text-slate-300 leading-[1.75] mb-6">
                        {service.summary}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => handleSelectService(service.title)}
                        className="inline-flex items-center gap-2 text-xs font-semibold text-[#F2C14E] hover:text-white transition-colors cursor-pointer"
                      >
                        <span>اطلب هذه الخدمة</span>
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* WHY WAHJ */}
        <section className="bg-[#06112C] py-20 border-b border-white/10">
          <div className="max-w-6xl mx-auto px-6">
            <div className="mb-9">
              <p className="text-xs font-semibold text-[#F2C14E] mb-2">03 · لماذا وهج؟</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                ما يميّزنا
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {whyWahj.map((item) => (
                <div
                  key={item.order}
                  className="rounded-xl border border-white/10 bg-[#081636] p-6 hover:border-[#E5A926]/35 transition-colors"
                >
                  <div className="font-mono tabular-nums text-xl font-bold text-[#F2C14E] mb-2.5">
                    {item.order}
                  </div>
                  <h3 className="font-display text-base font-bold text-white mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-[1.7]">{item.subtitle}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SECTORS */}
        <section id="sectors" className="bg-[#030A1C] border-b border-white/10 py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="mb-9">
              <p className="text-xs font-semibold text-[#F2C14E] mb-2">04 · القطاعات التي نخدمها</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                القطاعات المستهدفة
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {sectors.map((sec) => {
                const Icon = getSectorIcon(sec.order);
                return (
                  <div
                    key={sec.id}
                    className="rounded-xl border border-white/10 bg-[#081636] p-6 hover:border-[#E5A926]/35 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div className="w-10 h-10 rounded-lg bg-[#0E2252] border border-white/10 text-[#F2C14E] flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="font-mono tabular-nums text-xs font-semibold text-slate-400">
                        {sec.order}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-white mb-1.5">
                      {sec.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {sec.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* METHODOLOGY */}
        <section id="methodology" className="bg-[#06112C] border-b border-white/10 py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="mb-9">
              <p className="text-xs font-semibold text-[#F2C14E] mb-2">05 · منهجية العمل</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                أربع مراحل واضحة لتنفيذ متقن
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {methodology.map((stage, index) => (
                <div
                  key={stage.order}
                  className={`rounded-xl border p-6 ${
                    index === 3
                      ? 'bg-[#0B1B42] border-[#E5A926]/40'
                      : 'bg-[#081636] border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="font-mono tabular-nums text-xl font-bold text-[#F2C14E]">
                      {stage.order}
                    </span>
                    <span dir="ltr" className="font-mono text-[11px] text-slate-400">
                      {stage.englishTitle}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-white mb-2">
                    {stage.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-[1.7]">
                    {stage.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT & QUOTE REQUEST */}
        <section id="contact" className="wahj-arch-bg py-20">
          <div className="max-w-6xl mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <p className="text-xs font-semibold text-[#F2C14E] mb-2">06 · تواصل معنا</p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-3">
                    نسعد بشراكتكم
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    تواصل معنا مباشرة أو أرسل طلب عرض سعر وسيتم الرد عليك في أقرب وقت.
                  </p>
                </div>

                <div className="pt-5 border-t border-white/10 space-y-4 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <span className="flex items-center gap-2.5 text-slate-300">
                      <Phone className="w-4 h-4 text-[#F2C14E] shrink-0" />
                      <span>الدعم الفني:</span>
                    </span>
                    <a
                      href={`tel:${settings.supportPhone.replace(/\s+/g, '')}`}
                      dir="ltr"
                      className="font-mono tabular-nums font-semibold text-white hover:text-[#F2C14E]"
                    >
                      {settings.supportPhone}
                    </a>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="flex items-center gap-2.5 text-slate-300">
                      <Phone className="w-4 h-4 text-[#F2C14E] shrink-0" />
                      <span>الإدارة:</span>
                    </span>
                    <a
                      href={`tel:${settings.managementPhone.replace(/\s+/g, '')}`}
                      dir="ltr"
                      className="font-mono tabular-nums font-semibold text-white hover:text-[#F2C14E]"
                    >
                      {settings.managementPhone}
                    </a>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="flex items-center gap-2.5 text-slate-300">
                      <Mail className="w-4 h-4 text-[#F2C14E] shrink-0" />
                      <span>البريد الإلكتروني:</span>
                    </span>
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      dir="ltr"
                      className="font-mono text-white hover:text-[#F2C14E]"
                    >
                      {settings.contactEmail}
                    </a>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="flex items-center gap-2.5 text-slate-300">
                      <AtSign className="w-4 h-4 text-[#F2C14E] shrink-0" />
                      <span>التواصل الاجتماعي:</span>
                    </span>
                    <span dir="ltr" className="font-mono font-semibold text-[#F2C14E]">
                      {settings.socialHandle}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="flex items-center gap-2.5 text-slate-300">
                      <MapPin className="w-4 h-4 text-[#F2C14E] shrink-0" />
                      <span>المقر:</span>
                    </span>
                    <span className="text-slate-100">{settings.contactAddress}</span>
                  </div>
                </div>

                {settings.profilePdfUrl && (
                  <div className="pt-2">
                    <a
                      href={settings.profilePdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      download="WAHJ-Profile.pdf"
                      className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold text-[#030A1C] bg-[#E5A926] hover:bg-[#F2C14E] rounded-lg transition-colors"
                    >
                      <FileDown className="w-4 h-4" />
                      <span>تحميل البروفايل PDF</span>
                    </a>
                  </div>
                )}
              </div>

              <div className="lg:col-span-7">
                <div className="bg-[#081636] text-slate-100 rounded-xl p-6 sm:p-8 border border-white/10">
                  {submittedCode ? (
                    <div className="py-8 text-center space-y-4">
                      <div className="w-12 h-12 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 flex items-center justify-center mx-auto">
                        <Check className="w-6 h-6" />
                      </div>
                      <h3 className="font-display text-xl font-bold text-white">
                        تم استلام طلبكم بنجاح
                      </h3>
                      <p className="text-sm text-slate-300 max-w-md mx-auto">
                        تم تسجيل الطلب برقم مرجعي{' '}
                        <span className="font-mono font-semibold text-[#F2C14E]">
                          {submittedCode}
                        </span>
                        ، وسيتواصل معكم فريق وهج التقنية الحديثة قريباً.
                      </p>
                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => setSubmittedCode('')}
                          className="px-5 py-2.5 text-sm font-semibold bg-[#E5A926] text-[#030A1C] rounded-lg hover:bg-[#F2C14E] transition-colors cursor-pointer"
                        >
                          إرسال طلب آخر
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitInquiry} className="space-y-4" noValidate>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="clientName"
                            className="block text-xs font-medium text-slate-300 mb-1.5"
                          >
                            الاسم الكامل *
                          </label>
                          <input
                            id="clientName"
                            type="text"
                            required
                            value={clientName}
                            onChange={(e) => setClientName(e.target.value)}
                            placeholder="الاسم"
                            className="w-full px-3.5 py-2.5 text-sm bg-[#030A1C] text-white placeholder:text-slate-500 border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="company"
                            className="block text-xs font-medium text-slate-300 mb-1.5"
                          >
                            اسم المنشأة أو الشركة
                          </label>
                          <input
                            id="company"
                            type="text"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            placeholder="اختياري"
                            className="w-full px-3.5 py-2.5 text-sm bg-[#030A1C] text-white placeholder:text-slate-500 border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="phone"
                            className="block text-xs font-medium text-slate-300 mb-1.5"
                          >
                            رقم الجوال *
                          </label>
                          <input
                            id="phone"
                            type="tel"
                            dir="ltr"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="05X XXX XXXX"
                            className="w-full px-3.5 py-2.5 text-sm text-right bg-[#030A1C] text-white placeholder:text-slate-500 border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="email"
                            className="block text-xs font-medium text-slate-300 mb-1.5"
                          >
                            البريد الإلكتروني
                          </label>
                          <input
                            id="email"
                            type="email"
                            dir="ltr"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@company.sa"
                            className="w-full px-3.5 py-2.5 text-sm text-right bg-[#030A1C] text-white placeholder:text-slate-500 border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="serviceType"
                          className="block text-xs font-medium text-slate-300 mb-1.5"
                        >
                          الخدمة المطلوبة
                        </label>
                        <select
                          id="serviceType"
                          value={serviceType}
                          onChange={(e) => setServiceType(e.target.value)}
                          className="w-full px-3 py-2.5 text-sm bg-[#030A1C] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                        >
                          {data.services.map((s) => (
                            <option key={s.id} value={s.title}>
                              {s.title}
                            </option>
                          ))}
                          <option value="تجهيز متكامل للمنشأة">تجهيز متكامل للمنشأة</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="details"
                          className="block text-xs font-medium text-slate-300 mb-1.5"
                        >
                          تفاصيل الاحتياج *
                        </label>
                        <textarea
                          id="details"
                          rows={3}
                          required
                          value={details}
                          onChange={(e) => setDetails(e.target.value)}
                          placeholder="اكتب باختصار تفاصيل الطلب..."
                          className="w-full px-3.5 py-2.5 text-sm bg-[#030A1C] text-white placeholder:text-slate-500 border border-white/15 rounded-lg focus:outline-none focus:border-[#E5A926]"
                        />
                      </div>

                      {submitError && (
                        <p role="alert" className="text-xs font-medium text-rose-400">
                          {submitError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-3.5 px-6 bg-[#E5A926] hover:bg-[#F2C14E] disabled:opacity-60 text-[#030A1C] text-sm font-bold rounded-lg transition-colors cursor-pointer"
                      >
                        {submitting ? 'جاري الإرسال...' : 'إرسال الطلب'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-[#020714] text-slate-400 border-t border-white/10">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <WahjLogo variant="dark" showFullTitle />
          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-400">
            <span>© {new Date().getFullYear()} {settings.brandName}</span>
            <span dir="ltr" className="font-mono text-[#F2C14E]">{settings.socialHandle}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
