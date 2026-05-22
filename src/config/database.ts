import dns from 'node:dns';
import mongoose from 'mongoose';

export const connectDB = async (): Promise<void> => {
    try {
        const uri = process.env.MONGODB_URI;

        if (!uri) {
            throw new Error('MONGODB_URI не знайдено у файлі .env');
        }

        dns.setDefaultResultOrder('ipv4first');

        if (uri.includes('mongodb.net')) {
            dns.setServers(['8.8.8.8', '1.1.1.1']);
        }

        await mongoose.connect(uri);
        console.log('Успішно підключено до MongoDB Atlas');

        mongoose.connection.on('error', (err) => {
            console.error('Помилка підключення до MongoDB:', err);
        });

        mongoose.connection.on('disconnected', () => {
            console.warn('Відключено від MongoDB');
        });

    } catch (error) {
        console.error('Критична помилка підключення до БД:', error);
        process.exit(1);
    }
};
