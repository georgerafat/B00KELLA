import { z } from 'zod';

/**
 * Common validation schemas
 */
export const emailSchema = z
  .string()
  .email('البريد الإلكتروني غير صحيح')
  .toLowerCase()
  .trim();

export const passwordSchema = z
  .string()
  .min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل')
  .regex(/[A-Z]/, 'يجب أن تحتوي على حرف كبير واحد على الأقل')
  .regex(/[a-z]/, 'يجب أن تحتوي على حرف صغير واحد على الأقل')
  .regex(/[0-9]/, 'يجب أن تحتوي على رقم واحد على الأقل')
  .regex(/[!@#$%^&*]/, 'يجب أن تحتوي على رمز خاص واحد على الأقل (!@#$%^&*)');

export const phoneSchema = z
  .string()
  .regex(/^01[0-2,5]{1}[0-9]{8}$/, 'رقم الهاتف المصري غير صحيح')
  .length(11, 'رقم الهاتف يجب أن يكون 11 رقم');

export const nameSchema = z
  .string()
  .min(2, 'الاسم يجب أن يكون على الأقل حرفين')
  .max(50, 'الاسم يجب أن يكون أقل من 50 حرف')
  .trim();

/**
 * Registration schema
 */
export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
});

/**
 * Login schema
 */
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'كلمة المرور مطلوبة'),
});

/**
 * Update profile schema
 */
export const updateProfileSchema = z.object({
  name: nameSchema.optional(),
  phone: phoneSchema.optional(),
  avatar: z.string().url('رابط الصورة غير صحيح').optional(),
});

/**
 * Address schema
 */
export const addressSchema = z.object({
  fullName: nameSchema,
  phone: phoneSchema,
  addressLine1: z.string().min(5, 'العنوان يجب أن يكون على الأقل 5 أحرف'),
  addressLine2: z.string().optional(),
  city: z.string().min(2, 'المدينة مطلوبة'),
  state: z.string().optional(),
  postalCode: z.string().min(5, 'الرمز البريدي مطلوب'),
  country: z.string().min(2, 'الدولة مطلوبة'),
  isDefault: z.boolean().optional(),
});

/**
 * Book schema
 */
export const bookSchema = z.object({
  title: z.string().min(2, 'عنوان الكتاب مطلوب'),
  author: z.string().min(2, 'اسم المؤلف مطلوب'),
  description: z.string().min(10, 'الوصف يجب أن يكون على الأقل 10 أحرف'),
  price: z.number().positive('السعر يجب أن يكون رقم موجب'),
  categoryId: z.string().min(1, 'الفئة مطلوبة'),
  isbn: z.string().optional(),
  language: z.string().default('ar'),
  pages: z.number().positive().optional(),
  publisher: z.string().optional(),
});

/**
 * Review schema
 */
export const reviewSchema = z.object({
  rating: z.number().min(1).max(5, 'التقييم يجب أن يكون بين 1 و 5'),
  comment: z.string().min(10, 'التعليق يجب أن يكون على الأقل 10 أحرف'),
  title: z.string().optional(),
});

