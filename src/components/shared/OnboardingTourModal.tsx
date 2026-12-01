import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Blocks,
  BookOpen,
  Gift,
  LayoutGrid,
  Store,
  X,
} from 'lucide-react';
import { AppWorkspaceMode } from '../../types/platform';
import { THEME_PRESETS } from '../../data/themes';

interface OnboardingTourModalProps {
  open: boolean;
  onClose: () => void;
  onNavigateMode: (mode: AppWorkspaceMode) => void;
  onOpenGuideDrawer: () => void;
}

const TOUR_STEPS: {
  title: string;
  subtitle: string;
  body: string;
  targetMode: AppWorkspaceMode;
  targetLabel: string;
  icon: typeof Store;
}[] = [
  {
    title: 'أهلاً بك! كيف تعمل المنصة؟ (الصورة الكاملة)',
    subtitle: 'الخطوة 1 من 5 · نظام السوق المجمّع + متاجر الفنانين',
    body: 'تتكون المنصة من واجهتين أساسيتين: «سوق الحرفيين العام» (مثل أمازون ونون) الذي يجمع معروضات جميع التجار في سوق واحد وتتحكم أنت في شكله وثيمه، و«المتجر المباشر» المستقل لكل فنان باسمه وعلامته التجارية.',
    targetMode: 'marketplace',
    targetLabel: 'معاينة سوق الحرفيين العام',
    icon: Store,
  },
  {
    title: 'سوق الحرفيين العام — غيّر شكل السوق كما تفعل أمازون ونون',
    subtitle: 'الخطوة 2 من 5 · سمات السوق متعدد التجار',
    body: 'في صفحة «سوق الحرفيين» ستجد زراً خاصاً بك كمدير للمنصة لتغيير ثيم وتوزيعة وألوان السوق بالكامل في أي موسم أو حملة، مع عرض كل منتجات الحرفيين وتجارهم في واجهة تسوق واحدة متجددة.',
    targetMode: 'marketplace',
    targetLabel: 'افتح سوق الحرفيين وجرب تغيير ثيم السوق',
    icon: LayoutGrid,
  },
  {
    title: `مكتبة الـ ${THEME_PRESETS.length} ثيماً — قوالب جاهزة للسوق وللمتاجر`,
    subtitle: 'الخطوة 3 من 5 · ثيمات قابلة للتبديل دون حذف المنتجات',
    body: 'الـ 64 ثيماً الموجودة في «معرض الثيمات» ليست حسابات مسجلة، بل أشكال وتصميمات جاهزة يمكنك تطبيقها إما على «سوق الحرفيين العام» بالكامل، أو على متجر أي فنان بضغطة زر مع إبقاء منتجاته كما هي.',
    targetMode: 'themes',
    targetLabel: `تصفح الـ ${THEME_PRESETS.length} ثيماً`,
    icon: LayoutGrid,
  },
  {
    title: 'استوديو التصميم بالسحب والإفلات',
    subtitle: 'الخطوة 4 من 5 · بناء وتعديل متجر الفنان',
    body: 'في «استوديو التصميم» تسحب الأقسام وتغير الألوان والخطوط والصور، وتضيف روابط فيديوهات يوتيوب وتيك توك وفيسبوك لتعمل داخلياً بقائمة منسدلة تُغلق تلقائياً بعد المشاهدة.',
    targetMode: 'studio',
    targetLabel: 'انتقل لاستوديو التصميم',
    icon: Blocks,
  },
  {
    title: 'العروض التفاعلية، النافذة الترحيبية، ودليل الاستخدام',
    subtitle: 'الخطوة 5 من 5 · جذب العملاء وإدارة الخصومات',
    body: 'من تبويب «العروض» تفعّل أكواد الخصم والهدايا (اشترِ 2 واحصل على 1) بالإضافة إلى «النافذة الترحيبية المنبثقة» التي تفتح للزائر عند دخول الرابط لنسخ الكود والتسجيل. ودليل الاستخدام الكامل متاح دائماً في القائمة الجانبية.',
    targetMode: 'storefront',
    targetLabel: 'معاينة المتجر المباشر',
    icon: Gift,
  },
];

export const OnboardingTourModal: React.FC<OnboardingTourModalProps> = ({
  open,
  onClose,
  onNavigateMode,
  onOpenGuideDrawer,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const current = TOUR_STEPS[stepIdx];
  const Icon = current.icon;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
          onClick={onClose}
        >
          <motion.div
            dir="rtl"
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 border border-stone-200 dark:border-stone-700 shadow-2xl overflow-hidden"
          >
            {/* Progress Track */}
            <div className="h-1.5 bg-stone-100 dark:bg-stone-800 w-full">
              <div
                className="h-full bg-amber-600 transition-all duration-300"
                style={{ width: `${((stepIdx + 1) / TOUR_STEPS.length) * 100}%` }}
              />
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-amber-700 dark:text-amber-400">
                      {current.subtitle}
                    </p>
                    <h3 className="text-base sm:text-lg font-extrabold leading-snug">
                      {current.title}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 shrink-0"
                  aria-label="إغلاق الجولة"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                {current.body}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onNavigateMode(current.targetMode);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-700 hover:opacity-90"
                >
                  <span>{current.targetLabel}</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenGuideDrawer();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>فتح دليل الاستخدام الكامل</span>
                </button>
              </div>

              <div className="pt-4 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  {TOUR_STEPS.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setStepIdx(idx)}
                      aria-label={`الخطوة ${idx + 1}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === stepIdx
                          ? 'w-6 bg-stone-900 dark:bg-amber-400'
                          : 'w-2 bg-stone-300 dark:bg-stone-700'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={stepIdx === 0}
                    onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg border border-stone-300 dark:border-stone-700 disabled:opacity-35"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                    <span>السابق</span>
                  </button>
                  {stepIdx < TOUR_STEPS.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setStepIdx((i) => i + 1)}
                      className="inline-flex items-center gap-1 px-4 py-2 text-xs font-bold rounded-lg bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 hover:opacity-90"
                    >
                      <span>التالي</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 text-xs font-bold rounded-lg bg-emerald-600 text-white hover:opacity-90"
                    >
                      فهمت، لنبدأ!
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
