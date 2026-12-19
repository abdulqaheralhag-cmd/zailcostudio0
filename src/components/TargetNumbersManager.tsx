import React, { useState } from 'react';
import { Globe, Phone, Plus, Star, Trash2 } from 'lucide-react';
import { BrandKit, TargetNumberItem } from '../types/studio';
import { normalizeWhatsAppPhone, validateWebhookUrl } from '../utils/dispatchEngine';

interface TargetNumbersManagerProps {
  brand: BrandKit;
  onChange: (nextBrand: BrandKit) => void;
}

export const TargetNumbersManager: React.FC<TargetNumbersManagerProps> = ({
  brand,
  onChange,
}) => {
  const [newLabel, setNewLabel] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const numbers = brand.targetNumbers || [];
  const webhookCheck = brand.webhookUrl.trim()
    ? validateWebhookUrl(brand.webhookUrl)
    : { valid: true };

  const handleAddNumber = () => {
    const cleanPhone = normalizeWhatsAppPhone(newPhone);
    if (cleanPhone.length < 7) {
      setErrorMsg('يرجى إدخال رقم واتساب صحيح (مثال: 780555905 أو 967780555905)');
      return;
    }
    const item: TargetNumberItem = {
      id: `target_${Date.now()}`,
      label: newLabel.trim() || 'رقم إرسال إضافي',
      phone: cleanPhone,
      isPrimary: numbers.length === 0,
    };
    onChange({
      ...brand,
      targetNumbers: [...numbers, item],
    });
    setNewLabel('');
    setNewPhone('');
    setErrorMsg(null);
  };

  const handleSetPrimary = (id: string) => {
    onChange({
      ...brand,
      targetNumbers: numbers.map((n) => ({
        ...n,
        isPrimary: n.id === id,
      })),
    });
  };

  const handleDelete = (id: string) => {
    const filtered = numbers.filter((n) => n.id !== id);
    if (filtered.length > 0 && !filtered.some((n) => n.isPrimary)) {
      filtered[0] = { ...filtered[0], isPrimary: true };
    }
    onChange({
      ...brand,
      targetNumbers: filtered,
    });
  };

  const handleRestoreBrandDefault = () => {
    const cleanBrandWa = normalizeWhatsAppPhone(brand.whatsapp || '780555905');
    if (numbers.some((n) => normalizeWhatsAppPhone(n.phone) === cleanBrandWa)) return;
    onChange({
      ...brand,
      targetNumbers: [
        {
          id: `target_brand_${Date.now()}`,
          label: `واتساب ${brand.companyName.slice(0, 18)}`,
          phone: cleanBrandWa,
          isPrimary: numbers.length === 0,
        },
        ...numbers,
      ],
    });
  };

  return (
    <div className="space-y-5">
      {/* Default Brand Contacts Reference Summary */}
      <div className="p-3.5 rounded-xl bg-[#F6F8F6] border border-[#E2E8E4] space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-[#1E2421]">
            بيانات التواصل المعتمدة في الهوية
          </span>
          <button
            type="button"
            onClick={handleRestoreBrandDefault}
            className="text-[11px] font-bold text-[#1B7F3A] hover:underline cursor-pointer whitespace-nowrap"
          >
            + إدراج رقم الهوية ({brand.whatsapp})
          </button>
        </div>
        <p className="text-xs text-[#4B5850] tabular-nums leading-relaxed">
          الرقم المجاني: {brand.tollFreeNumber} · واتساب: {brand.whatsapp} · فيسبوك:{' '}
          <span dir="ltr">{brand.facebook}</span> · إنستغرام:{' '}
          <span dir="ltr">{brand.instagram}</span>
        </p>
      </div>

      {/* Target Numbers List */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="text-xs font-extrabold text-[#1E2421]">
            أرقام الإرسال المستهدفة (واتساب)
          </div>
          <span className="text-[11px] font-semibold text-[#5F6D64] tabular-nums">
            {numbers.length} أرقام مسجلة
          </span>
        </div>
        <p className="text-[11px] text-[#5F6D64] leading-relaxed">
          القائمة فارغة افتراضياً لتتمكن من إدخال وحفظ أرقام المستلمين المستهدفين حسب رغبتك.
        </p>

        {numbers.length === 0 ? (
          <div className="p-4 text-center rounded-xl border border-dashed border-[#DCE3DE] text-xs text-[#5F6D64] bg-[#FAFBF9]">
            لا توجد أرقام إرسال مسجلة حالياً. أدخل التسمية والرقم في الحقول أدناه لإضافته.
          </div>
        ) : (
          <div className="divide-y divide-[#EEF2EF] border border-[#E2E8E4] rounded-xl bg-white overflow-hidden">
            {numbers.map((item) => (
              <div
                key={item.id}
                className="px-3.5 py-2.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#1B7F3A] shrink-0" />
                    <span className="text-xs font-bold text-[#1E2421] truncate">
                      {item.label}
                    </span>
                    {item.isPrimary && (
                      <span className="text-[11px] font-bold text-[#1B7F3A] whitespace-nowrap">
                        · أساسي
                      </span>
                    )}
                  </div>
                  <div
                    dir="ltr"
                    className="text-xs text-[#5F6D64] tabular-nums text-right mt-0.5"
                  >
                    +{normalizeWhatsAppPhone(item.phone)}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {!item.isPrimary && (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(item.id)}
                      title="تعيين كرقم أساسي"
                      className="px-2 py-1 text-[11px] font-bold border border-[#DCE3DE] rounded-lg text-[#4B5850] hover:bg-[#F5F7F5] cursor-pointer flex items-center gap-1 whitespace-nowrap"
                    >
                      <Star className="w-3 h-3 text-[#D97706]" />
                      <span>أساسي</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    title="حذف الرقم"
                    className="p-1.5 rounded-lg text-[#C62828] hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add New Target Number */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1">
          <input
            type="text"
            placeholder="التسمية (مثال: رقم المدير / فريق المبيعات)"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            className="sm:col-span-5 px-3 py-2 text-xs border border-[#DCE3DE] rounded-lg focus:outline-none focus:border-[#1B7F3A]"
          />
          <input
            type="tel"
            dir="ltr"
            placeholder="780555905 أو 967780555905"
            value={newPhone}
            onChange={(e) => {
              setNewPhone(e.target.value);
              setErrorMsg(null);
            }}
            className="sm:col-span-5 px-3 py-2 text-xs border border-[#DCE3DE] rounded-lg focus:outline-none focus:border-[#1B7F3A] tabular-nums"
          />
          <button
            type="button"
            onClick={handleAddNumber}
            className="sm:col-span-2 px-3 py-2 text-xs font-bold bg-[#1B7F3A] text-white rounded-lg hover:bg-[#15642D] cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إضافة</span>
          </button>
        </div>
        {errorMsg && <p className="text-[11px] font-bold text-[#C62828]">{errorMsg}</p>}
      </div>

      {/* Optional External Messaging Gateway (Webhook / API) */}
      <div className="pt-4 border-t border-[#EEF2EF] space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1E2421]">
          <Globe className="w-3.5 h-3.5 text-[#1B7F3A]" />
          <span>إعدادات بوابة خارجية اختيارية (Webhook / API)</span>
        </div>
        <p className="text-[11px] text-[#5F6D64] leading-relaxed">
          اختياري: إذا كنت تشغّل بوابة إرسال آلي خاصة بك، أدخل رابط Webhook الآمن لإرسال المسودات بصيغة JSON بضغطة زر.
        </p>
        <input
          type="url"
          dir="ltr"
          placeholder="https://your-gateway.example.com/api/whatsapp-dispatch"
          value={brand.webhookUrl}
          onChange={(e) => onChange({ ...brand, webhookUrl: e.target.value })}
          className="w-full px-3 py-2 text-xs border border-[#DCE3DE] rounded-lg focus:outline-none focus:border-[#1B7F3A]"
        />
        {!webhookCheck.valid && (
          <p className="text-[11px] font-bold text-[#C62828]">{webhookCheck.reason}</p>
        )}
      </div>
    </div>
  );
};
