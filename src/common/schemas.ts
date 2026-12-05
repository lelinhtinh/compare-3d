import { z } from 'zod';
import { UnitEnum } from './types';

export const productFormSchema = z.object({
  idx: z.string().trim().optional(),
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .refine(
      (val) => {
        return !/[,;'"?#@&=+*%():![\]{}|\\^$]/.test(val);
      },
      'Name contains special characters'
    ),
  width: z.number().positive('Width must be positive').nullable(),
  height: z.number().positive('Height must be positive').nullable(),
  length: z.number().positive('Length must be positive').nullable(),
  unit: z.enum(UnitEnum),
  color: z.string().optional(),
  sortable: z.boolean(),
});

export const productSchema = productFormSchema.extend({
  unit: productFormSchema.shape.unit.default(UnitEnum.mm),
  sortable: productFormSchema.shape.sortable.default(false),
});
