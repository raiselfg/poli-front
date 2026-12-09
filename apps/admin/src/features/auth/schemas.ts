import { z } from 'zod';

export const userSchema = z.object({
  id: z.uuid(),
  login: z.string(),
  created_at: z.string(),
});

export const loginSchema = z.object({
  login: z
    .string()
    .trim()
    .min(1, 'Введите логин')
    .min(3, 'Логин должен содержать не менее 3 символов')
    .max(32, 'Логин должен содержать не более 32 символов')
    .regex(
      /^[A-Za-z0-9][A-Za-z0-9._-]*$/,
      'Логин должен начинаться с латинской буквы или цифры и содержать только латиницу, цифры, ., _ или -'
    ),
  password: z
    .string()
    .min(1, 'Введите пароль')
    .min(6, 'Пароль должен содержать не менее 6 символов')
    .max(128, 'Пароль должен содержать не более 128 символов'),
});

export type LoginValues = z.infer<typeof loginSchema>;
