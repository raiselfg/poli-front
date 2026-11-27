import { z } from 'zod';

const coordinate = (min: number, max: number) =>
  z
    .string()
    .trim()
    .min(1, 'Укажите координату')
    .regex(
      /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i,
      'Введите число с точкой в качестве разделителя'
    )
    .refine(
      (value) => Number(value) >= min && Number(value) <= max,
      `Введите число от ${min} до ${max}`
    );
const socialLink = z
  .string()
  .trim()
  .refine(
    (value) =>
      value === '' || z.url({ protocol: /^https?$/ }).safeParse(value).success,
    'Введите ссылку, начинающуюся с https:// или http://'
  );

export const contactFormSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, 'Введите телефон')
    .max(40, 'Не более 40 символов'),
  email: z.string().trim().max(254, 'Не более 254 символов'),
  address: z.string().trim().min(1, 'Введите адрес'),
  latitude: coordinate(-90, 90),
  longitude: coordinate(-180, 180),
  working_hours: z.string().max(255, 'Не более 255 символов'),
  telegram_url: socialLink,
  whatsapp_url: socialLink,
});
export type ContactFormValues = z.infer<typeof contactFormSchema>;
