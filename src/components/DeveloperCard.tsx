import React from 'react';

export interface DeveloperInfo {
  name: string;
  role: string;
  phones: string[];
  email?: string;
  website?: string;
  appVersion?: string;
}

export const DEFAULT_DEVELOPER_INFO: DeveloperInfo = {
  name: 'المهندس عبدالقاهر احمد علي محمد',
  role: 'تصميم وتطوير التطبيق',
  phones: ['96772812122', '967734971701'],
  appVersion: '2.1.0',
};

export const DeveloperCard: React.FC<{ info?: DeveloperInfo }> = ({
  info = DEFAULT_DEVELOPER_INFO,
}) => {
  return (
    <div
      dir="rtl"
      className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm text-right"
    >
      <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
        <div>
          <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
            بيانات المطور
          </span>
          <h3 className="mt-2 text-lg font-bold text-gray-900">{info.name}</h3>
          <p className="text-sm text-gray-500">{info.role}</p>
        </div>
        {info.appVersion && (
          <span className="text-xs text-gray-400 font-mono">
            v{info.appVersion}
          </span>
        )}
      </div>

      <div className="space-y-2.5">
        {info.phones.map((phone) => {
          const clean = phone.replace(/[^\d]/g, '');
          return (
            <div
              key={phone}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gray-50 px-3.5 py-2.5"
            >
              <span className="font-mono text-sm font-semibold text-gray-800" dir="ltr">
                +{clean}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={`tel:+${clean}`}
                  className="rounded-lg bg-white border border-gray-200 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-100"
                >
                  اتصال
                </a>
                <a
                  href={`https://wa.me/${clean}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                >
                  واتساب
                </a>
              </div>
            </div>
          );
        })}

        {info.email && (
          <p className="text-sm text-gray-600 pt-1">
            البريد الإلكتروني: <span className="font-mono">{info.email}</span>
          </p>
        )}
        {info.website && (
          <p className="text-sm text-gray-600">
            الموقع: <span className="font-mono">{info.website}</span>
          </p>
        )}
      </div>
    </div>
  );
};
