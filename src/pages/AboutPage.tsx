import React from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Mail,
  Phone,
  ShieldCheck,
  Clock,
  Compass,
  ArrowLeft,
  ArrowRight,
  FileText,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { formatNumber } from '../utils/format';

export const AboutPage: React.FC = () => {
  const { lang, dir, t } = useLanguage();
  const { trips } = useData();
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const publicTrips = trips.filter((tr) => !tr.isCustom);
  const countriesCount = new Set(publicTrips.map((tr) => tr.country.en.toLowerCase())).size;

  const values =
    lang === 'fa'
      ? [
          {
            icon: ShieldCheck,
            title: 'شفافیت در هزینه و برنامه',
            desc: 'پیش از رزرو، ریز فعالیت‌های روزانه، هزینه‌ها و ظرفیت هر تور به‌صورت کامل و قابل بررسی در دسترس شماست.',
          },
          {
            icon: Compass,
            title: 'سفر منطبق با سلیقه‌ی شما',
            desc: 'می‌توانید از تورهای آماده استفاده کنید یا در برنامه‌ریز سفر، برنامه را بر اساس بودجه و مدت دلخواه خود بچینید.',
          },
          {
            icon: Clock,
            title: 'پشتیبانی منظم و در دسترس',
            desc: 'از مرحله‌ی انتخاب مقصد تا دریافت کد پیگیری و بازگشت از سفر، تیم پشتیبانی ما پاسخگوی سوالات شماست.',
          },
        ]
      : [
          {
            icon: ShieldCheck,
            title: 'Transparent Costs & Schedules',
            desc: 'Every tour presents its day-by-day plan, estimated budget breakdown, and capacity upfront before you book.',
          },
          {
            icon: Compass,
            title: 'Built Around Your Pace',
            desc: 'Choose a curated itinerary or open the Trip Planner to customize activities, duration, and budget yourself.',
          },
          {
            icon: Clock,
            title: 'Reliable Support',
            desc: 'From selecting a destination to tracking your booking reference, our team stays available throughout your trip.',
          },
        ];

  const stats = [
    {
      value: `${formatNumber(publicTrips.length, lang)}+`,
      label: lang === 'fa' ? 'تور فعال و بررسی‌شده' : 'Curated active tours',
    },
    {
      value: `${formatNumber(countriesCount, lang)}`,
      label: lang === 'fa' ? 'کشور مقصد' : 'Destination countries',
    },
    {
      value: `${formatNumber(4800, lang)}+`,
      label: lang === 'fa' ? 'مسافر ثبت‌شده' : 'Travelers served',
    },
    {
      value: formatNumber(4.9, lang),
      label: lang === 'fa' ? 'میانگین رضایت مسافران' : 'Average satisfaction',
    },
  ];

  return (
    <div className="animate-fade-in bg-[#fcfcfb]">
      {/* Intro Header */}
      <section className="bg-[#243030] text-white py-12 sm:py-16 border-b border-[#1b2424]">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wide text-[#d4b895] mb-2">
              {lang === 'fa' ? 'درباره سفرنگار' : 'About SafarNegar'}
            </p>
            <h1 className="text-2xl sm:text-4xl font-bold leading-tight">
              {lang === 'fa'
                ? 'ساخته‌ایم تا برنامه‌ریزی سفر ساده، شفاف و قابل‌اعتماد باشد'
                : 'Built to make trip planning clear, calm, and dependable'}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-[#d5ded9] leading-relaxed">
              {lang === 'fa'
                ? 'سفرنگار یک پلتفرم برنامه‌ریزی و رزرو تور است که اطلاعات مقصدها، برنامه روزانه و برآورد هزینه را در یک محیط منظم و دوزبانه در اختیار مسافران قرار می‌دهد.'
                : 'SafarNegar brings curated tours, day-by-day itineraries, and transparent budget tracking together in one bilingual workspace.'}
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
        {/* Story Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="aspect-[16/10] rounded-xl overflow-hidden bg-[#eaeef0] border border-[#dfe4e1]">
              <img
                src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80"
                alt={lang === 'fa' ? 'مسیر سفر و طبیعت' : 'Travel landscape'}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-xl sm:text-3xl font-bold text-[#243030]">
              {lang === 'fa' ? 'چرا سفرنگار را راه‌اندازی کردیم؟' : 'Why we started SafarNegar'}
            </h2>
            <p className="text-sm sm:text-base text-[#52605f] leading-relaxed">
              {lang === 'fa'
                ? 'برنامه‌ریزی یک سفر چندروزه معمولاً بین چندین سایت، فایل یادداشت و محاسبه‌گر هزینه پخش می‌شود. هدف ما جمع‌کردن همه‌ی این مراحل در یک تجربه‌ی ساده بود: انتخاب مقصد، دیدن دقیق برنامه‌ی هر روز، بررسی هزینه‌ی واقعی و ثبت رزرو با خیال راحت.'
                : 'Planning a multi-day trip usually gets scattered across booking tabs, notes, and spreadsheets. We set out to keep every step in one place: discover a destination, inspect the daily schedule, check realistic costs, and book with confidence.'}
            </p>
            <p className="text-sm sm:text-base text-[#52605f] leading-relaxed">
              {lang === 'fa'
                ? 'چون هر مسافر سبک و بودجه‌ی متفاوتی دارد، کنار تورهای آماده، یک برنامه‌ریز تعاملی هم فراهم کردیم تا بتوانید سفر خود را دقیقاً مطابق برنامه‌ی شخصی‌تان تنظیم کنید.'
                : 'Because every traveler moves at a different pace and budget, we paired curated tours with an interactive planner so you can tailor any itinerary to your exact needs.'}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#243030] hover:bg-[#7ea696] text-white text-sm font-semibold transition-colors"
              >
                <span>{t.nav.explore}</span>
                <ArrowIcon className="w-4 h-4" />
              </Link>
              <Link
                to="/terms"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-[#f3f6f4] border border-[#dfe4e1] text-[#243030] text-sm font-semibold transition-colors"
              >
                <FileText className="w-4 h-4 text-[#7ea696]" />
                <span>{lang === 'fa' ? 'قوانین و مقررات' : 'Terms & Policies'}</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Key Numbers Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 py-8 border-y border-[#e4e9e6]">
          {stats.map((item, idx) => (
            <div key={idx} className="text-center sm:text-start px-2">
              <div className="text-2xl sm:text-3xl font-bold text-[#243030] tabular-nums">
                {item.value}
              </div>
              <div className="text-xs sm:text-sm text-[#667372] mt-1">{item.label}</div>
            </div>
          ))}
        </section>

        {/* Principles / Values */}
        <section>
          <h2 className="text-xl sm:text-2xl font-bold text-[#243030] mb-6">
            {lang === 'fa' ? 'اصول کاری ما' : 'How we work'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {values.map((val, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#dfe4e1] rounded-xl p-6 space-y-3"
              >
                <div className="w-10 h-10 rounded-lg bg-[#f3f6f4] border border-[#dfe4e1] text-[#4c7364] flex items-center justify-center">
                  <val.icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#243030]">{val.title}</h3>
                <p className="text-sm text-[#52605f] leading-relaxed">{val.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact Info Band */}
        <section className="bg-[#f3f6f4] border border-[#dfe4e1] rounded-xl p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5">
              <h2 className="text-xl sm:text-2xl font-bold text-[#243030]">
                {lang === 'fa' ? 'راه‌های ارتباط با ما' : 'Get in touch'}
              </h2>
              <p className="mt-2 text-sm text-[#52605f] leading-relaxed">
                {lang === 'fa'
                  ? 'اگر درباره‌ی رزرو، شرایط لغو یا طراحی تور اختصاصی سوالی دارید، از طریق یکی از راه‌های زیر با ما در ارتباط باشید.'
                  : 'Questions about bookings, cancellations, or custom itineraries? Reach our team anytime through the channels below.'}
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white border border-[#dfe4e1] rounded-lg p-4">
                <Mail className="w-4 h-4 text-[#7ea696] mb-2" />
                <div className="text-xs font-semibold text-[#667372]">
                  {lang === 'fa' ? 'ایمیل' : 'Email'}
                </div>
                <div className="text-sm font-semibold text-[#243030] mt-1 break-all">
                  hello@safarnegar.ir
                </div>
              </div>
              <div className="bg-white border border-[#dfe4e1] rounded-lg p-4">
                <Phone className="w-4 h-4 text-[#7ea696] mb-2" />
                <div className="text-xs font-semibold text-[#667372]">
                  {lang === 'fa' ? 'تلفن پشتیبانی' : 'Phone'}
                </div>
                <div className="text-sm font-semibold text-[#243030] mt-1" dir="ltr">
                  +98 21 8877 6655
                </div>
              </div>
              <div className="bg-white border border-[#dfe4e1] rounded-lg p-4">
                <MapPin className="w-4 h-4 text-[#7ea696] mb-2" />
                <div className="text-xs font-semibold text-[#667372]">
                  {lang === 'fa' ? 'دفتر مرکزی' : 'Office'}
                </div>
                <div className="text-sm font-semibold text-[#243030] mt-1">
                  {lang === 'fa' ? 'تهران، خیابان ولیعصر' : 'Valiasr St, Tehran'}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
