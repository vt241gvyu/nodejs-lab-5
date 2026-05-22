import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import mongoose from 'mongoose';

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {

    if (err instanceof ZodError) {
        return res.status(400).json({
            status: 'error',
            message: 'Невалідні дані запиту',
            errors: err.issues
        });
    }


    if (err instanceof mongoose.Error.CastError) {
        return res.status(400).json({
            status: 'error',
            message: 'Невалідний формат ID'
        });
    }

    if (err instanceof mongoose.Error.ValidationError) {
        return res.status(400).json({
            status: 'error',
            message: 'Помилка валідації бази даних',
            details: err.message
        });
    }

    if (err.code === 11000) {
        return res.status(409).json({
            status: 'error',
            message: 'Такий запис уже існує (конфлікт)'
        });
    }

    console.error('Критична помилка:', err);
    return res.status(500).json({
        status: 'error',
        message: 'Внутрішня помилка сервера'
    });
};