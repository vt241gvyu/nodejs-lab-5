import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import { connectDB } from './config/database';
import mongoose from 'mongoose';

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    await connectDB();

    const server = app.listen(PORT, () => {
        console.log(`Сервер успішно запущено на http://localhost:${PORT}`);
        console.log(`API доступне за адресою http://localhost:${PORT}/api/routes`);
    });

    const gracefulShutdown = async (signal: string) => {
        console.log(`\nОтримано сигнал ${signal}. Завершуємо роботу...`);

        server.close(async () => {
            console.log('HTTP сервер закрито.');
            await mongoose.connection.close();
            console.log('З\'єднання з MongoDB успішно закрито.');
            process.exit(0);
        });
    };

    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
};

startServer();