export type PlanTier = 'solo' | 'pro' | 'business';

export interface PlanDefinition {
  id: PlanTier;
  name: string;
  tagline: string;
  priceEur: number;
  priceBgn: number;
  popular?: boolean;
  fairUsageLabel: string;
  fairUsageCalls: number;
  features: string[];
  valueProps: string[];
  /** ROI framing — why this price is obvious. */
  roiLine: string;
}

function bgn(eur: number) {
  return Math.round(eur * 1.96);
}

export const PLANS: PlanDefinition[] = [
  {
    id: 'solo',
    name: 'Solo',
    tagline: 'За един професионалист, който не може да си позволи пропуснати обаждания',
    priceEur: 39,
    priceBgn: bgn(39),
    fairUsageLabel: 'До ~200 входящи обаждания/мес.',
    fairUsageCalls: 200,
    roiLine: '≈ €1,30 на ден — по-малко от едно пропуснато обаждане.',
    valueProps: [
      'Работи, докато ти работиш с клиенти',
      'Записва резервации без теб',
      'Професионален глас 24/7',
    ],
    features: [
      'AI рецепционист — неограничено време на линия',
      'Автоматични резервации в таблото',
      '1 бизнес линия',
      'Активиране за 2 минути',
      'Поддръжка по email',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'Изборът на 7 от 10 салона с CallPi',
    priceEur: 79,
    priceBgn: bgn(79),
    popular: true,
    fairUsageLabel: 'До ~500 входящи обаждания/мес.',
    fairUsageCalls: 500,
    roiLine: 'Една резервация на седмица = 4× във връщане на инвестицията.',
    valueProps: [
      'Повече приход без нов служител',
      'Нулеви пропуснати обаждания',
      'Пълен контрол от телефона',
    ],
    features: [
      'Всичко от Solo',
      'Приоритетна AI обработка',
      'SMS потвърждения за клиенти',
      'Табло с приход и обаждания',
      'Неограничени услуги и график',
      'Приоритетна поддръжка',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    tagline: 'За салони и екипи с висок обем обаждания',
    priceEur: 149,
    priceBgn: bgn(149),
    fairUsageLabel: 'Висок капацитет · без тревога',
    fairUsageCalls: 99999,
    roiLine: 'По-малко от 5% от заплатата на рецепционист.',
    valueProps: [
      'Екип от 1 AI рецепционист на локация',
      'Максимален капацитет',
      'Персонализация на ниво enterprise',
    ],
    features: [
      'Всичко от Pro',
      'Множество локации',
      'Екипен достъп и роли',
      'Custom AI обучение за бранда',
      'Dedicated account manager',
      'API и интеграции',
    ],
  },
];

export function planById(id: PlanTier): PlanDefinition {
  return PLANS.find((p) => p.id === id) ?? PLANS[1];
}

export function nextPlanTier(current: PlanTier): PlanTier | null {
  if (current === 'solo') return 'pro';
  if (current === 'pro') return 'business';
  return null;
}

export const DEFAULT_PLAN: PlanTier = 'pro';

export const RECEPTIONIST_MONTHLY_EUR = 1200;
