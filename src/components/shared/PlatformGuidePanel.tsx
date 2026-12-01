import React from 'react';
import {
  Blocks,
  Compass,
  Gift,
  LayoutGrid,
  Palette,
  PlayCircle,
  Store,
  Tag,
} from 'lucide-react';
import { AppWorkspaceMode } from '../../types/platform';
import { THEME_PRESETS } from '../../data/themes';

interface PlatformGuidePanelProps {
  onNavigateMode?: (mode: AppWorkspaceMode) => void;
  onStartTour?: () => void;
}

export const PlatformGuidePanel: React.FC<PlatformGuidePanelProps> = ({
  onNavigateMode,
  onStartTour,
}) => {
  const chapters = [
    {
      num: '01',
      icon: Store,
      title: 'الفرق بين سوق الحرفيين العام ومتجر الفنان',
      body: 'المنصة تعمل بنظامين متكاملين: (1) «سوق الحرفيين» وهو السوق المجمع الكبير مثل أمازون ونون — يعرض منتجات كل التجار معاً، وأنت كمدير تتحكم في ثيم السوق العام وألوانه. (2) «المتجر المباشر» وهو المتجر المستقل الخاص بكل فنان باسمه وشعاره.',
      cta: onNavigateMode ? 'افتح سوق الحرفيين الآن' : undefined,
      action: () => onNavigateMode?.('marketplace'),
    },
    {
      num: '02',
      icon: LayoutGrid,
      title: `كيف تعمل مكتبة الـ ${THEME_PRESETS.length} ثيماً؟`,
      body: 'الـ 64 ثيماً هي قوالب تصميم متكاملة وليست متاجر ثابتة. يمكنك تطبيق أي ثيم على «سوق الحرفيين العام» لتغيير شكل السوق بالكامل، أو تطبيقه على أي متجر فنان فردي مع الاحتفاظ بجميع منتجاته كما هي.',
      cta: onNavigateMode ? 'استعرض الـ 64 ثيماً' : undefined,
      action: () => onNavigateMode?.('themes'),
    },
    {
      num: '03',
      icon: Blocks,
      title: 'تخصيص المتجر بالسحب والإفلات (الاستوديو)',
      body: 'من تبويب «الأقسام» اسحب أي بلوك وأفلته في المعاينة أو اضغط (+). من الشريط الأيسر (التصميم / القسم / البراند / الطلبات) غيّر الألوان، الخطوط، الشعار، واسم العلامة التجارية، وشاهد التعديل فوراً على شاشة الموبايل أو الكمبيوتر.',
    },
    {
      num: '04',
      icon: PlayCircle,
      title: 'الفيديوهات والروابط التفاعلية الداخلية',
      body: 'ضع رابط يوتيوب أو شورتس أو تيك توك أو فيسبوك داخل أي قسم أو منتج. عند الضغط على «شاهد كواليس الورشة» يفتح الفيديو داخلياً عبر قائمة منسدلة تتكيف مع أبعاد الفيديو وتُغلق تلقائياً بعد الانتهاء دون مغادرة الموقع.',
    },
    {
      num: '05',
      icon: Tag,
      title: 'العروض، هدايا السلة، ونافذة العرض الترحيبي',
      body: 'كل متجر يدعم السلة، تعديل الكمية من البطاقة، وأكواد خصم بنسبة (%) أو مبلغ ثابت أو شحن مجاني أو «اشترِ 2 واحصل على 1 هدية». ومن تبويب «العروض» يمكنك تفعيل «النافذة الترحيبية المنبثقة» التي تظهر للزائر فور فتح الرابط لنسخ الكود والتسجيل.',
    },
    {
      num: '06',
      icon: Palette,
      title: 'الوضع النهاري والليلي والتوافق مع الهاتف',
      body: 'يمكنك التبديل بين الوضع النهاري والليلي للمنصة بالكامل من الشريط العلوي، أو تغيير مظهر المتجر وحده من إعدادات التصميم، مع توافق كامل لشاشات الأندرويد والآيفون بدون أي تمرير أفقي.',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 space-y-2">
        <p className="text-xs font-bold text-stone-900 dark:text-stone-100">
          دليل استخدام منصة حِرفة ستوديو
        </p>
        <p className="text-[11px] text-stone-600 dark:text-stone-300 leading-relaxed">
          شرح سريع ومرتب لكل أجزاء المنصة: كيف تتحكم في شكل سوق الحرفيين مثل أمازون ونون، وكيف يبني كل فنان متجره.
        </p>
        {onStartTour && (
          <button
            type="button"
            onClick={onStartTour}
            className="w-full py-2 px-3 text-xs font-bold rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:opacity-90 flex items-center justify-center gap-1.5"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>بدء الجولة التعريفية السريعة</span>
          </button>
        )}
      </div>

      <div className="space-y-3">
        {chapters.map((ch) => {
          const Icon = ch.icon;
          return (
            <div
              key={ch.num}
              className="p-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 space-y-1.5"
            >
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                  {ch.num}
                </span>
                <Icon className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <h4 className="text-xs font-bold text-stone-900 dark:text-stone-100">
                  {ch.title}
                </h4>
              </div>
              <p className="text-[11px] text-stone-600 dark:text-stone-400 leading-relaxed">
                {ch.body}
              </p>
              {ch.cta && (
                <button
                  type="button"
                  onClick={ch.action}
                  className="text-[11px] font-bold text-amber-700 dark:text-amber-400 hover:underline pt-0.5"
                >
                  {ch.cta} ←
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="p-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/60 flex items-start gap-2.5">
        <Gift className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        <p className="text-[11px] text-stone-600 dark:text-stone-300 leading-relaxed">
          تلميح: لتجربة النافذة الترحيبية المنبثقة فوراً، افتح <strong>سوق الحرفيين</strong> أو <strong>المتجر المباشر</strong> واضغط على زر «عرض ترحيبي».
        </p>
      </div>
    </div>
  );
};
