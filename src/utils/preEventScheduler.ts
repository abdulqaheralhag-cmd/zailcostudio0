import {
  BrandConfig,
  CategoryKey,
  composeSmartMessage,
  LibraryItem,
  MessagesLibrary,
} from './smartComposer';

export type RecommendedAspectRatio = '1080x1080' | '1080x1350' | '1080x1920';

export interface TargetRecipient {
  id: string;
  label: string;
  phone: string;
  isDefault?: boolean;
}

export interface ScheduleRule {
  category: 'friday' | 'religious_eid' | 'yemeni_national';
  enabled: boolean;
  leadHours: number;
  aspectRatio: RecommendedAspectRatio;
  recipientId?: string;
}

export interface FixedOccasionDate {
  id: string;
  title: string;
  category: 'religious_eid' | 'yemeni_national';
  /** YYYY-MM-DD */
  dateISO: string;
  itemId?: string;
}

export interface PreparedDraft {
  id: string;
  eventKey: string;
  eventTitle: string;
  category: CategoryKey;
  scheduledForISO: string;
  createdAtISO: string;
  posterText: string;
  socialCaption: string;
  aspectRatio: RecommendedAspectRatio;
  recipientPhone?: string;
  recipientLabel?: string;
  isRead: boolean;
  isSent: boolean;
}

export const DEFAULT_SCHEDULE_RULES: ScheduleRule[] = [
  {
    category: 'friday',
    enabled: true,
    leadHours: 18,
    aspectRatio: '1080x1920',
  },
  {
    category: 'yemeni_national',
    enabled: true,
    leadHours: 24,
    aspectRatio: '1080x1350',
  },
  {
    category: 'religious_eid',
    enabled: true,
    leadHours: 36,
    aspectRatio: '1080x1920',
  },
];

function getNextFridayTriggerWindow(now: Date, leadHours: number): {
  eventDate: Date;
  triggerFrom: Date;
} {
  const candidate = new Date(now);
  const dayDiff = (5 - candidate.getDay() + 7) % 7;
  candidate.setDate(candidate.getDate() + dayDiff);
  candidate.setHours(8, 0, 0, 0);

  if (dayDiff === 0 && now.getTime() > candidate.getTime() + 6 * 3600 * 1000) {
    candidate.setDate(candidate.getDate() + 7);
  }

  const triggerFrom = new Date(candidate.getTime() - leadHours * 3600 * 1000);
  return { eventDate: candidate, triggerFrom };
}

export function evaluateDueDrafts(params: {
  now?: Date;
  library: MessagesLibrary;
  rules: ScheduleRule[];
  fixedOccasions?: FixedOccasionDate[];
  recipients?: TargetRecipient[];
  existingDrafts: PreparedDraft[];
  brand?: BrandConfig;
}): PreparedDraft[] {
  const now = params.now ?? new Date();
  const {
    library,
    rules,
    fixedOccasions = [],
    recipients = [],
    existingDrafts,
    brand,
  } = params;

  const existingKeys = new Set(existingDrafts.map((d) => d.eventKey));
  const newlyCreated: PreparedDraft[] = [];

  const resolveRecipient = (recipientId?: string): TargetRecipient | undefined => {
    if (recipientId) {
      const found = recipients.find((r) => r.id === recipientId);
      if (found) return found;
    }
    return recipients.find((r) => r.isDefault) ?? recipients[0];
  };

  const fridayRule = rules.find((r) => r.category === 'friday' && r.enabled);
  if (fridayRule) {
    const { eventDate, triggerFrom } = getNextFridayTriggerWindow(
      now,
      fridayRule.leadHours
    );
    const dateStamp = eventDate.toISOString().slice(0, 10);
    const eventKey = `friday:${dateStamp}`;

    if (now.getTime() >= triggerFrom.getTime() && !existingKeys.has(eventKey)) {
      const composed = composeSmartMessage(library, {
        category: 'friday',
        includeOpening: true,
        includeClosing: true,
        includeBrandFooter: true,
        brand,
      });
      const target = resolveRecipient(fridayRule.recipientId);

      newlyCreated.push({
        id: `draft-${Date.now()}-fri`,
        eventKey,
        eventTitle: `رسالة ومنشور الجمعة (${dateStamp})`,
        category: 'friday',
        scheduledForISO: eventDate.toISOString(),
        createdAtISO: now.toISOString(),
        posterText: composed.posterText,
        socialCaption: composed.socialCaption,
        aspectRatio: fridayRule.aspectRatio,
        recipientPhone: target?.phone,
        recipientLabel: target?.label,
        isRead: false,
        isSent: false,
      });
      existingKeys.add(eventKey);
    }
  }

  for (const occ of fixedOccasions) {
    const matchingRule = rules.find(
      (r) => r.category === occ.category && r.enabled
    );
    if (!matchingRule) continue;

    const eventDate = new Date(`${occ.dateISO}T08:00:00`);
    if (Number.isNaN(eventDate.getTime())) continue;

    const triggerFrom = new Date(
      eventDate.getTime() - matchingRule.leadHours * 3600 * 1000
    );
    const eventKey = `occ:${occ.id}:${occ.dateISO}`;

    if (now.getTime() >= triggerFrom.getTime() && !existingKeys.has(eventKey)) {
      const matchedItem: LibraryItem | undefined = occ.itemId
        ? library.items.find((i) => i.id === occ.itemId)
        : undefined;

      const composed = composeSmartMessage(library, {
        category: occ.category,
        selectedItem: matchedItem ?? null,
        includeOpening: true,
        includeClosing: true,
        includeBrandFooter: true,
        brand,
      });
      const target = resolveRecipient(matchingRule.recipientId);

      newlyCreated.push({
        id: `draft-${Date.now()}-${occ.id}`,
        eventKey,
        eventTitle: `${occ.title} (${occ.dateISO})`,
        category: occ.category,
        scheduledForISO: eventDate.toISOString(),
        createdAtISO: now.toISOString(),
        posterText: composed.posterText,
        socialCaption: composed.socialCaption,
        aspectRatio: matchingRule.aspectRatio,
        recipientPhone: target?.phone,
        recipientLabel: target?.label,
        isRead: false,
        isSent: false,
      });
      existingKeys.add(eventKey);
    }
  }

  return newlyCreated;
}

export function buildWhatsAppUrl(phone: string, messageText: string): string {
  const cleanPhone = phone.replace(/[^\d]/g, '');
  const encoded = encodeURIComponent(messageText);
  return cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
}

export async function triggerSystemNotification(
  title: string,
  body: string
): Promise<void> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return;
  }
  if (Notification.permission === 'default') {
    await Notification.requestPermission();
  }
  if (Notification.permission === 'granted') {
    new Notification(title, { body });
  }
}
