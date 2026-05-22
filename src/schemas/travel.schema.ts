import { z } from 'zod';
export const createSchema = z.object({
    routeName: z.string()
        .min(1, "Назва маршруту обов'язкова")
        .max(100, "Назва не може перевищувати 100 символів"),

    description: z.string()
        .max(500, "Опис занадто довгий")
        .optional(),

    price: z.number()
        .positive("Ціна має бути більшою за нуль"),

    durationDays: z.number()
        .int("Тривалість має бути цілим числом")
        .min(1, "Тривалість має бути хоча б 1 день")
});

export const updateSchema = createSchema.partial();

export type CreateInput = z.infer<typeof createSchema>;
export type UpdateInput = z.infer<typeof updateSchema>;

export type TravelRoute = CreateInput & {
    id: string;
    createdAt: Date;
    updatedAt: Date;
};