import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FileText, ShieldCheck, CalendarX2, ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

type PolicyTab = 'terms' | 'cancellation' | 'privacy';

interface PolicySection {
  id: PolicyTab;
  icon: React.FC<{ className?: string }>;
  title: { fa: string; en: string };
  summary: { fa: string; en: string };
  clauses: {
    heading: { fa: string; en: string };
    body: { fa: string; en: string };
  }[];
}

const POLICIES: PolicySection[] = [
  {
    id: 'terms',
    icon: FileText,
    title: {
      fa: 'شرایط و قوانین استفاده',
      en: 'Terms of Service',
    },
    summary: {
      fa: 'ضوابط عمومی استفاده از وب‌سایت، حساب کاربری و سرویس برنامه‌ریزی سفرنگار.',
      en: 'General rules governing use of the SafarNegar website, accounts, and trip planning tools.',
    },
    clauses: [
      {
        heading: { fa: '۱. پذیرش شرایط', en: '1. Acceptance of Terms' },
        body: {
          fa: 'استفاده از امکانات سفرنگار، از جمله مشاهده‌ی تورها، ساخت برنامه‌ی سفر و ثبت رزرو، به منزله‌ی مطالعه‌ی این مقررات و پذیرش آن‌ها است.',
          en: 'By browsing tours, creating itineraries, or placing a booking on SafarNegar, you agree to these terms and conditions.',
        },
      },
      {
        heading: { fa: '۲. حساب کاربری و صحت اطلاعات', en: '2. Account & Information Accuracy' },
        body: {
          fa: 'کاربر موظف است هنگام ثبت‌نام و رزرو، نام، ایمیل و شماره تماس معتبر وارد کند. مسئولیت حفظ اطلاعات ورود به حساب کاربری بر عهده‌ی کاربر است.',
          en: 'Users must provide accurate contact information during registration and checkout. You are responsible for keeping your login credentials secure.',
        },
      },
      {
        heading: { fa: '۳. محتوا و برنامه‌های پیشنهادی', en: '3. Tour Content & Pricing' },
        body: {
          fa: 'برنامه‌ی روزانه و هزینه‌های نمایش‌داده‌شده بر اساس برآورد به‌روز تنظیم شده‌اند. در صورت تغییر شرایط اجرایی مقصد، جزئیات نهایی پیش از تایید رزرو اعلام خواهد شد.',
          en: 'Day-by-day schedules and estimated costs reflect current planning assumptions. Any operational adjustments are communicated before final confirmation.',
        },
      },
    ],
  },
  {
    id: 'cancellation',
    icon: CalendarX2,
    title: {
      fa: 'قوانین رزرو و لغو تور',
      en: 'Booking & Cancellation Policy',
    },
    summary: {
      fa: 'زمان‌بندی لغو، تغییر تاریخ و نحوه‌ی بازگشت وجه برای رزروهای ثبت‌شده.',
      en: 'Guidelines for cancelling bookings, changing dates, and refund eligibility.',
    },
    clauses: [
      {
        heading: { fa: '۱. تایید رزرو و کد پیگیری', en: '1. Confirmation & Reference Code' },
        body: {
          fa: 'پس از تکمیل فرآیند رزرو، یک کد پیگیری یکتا صادر می‌شود و وضعیت سفارش در پنل کاربری قابل مشاهده و پیگیری است.',
          en: 'Upon completing checkout, a unique booking reference is generated and your reservation status appears in your dashboard.',
        },
      },
      {
        heading: { fa: '۲. بازه‌های لغو و استرداد', en: '2. Cancellation Windows' },
        body: {
          fa: 'لغو تا ۱۴ روز پیش از حرکت شامل بازگشت کامل وجه است. لغو بین ۷ تا ۱۴ روز مانده به حرکت مشمول کسر ۲۰٪ هزینه و کمتر از ۷ روز مشمول کسر ۵۰٪ هزینه خواهد بود.',
          en: 'Cancellations 14+ days before departure receive a full refund. Cancellations 7–13 days out incur a 20% fee, and under 7 days incur a 50% fee.',
        },
      },
      {
        heading: { fa: '۳. تغییر تاریخ یا نفرات', en: '3. Date & Traveler Changes' },
        body: {
          fa: 'درخواست تغییر تاریخ سفر یا تعداد مسافران حداقل ۵ روز پیش از حرکت، منوط به وجود ظرفیت خالی بررسی و اعمال می‌شود.',
          en: 'Requests to change travel dates or group size may be submitted at least 5 days before departure, subject to availability.',
        },
      },
    ],
  },
  {
    id: 'privacy',
    icon: ShieldCheck,
    title: {
      fa: 'حریم خصوصی و حفاظت از داده‌ها',
      en: 'Privacy Policy',
    },
    summary: {
      fa: 'چگونگی نگهداری، استفاده و محافظت از اطلاعات شخصی مسافران.',
      en: 'How we store, use, and protect personal information on SafarNegar.',
    },
    clauses: [
      {
        heading: { fa: '۱. اطلاعاتی که گردآوری می‌کنیم', en: '1. Information We Collect' },
        body: {
          fa: 'تنها اطلاعات ضروری برای ارائه‌ی خدمات (نام، ایمیل، شماره‌ی تماس و برنامه‌های سفر ذخیره‌شده) دریافت و نگهداری می‌شود.',
          en: 'We only collect information required to deliver our service, including your name, email, phone number, and saved trip plans.',
        },
      },
      {
        heading: { fa: '۲. کاربرد داده‌ها', en: '2. How We Use Your Data' },
        body: {
          fa: 'از اطلاعات شما صرفاً برای نمایش رزروها، مدیریت علاقه‌مندی‌ها، شخصی‌سازی برنامه‌ریز و ارتباط پشتیبانی استفاده می‌شود و به اشخاص ثالث فروخته نمی‌شود.',
          en: 'Your data is used solely to manage bookings, saved trips, and customer support. We never sell personal data to third parties.',
        },
      },
      {
        heading: { fa: '۳. کنترل کاربر بر اطلاعات', en: '3. Your Controls' },
        body: {
          fa: 'هر زمان می‌توانید از طریق پنل کاربری اطلاعات پروفایل خود را ویرایش یا رزروها و برنامه‌های سفارشی خود را مدیریت کنید.',
          en: 'You can update your profile details and manage custom plans or bookings at any time directly from your account dashboard.',
        },
      },
    ],
  },
];

