export type ExperienceLocale = 'en' | 'fa'

type ExperienceDetails = {
  company: string
  role: string
  period: string
  summary: string
  highlights: readonly string[]
}

export type ExperienceChapter = ExperienceDetails & { id: string }

export const professionalExperienceCopy = {
  en: {
    eyebrow: '04 / Professional Journey',
    title: 'Experience.',
    timeline: 'Career timeline',
    chapter: 'Chapter',
  },
  fa: {
    eyebrow: '۰۴ / مسیر حرفه‌ای',
    title: 'تجربهٔ کاری',
    timeline: 'خط زمانی تجربهٔ کاری',
    chapter: 'فصل',
  },
} as const

// Owner-approved Stage 02 records. Eskan Tisheh is also documented in docs/Resume.pdf.
export const professionalExperience: readonly (Record<
  ExperienceLocale,
  ExperienceDetails
> & { id: string })[] = [
  {
    id: 'almas-computer-services',
    en: {
      company: 'Almas Computer Services',
      role: 'IT Support & Hardware Technician',
      period: 'September 2019 – March 2020',
      summary:
        'Provided computer hardware and software services, developing practical experience in technical troubleshooting, system maintenance, and customer support.',
      highlights: [
        'Windows installation, configuration, and troubleshooting.',
        'Computer hardware diagnostics and repairs.',
        'Software maintenance and technical support.',
        'Computer components and accessories sales.',
      ],
    },
    fa: {
      company: 'خدمات کامپیوتری الماس',
      role: 'کارشناس پشتیبانی فناوری اطلاعات و تکنسین سخت‌افزار',
      period: 'مهر ۱۳۹۸ تا اسفند ۱۳۹۸',
      summary:
        'با ارائهٔ خدمات سخت‌افزاری و نرم‌افزاری رایانه، در عیب‌یابی فنی، نگهداری سیستم‌ها و پشتیبانی مشتریان تجربهٔ عملی کسب کردم.',
      highlights: [
        'نصب، پیکربندی و عیب‌یابی ویندوز.',
        'عیب‌یابی و تعمیر سخت‌افزار رایانه.',
        'نگهداری نرم‌افزار و پشتیبانی فنی.',
        'فروش قطعات و لوازم جانبی رایانه.',
      ],
    },
  },
  {
    id: 'chap-online',
    en: {
      company: 'Chap Online',
      role: 'Graphic Designer & Print Production Operator',
      period: 'March 2020 – October 2021',
      summary:
        'Combined creative graphic design with hands-on print production, transforming visual concepts into physical media across different printing formats and scales.',
      highlights: [
        'Graphic design for printed media.',
        'Small and large-format banner production.',
        'Offset and digital printing operations.',
        'Preparation of graphic designs for print production.',
      ],
    },
    fa: {
      company: 'چاپ آنلاین',
      role: 'طراح گرافیک و اپراتور تولید چاپ',
      period: 'فروردین ۱۳۹۹ تا مهر ۱۴۰۰',
      summary:
        'طراحی گرافیک را با کار عملی در تولید چاپ ترکیب کردم و ایده‌های بصری را در قالب‌ها و ابعاد مختلف به محصولات چاپی تبدیل کردم.',
      highlights: [
        'طراحی گرافیک برای رسانه‌های چاپی.',
        'تولید بنر در ابعاد کوچک و بزرگ.',
        'انجام عملیات چاپ افست و دیجیتال.',
        'آماده‌سازی طرح‌های گرافیکی برای چاپ.',
      ],
    },
  },
  {
    id: 'eskan-tisheh',
    en: {
      company: 'Eskan Tisheh',
      role: 'Senior Front-End Designer & Developer',
      period: 'July 2024 – December 26, 2026',
      summary:
        'Designed and developed enterprise-grade digital experiences, combining UI/UX design, front-end engineering, and AI-assisted workflows to solve complex business challenges.',
      highlights: [
        'Design and development of enterprise CRM and ERP applications.',
        'Full front-end migration from Blazor to React in under two weeks.',
        'Responsive interfaces, reusable components, and REST API integration.',
        'AI-assisted design, development, and content automation workflows.',
      ],
    },
    fa: {
      company: 'اسکان تیشه',
      role: 'طراح و توسعه‌دهندهٔ ارشد فرانت‌اند',
      period: 'ژوئیهٔ ۲۰۲۴ تا ۵ دی ۱۴۰۵',
      summary:
        'برای حل مسائل پیچیدهٔ کسب‌وکار، تجربه‌های دیجیتال سازمانی را با ترکیب طراحی رابط و تجربهٔ کاربری، مهندسی فرانت‌اند و فرایندهای کاری مبتنی بر هوش مصنوعی طراحی و توسعه دادم.',
      highlights: [
        'طراحی و توسعهٔ نرم‌افزارهای سازمانی مدیریت ارتباط با مشتری (CRM) و برنامه‌ریزی منابع سازمان (ERP).',
        'مهاجرت کامل فرانت‌اند از Blazor به React در کمتر از دو هفته.',
        'پیاده‌سازی رابط‌های واکنش‌گرا، اجزای قابل استفادهٔ مجدد و یکپارچه‌سازی با REST API.',
        'طراحی فرایندهای کاری برای طراحی، توسعه و خودکارسازی محتوا با کمک هوش مصنوعی.',
      ],
    },
  },
]
