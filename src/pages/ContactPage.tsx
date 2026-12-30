import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { Select2 } from '../components/ui/Select2';

interface ContactErrors {
  name?: string;
  email?: string;
  message?: string;
}

export const ContactPage: React.FC = () => {
  const { lang, dir } = useLanguage();
  const { showToast } = useToast();
  const ArrowIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('booking');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = (): ContactErrors => {
    const next: ContactErrors = {};
    if (!name.trim()) {
      next.name = lang === 'fa' ? 'لطفاً نام و نام خانوادگی را وارد کنید.' : 'Please enter your full name.';
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = lang === 'fa' ? 'لطفاً یک ایمیل معتبر وارد کنید.' : 'Please enter a valid email address.';
    }
    if (message.trim().length < 10) {
      next.message =
        lang === 'fa'
          ? 'متن پیام باید حداقل ۱۰ کاراکتر باشد.'
          : 'Message must be at least 10 characters long.';
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      showToast(
        lang === 'fa'
          ? 'پیام شما با موفقیت ثبت شد. به‌زودی پاسخ می‌دهیم.'
          : 'Your message has been sent. We will reply shortly.',
        'success'
      );
    }, 550);
  };

  const contactItems = [
    {
      icon: Phone,
      label: lang === 'fa' ? 'تلفن پشتیبانی' : 'Phone Support',
      value: '+98 21 8877 6655',
      dir: 'ltr' as const,
      hint: lang === 'fa' ? 'پاسخگویی مستقیم در ساعات کاری' : 'Direct line during business hours',
    },
    {
      icon: Mail,
      label: lang === 'fa' ? 'ایمیل رسمی' : 'Official Email',
      value: 'hello@safarnegar.ir',
      hint: lang === 'fa' ? 'پاسخ معمولاً کمتر از ۲۴ ساعت' : 'Usually answered within 24 hours',
    },
    {
      icon: MapPin,
      label: lang === 'fa' ? 'آدرس دفتر' : 'Office Address',
      value: lang === 'fa' ? 'تهران، خیابان ولیعصر، برج سفرنگار' : 'Valiasr St, SafarNegar Tower, Tehran',
      hint: lang === 'fa' ? 'مراجعه حضوری با هماهنگی قبلی' : 'Visits by prior appointment',
    },
    {
      icon: Clock,
      label: lang === 'fa' ? 'ساعات کاری' : 'Working Hours',
      value: lang === 'fa' ? 'شنبه تا چهارشنبه: ۹ تا ۱۸' : 'Sat – Wed: 09:00 – 18:00',
      hint: lang === 'fa' ? 'پنجشنبه‌ها: ۹ تا ۱۴' : 'Thursday: 09:00 – 14:00',
    },
  ];

  return (
    <div className="animate-fade-in bg-[#fcfcfb]">
      {/* Page Header */}
      <section className="bg-[#243030] text-white py-12 sm:py-14 border-b border-[#1b2424]">
        <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#d4b895] mb-2">
              {lang === 'fa' ? 'تماس با ما' : 'Contact Us'}
            </p>
            <h1 className="text-2xl sm:text-4xl font-bold">
              {lang === 'fa' ? 'با تیم پشتیبانی سفرنگار در ارتباط باشید' : 'Get in touch with SafarNegar'}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-[#d5ded9] leading-relaxed">
              {lang === 'fa'
                ? 'برای پیگیری رزرو، درخواست تور اختصاصی یا هرگونه سوال پیش از سفر، پیام خود را ارسال کنید.'
                : 'Send us a message regarding bookings, custom itineraries, or any question before your trip.'}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-[1680px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Contact Form */}
          <div className="lg:col-span-7 bg-white border border-[#dfe4e1] rounded-xl p-6 sm:p-8">
            <h2 className="text-lg sm:text-xl font-bold text-[#243030]">
              {lang === 'fa' ? 'ارسال پیام' : 'Send a message'}
            </h2>
            <p className="text-sm text-[#667372] mt-1">
              {lang === 'fa'
                ? 'فیلدهای ستاره‌دار الزامی هستند.'
                : 'Fields marked with an asterisk are required.'}
            </p>

            {submitted ? (
              <div className="mt-6 rounded-xl bg-[#f3f6f4] border border-[#c8dcd2] p-6 space-y-3">
                <div className="inline-flex items-center gap-2 text-[#375549] font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-[#7ea696]" />
                  <span>
                    {lang === 'fa' ? 'پیام شما دریافت شد' : 'Message received'}
                  </span>
                </div>
                <p className="text-sm text-[#52605f] leading-relaxed">
                  {lang === 'fa'
                    ? 'تیم پشتیبانی سفرنگار پیام شما را بررسی کرده و از طریق ایمیل واردشده پاسخ خواهد داد.'
                    : 'Our support team will review your message and respond to the email address you provided.'}
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#243030] hover:bg-[#7ea696] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span>{lang === 'fa' ? 'ارسال پیام جدید' : 'Send another message'}</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-bold text-[#243030] mb-1.5"
                    >
                      {lang === 'fa' ? 'نام و نام خانوادگی *' : 'Full Name *'}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder={lang === 'fa' ? 'مثلاً سارا محمدی' : 'e.g. Sara Mohammadi'}
                      className={`w-full px-3.5 py-2.5 rounded-lg bg-[#f6f8f7] border text-sm text-[#243030] focus:outline-none focus:bg-white transition-colors ${
                        errors.name
                          ? 'border-rose-400 focus:border-rose-500'
                          : 'border-[#dfe4e1] focus:border-[#7ea696]'
                      }`}
                    />
                    {errors.name && (
                      <p className="mt-1 text-xs text-rose-600">{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-bold text-[#243030] mb-1.5"
                    >
                      {lang === 'fa' ? 'ایمیل *' : 'Email *'}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="name@example.com"
                      dir="ltr"
                      className={`w-full px-3.5 py-2.5 rounded-lg bg-[#f6f8f7] border text-sm text-[#243030] focus:outline-none focus:bg-white transition-colors ${
                        errors.email
                          ? 'border-rose-400 focus:border-rose-500'
                          : 'border-[#dfe4e1] focus:border-[#7ea696]'
                      }`}
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-rose-600">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-bold text-[#243030] mb-1.5"
                    >
                      {lang === 'fa' ? 'شماره تماس (اختیاری)' : 'Phone (optional)'}
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+98 912 000 0000"
                      dir="ltr"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#f6f8f7] border border-[#dfe4e1] text-sm text-[#243030] focus:outline-none focus:border-[#7ea696] focus:bg-white transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-bold text-[#243030] mb-1.5"
                    >
                      {lang === 'fa' ? 'موضوع پیام' : 'Subject'}
                    </label>
                    <Select2
                      id="contact-subject"
                      value={subject}
                      onChange={setSubject}
                      options={[
                        { value: 'booking', label: lang === 'fa' ? 'پیگیری رزرو' : 'Booking inquiry' },
                        { value: 'custom', label: lang === 'fa' ? 'درخواست تور اختصاصی' : 'Custom tour request' },
                        { value: 'cancellation', label: lang === 'fa' ? 'لغو یا تغییر تاریخ' : 'Cancellation / reschedule' },
                        { value: 'other', label: lang === 'fa' ? 'سایر موارد' : 'Other' },
                      ]}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-bold text-[#243030] mb-1.5"
                  >
                    {lang === 'fa' ? 'متن پیام *' : 'Message *'}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder={
                      lang === 'fa'
                        ? 'جزئیات سوال یا درخواست خود را بنویسید...'
                        : 'Write your question or request details...'
                    }
                    className={`w-full px-3.5 py-2.5 rounded-lg bg-[#f6f8f7] border text-sm text-[#243030] focus:outline-none focus:bg-white transition-colors resize-y ${
                      errors.message
                        ? 'border-rose-400 focus:border-rose-500'
                        : 'border-[#dfe4e1] focus:border-[#7ea696]'
                    }`}
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-rose-600">{errors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#243030] hover:bg-[#7ea696] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4 rtl:rotate-180" />
                  <span>
                    {submitting
                      ? lang === 'fa'
                        ? 'در حال ارسال...'
                        : 'Sending...'
                      : lang === 'fa'
                      ? 'ارسال پیام'
                      : 'Send Message'}
                  </span>
                </button>
              </form>
            )}
          </div>

          {/* Contact Details Sidebar */}
          <div className="lg:col-span-5 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              {contactItems.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white border border-[#dfe4e1] rounded-xl p-5 flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#f3f6f4] border border-[#dfe4e1] text-[#4c7364] flex items-center justify-center shrink-0">
                    <item.icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#667372]">{item.label}</div>
                    <div
                      className="text-sm font-bold text-[#243030] mt-0.5 break-words"
                      dir={item.dir}
                    >
                      {item.value}
                    </div>
                    <div className="text-xs text-[#7c8887] mt-1">{item.hint}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-[#f3f6f4] border border-[#dfe4e1] rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#243030]">
                {lang === 'fa' ? 'پاسخ سریع‌تر' : 'Faster answers'}
              </h3>
              <p className="text-xs text-[#52605f] leading-relaxed">
                {lang === 'fa'
                  ? 'اگر درباره‌ی شرایط لغو، استرداد وجه یا تغییر تاریخ سوال دارید، بخش قوانین رزرو را بررسی کنید.'
                  : 'For cancellation windows, refund rules, or date changes, check our booking policy.'}
              </p>
              <Link
                to="/terms#cancellation"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4c7364] hover:text-[#243030]"
              >
                <span>{lang === 'fa' ? 'مشاهده قوانین رزرو و لغو' : 'View cancellation policy'}</span>
                <ArrowIcon className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