export const TermsPage: React.FC = () => {
  const { lang, dir, pick } = useLanguage();
  const { hash } = useLocation();
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const getTabFromHash = (h: string): PolicyTab => {
    if (h === '#cancellation') return 'cancellation';
    if (h === '#privacy') return 'privacy';
    return 'terms';
  };

  const [activeTab, setActiveTab] = useState<PolicyTab>(() => getTabFromHash(hash));

  useEffect(() => {
    if (hash) {
      setActiveTab(getTabFromHash(hash));
    }
  }, [hash]);

  const activePolicy = POLICIES.find((p) => p.id === activeTab) || POLICIES[0];

  return (
    <div className="animate-fade-in bg-[#fcfcfb]">
      {/* Page Header */}
      <section className="bg-[#243030] text-white py-12 sm:py-14 border-b border-[#1b2424]">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wide text-[#d4b895] mb-2">
              {lang === 'fa' ? 'مرکز قوانین و اطلاعات' : 'Legal & Policies'}
            </p>
            <h1 className="text-2xl sm:text-4xl font-bold">
              {lang === 'fa' ? 'قوانین، مقررات و حریم خصوصی' : 'Terms, Cancellation & Privacy'}
            </h1>
            <p className="mt-2.5 text-sm text-[#d5ded9]">
              {lang === 'fa'
                ? 'آخرین به‌روزرسانی: دی ۱۴۰۵ — تمامی ضوابط به‌صورت خلاصه و شفاف تدوین شده‌اند.'
                : 'Last updated: December 2026 — Written clearly for straightforward reference.'}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3 lg:sticky lg:top-24">
            <nav
              aria-label={lang === 'fa' ? 'بخش‌های قوانین' : 'Policy sections'}
              className="bg-white border border-[#dfe4e1] rounded-xl p-2 space-y-1"
            >
              {POLICIES.map((section) => {
                const Icon = section.icon;
                const active = activeTab === section.id;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => setActiveTab(section.id)}
                    className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-semibold text-start transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#243030] text-white'
                        : 'text-[#52605f] hover:bg-[#f3f6f4] hover:text-[#243030]'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${active ? 'text-[#d4b895]' : 'text-[#7ea696]'}`}
                    />
                    <span>{pick(section.title)}</span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-4 bg-[#f3f6f4] border border-[#dfe4e1] rounded-xl p-4">
              <p className="text-xs font-bold text-[#243030]">
                {lang === 'fa' ? 'سوالی دارید؟' : 'Have a question?'}
              </p>
              <p className="text-xs text-[#52605f] mt-1 leading-relaxed">
                {lang === 'fa'
                  ? 'اگر موردی در این صفحه برایتان روشن نیست، از صفحه‌ی درباره ما با پشتیبانی تماس بگیرید.'
                  : 'If anything here needs clarification, contact our team via the About page.'}
              </p>
              <Link
                to="/about"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#4c7364] hover:text-[#243030]"
              >
                <span>{lang === 'fa' ? 'تماس و درباره ما' : 'About & Contact'}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </Link>
            </div>
          </aside>

          {/* Active Policy Body */}
          <article className="lg:col-span-9 bg-white border border-[#dfe4e1] rounded-xl p-6 sm:p-10">
            <div className="pb-6 border-b border-[#eaeef0]">
              <h2 className="text-xl sm:text-2xl font-bold text-[#243030]">
                {pick(activePolicy.title)}
              </h2>
              <p className="mt-2 text-sm text-[#667372] leading-relaxed">
                {pick(activePolicy.summary)}
              </p>
            </div>

            <div className="divide-y divide-[#eaeef0]">
              {activePolicy.clauses.map((clause, idx) => (
                <section key={idx} className="py-6">
                  <h3 className="text-base font-bold text-[#243030]">{pick(clause.heading)}</h3>
                  <p className="mt-2 text-sm sm:text-[15px] text-[#52605f] leading-relaxed">
                    {pick(clause.body)}
                  </p>
                </section>
              ))}
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};
