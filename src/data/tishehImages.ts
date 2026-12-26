function screenshot(file: string, alt: string, altFa: string) {
  return {
    src: `/portfolio/images/projects/tisheh-manager/${file}.webp`,
    width: 2160,
    height: 1350,
    alt,
    altFa,
  }
}

export const tishehImages = {
  signIn: screenshot(
    '01-sign-in',
    'Tisheh Manager sign-in form in dark and light modes.',
    'فرم ورود تیشه در دو حالت تاریک و روشن.',
  ),
  sales: screenshot(
    '02-sales',
    'Sales catalog with sample prices and discounts for each product.',
    'صفحه فروش با دسته‌بندی کالاها و قیمت‌ها و تخفیف‌های نمونه.',
  ),
  orders: screenshot(
    '03-orders',
    'Order book with sample customers, payments and delivery statuses.',
    'دفتر سفارشات با مشتریان، مبالغ و وضعیت ارسال نمونه.',
  ),
  projectMap: screenshot(
    '04-project-map',
    'Location pin and delivery details for a sample project.',
    'انتخاب موقعیت روی نقشه و اطلاعات تحویل یک پروژه نمونه.',
  ),
  warehouse: screenshot(
    '05-warehouse',
    'Sample warehouse receipts filtered by date using a Jalali calendar.',
    'رسیدهای نمونه انبار با فیلتر تاریخ و تقویم شمسی.',
  ),
  mobile: screenshot(
    '06-mobile-sales',
    'Mobile sales steps for a sample account, category and product.',
    'مراحل فروش موبایل با انتخاب حساب، دسته‌بندی و کالای نمونه.',
  ),
  geofence: screenshot(
    '07-geofence',
    'A sample delivery zone drawn in the geofence editor.',
    'ترسیم یک محدوده نمونه برای توزیع کالا در ویرایشگر حصار جغرافیایی.',
  ),
}
