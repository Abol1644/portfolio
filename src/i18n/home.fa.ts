/** Persian copy for the Home page and its in-page navigation. */
export const homeFa = {
  navigation: {
    label: 'ناوبری اصلی',
    home: 'خانه',
    projects: 'پروژه‌ها',
    about: 'دربارهٔ من',
    downloadResume: 'دریافت رزومه',
  },
  hero: {
    roles: {
      uiUxDesigner: 'طراح UI/UX',
      frontendDeveloper: 'توسعه‌دهندهٔ فرانت‌اند',
      aiBuilder: 'سازندهٔ محصولات هوش مصنوعی',
    },
    name: {
      first: 'ابوالفضل',
      last: 'باقری',
    },
    introduction:
      'طراحی و ساخت محصولات دیجیتال در پیوند میان طراحی، کدنویسی و هوش مصنوعی.',
    scroll: 'پایین بروید',
    homeLinkLabel: 'ابوالفضل باقری، خانه',
  },
  projects: {
    eyebrow: 'نمونه‌کارهای منتخب',
    title: 'پروژه‌ها',
    viewProject: 'مشاهدهٔ پروژه',
    viewProjectLabel: (title: string) => `مشاهدهٔ پروژهٔ ${title}`,
  },
  about: {
    eyebrow: 'دربارهٔ من',
    title: 'طراحی، کدنویسی و کنجکاوی.',
    description:
      'من ابوالفضل هستم؛ طراح و توسعه‌دهندهٔ فرانت‌اند و علاقه‌مند به ساخت تجربه‌های دیجیتال سنجیده و خوش‌ساخت.',
  },
  githubActivity: {
    title: 'فعالیت گیت‌هاب',
    total: '{{count}} مشارکت در ۱۲ ماه اخیر',
    unavailable: 'نمایش فعالیت در اینجا فعلاً ممکن نیست.',
    less: 'کم',
    more: 'زیاد',
  },
} as const
