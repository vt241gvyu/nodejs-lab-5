import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app';
import * as dbHandler from './setup';
import TravelRouteModel from '../src/models/travel.model';

beforeAll(async () => {
    await dbHandler.connect();
});

afterEach(async () => {
    await dbHandler.clearDatabase();
});

afterAll(async () => {
    await dbHandler.closeDatabase();
});

const validRouteData = {
    routeName: 'Поїздка в Карпати',
    description: 'Їдемо в Буковель кататися на лижах',
    price: 18000,
    durationDays: 3
};

describe('Unit-тести моделі TravelRoute', () => {
    it('має успішно створювати маршрут та генерувати віртуальне поле pricePerDay', async () => {
        const route = new TravelRouteModel(validRouteData);
        await route.save();

        expect(route._id).toBeDefined();
        expect(route.createdAt).toBeDefined();
        expect(route.pricePerDay).toBe('6000.00');
    });

    it('має відхиляти створення з негативною ціною (кастомний валідатор)', async () => {
        const invalidRoute = new TravelRouteModel({ ...validRouteData, price: -100 });

        let error: any;
        try {
            await invalidRoute.save();
        } catch (err) {
            error = err;
        }

        expect(error).toBeDefined();
        expect(error.errors.price).toBeDefined();
    });
});

describe('Інтеграційні тести для Travel Routes API', () => {

    describe('POST /api/routes', () => {
        it('має успішно створювати новий маршрут і повертати статус 201', async () => {
            const res = await request(app)
                .post('/api/routes')
                .send(validRouteData)
                .expect(201)
                .expect('Content-Type', /json/);

            expect(res.body).toHaveProperty('id');
            expect(res.body.routeName).toBe(validRouteData.routeName);
            expect(res.body).toHaveProperty('createdAt');
        });

        it('має повертати статус 400, якщо не передано назву маршруту', async () => {
            const invalidData = { price: 1000, durationDays: 2 };
            const res = await request(app).post('/api/routes').send(invalidData).expect(400);
            expect(res.body.message).toBe('Невалідні дані запиту');
        });
    });

    describe('GET /api/routes', () => {
        it('має повертати порожній масив у полі data, якщо база порожня', async () => {
            const res = await request(app).get('/api/routes').expect(200);
            expect(res.body.data).toEqual([]);
            expect(res.body.pagination.totalItems).toBe(0);
        });

        it('має повертати масив з маршрутами у полі data', async () => {
            await request(app).post('/api/routes').send(validRouteData);

            const res = await request(app).get('/api/routes').expect(200);
            expect(res.body.data).toHaveLength(1);
            expect(res.body.data[0].routeName).toBe(validRouteData.routeName);
        });
    });

    describe('GET /api/routes/:id', () => {
        it('має повертати конкретний маршрут за існуючим ID', async () => {
            const createdRes = await request(app).post('/api/routes').send(validRouteData);
            const routeId = createdRes.body.id;

            const res = await request(app).get(`/api/routes/${routeId}`).expect(200);
            expect(res.body.id).toBe(routeId);
        });

        it('має повертати 400 (CastError), якщо формат ID неправильний', async () => {
            const res = await request(app).get('/api/routes/fake-id-123').expect(400);
            expect(res.body.message).toBe('Невалідний формат ID');
        });

        it('має повертати статус 404, якщо маршрут з валідним ID не існує', async () => {
            const fakeValidId = new mongoose.Types.ObjectId();
            const res = await request(app).get(`/api/routes/${fakeValidId}`).expect(404);
            expect(res.body.message).toBe('Туристичний маршрут не знайдено');
        });
    });

    describe('PATCH /api/routes/:id', () => {
        it('має успішно оновлювати передані поля маршруту', async () => {
            const createdRes = await request(app).post('/api/routes').send(validRouteData);
            const routeId = createdRes.body.id;

            const res = await request(app)
                .patch(`/api/routes/${routeId}`)
                .send({ price: 5000 })
                .expect(200);

            expect(res.body.price).toBe(5000);
        });

        it('має повертати 404 при спробі оновити неіснуючий маршрут (але з валідним ID)', async () => {
            const fakeValidId = new mongoose.Types.ObjectId();
            await request(app).patch(`/api/routes/${fakeValidId}`).send({ price: 100 }).expect(404);
        });
    });

    describe('DELETE /api/routes/:id', () => {
        it('має видаляти маршрут і повертати статус 204 No Content', async () => {
            const createdRes = await request(app).post('/api/routes').send(validRouteData);
            const routeId = createdRes.body.id;

            await request(app).delete(`/api/routes/${routeId}`).expect(204);
            await request(app).get(`/api/routes/${routeId}`).expect(404);
        });
        it('має повертати 404 при спробі видалити неіснуючий маршрут', async () => {
            const fakeValidId = new mongoose.Types.ObjectId();
            await request(app).delete(`/api/routes/${fakeValidId}`).expect(404);
        });
    });

    describe('GET /api/routes з фільтрацією (Mongoose Query API)', () => {
        beforeEach(async () => {
            await request(app).post('/api/routes').send({ routeName: 'Поїздка в Карпати', price: 10000, durationDays: 3 });
            await request(app).post('/api/routes').send({ routeName: 'Одеса море', price: 15000, durationDays: 5 });
            await request(app).post('/api/routes').send({ routeName: 'Екскурсія Львів', price: 3500, durationDays: 2 });
        });

        it('має фільтрувати маршрути за текстом (search)', async () => {
            const res = await request(app).get('/api/routes?search=карп').expect(200);
            expect(res.body.data).toHaveLength(1);
            expect(res.body.data[0].routeName).toBe('Поїздка в Карпати');
        });

        it('має працювати пагінація', async () => {
            const res = await request(app).get('/api/routes?limit=2&page=1').expect(200);
            expect(res.body.data).toHaveLength(2);
            expect(res.body.pagination.totalPages).toBe(2);
            expect(res.body.pagination.totalItems).toBe(3);
        });

        it('має працювати специфічний маршрут GET /api/routes/weekend', async () => {
            const res = await request(app).get('/api/routes/weekend').expect(200);
            expect(res.body).toHaveLength(2);
        });
    });
});

describe('Граничні випадки (Coverage для errorHandler, routes та storage)', () => {

    beforeAll(() => {
        jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterAll(() => {
        jest.restoreAllMocks();
    });

    it('має правильно сортувати маршрути за допомогою sort:asc та sort:desc', async () => {
        await request(app).post('/api/routes').send({ routeName: 'Дешевий тур', price: 1000, durationDays: 1 });
        await request(app).post('/api/routes').send({ routeName: 'Дорогий тур', price: 5000, durationDays: 1 });

        const resDesc = await request(app).get('/api/routes?sort=price:desc');
        expect(resDesc.body.data[0].price).toBe(5000);

        const resAsc = await request(app).get('/api/routes?sort=price:asc');
        expect(resAsc.body.data[0].price).toBe(1000);
    });

    it('має повертати статус 500 при несподіваній помилці бази даних', async () => {
        jest.spyOn(TravelRouteModel, 'create').mockRejectedValueOnce(new Error('Штучна поломка сервера для тесту'));

        const res = await request(app).post('/api/routes').send(validRouteData);

        expect(res.status).toBe(500);
        expect(res.body.message).toBe('Внутрішня помилка сервера');
    });

    it('має повертати статус 409 при конфлікті дублікатів (код 11000)', async () => {
        const duplicateError = new Error('Duplicate key error');
        (duplicateError as any).code = 11000;

        jest.spyOn(TravelRouteModel, 'create').mockRejectedValueOnce(duplicateError);

        const res = await request(app).post('/api/routes').send(validRouteData);

        expect(res.status).toBe(409);
        expect(res.body.message).toBe('Такий запис уже існує (конфлікт)');
    });

    it('має повертати 400 при помилці валідації на рівні БД', async () => {
        const fakeInvalidDoc = new TravelRouteModel({ price: -100 });
        const realValidationError = fakeInvalidDoc.validateSync();

        jest.spyOn(TravelRouteModel, 'create').mockRejectedValueOnce(realValidationError);

        const res = await request(app).post('/api/routes').send(validRouteData);

        expect(res.status).toBe(400);
        expect(res.body.message).toBe('Помилка валідації бази даних');
    });

    it('має фільтрувати маршрути за maxPrice', async () => {
        await request(app).post('/api/routes').send({ routeName: 'Дешевий тур', price: 1000, durationDays: 1 });
        await request(app).post('/api/routes').send({ routeName: 'Дорогий тур', price: 5000, durationDays: 1 });

        const res = await request(app).get('/api/routes?maxPrice=3000');
        expect(res.status).toBe(200);
        expect(res.body.data).toHaveLength(1);
        expect(res.body.data[0].price).toBe(1000);
    });

    it('має перехоплювати помилки бази даних у всіх роутах (next(error))', async () => {
        const fakeId = new mongoose.Types.ObjectId();

        jest.spyOn(TravelRouteModel, 'find').mockImplementationOnce(() => { throw new Error('Штучна помилка БД'); });
        await request(app).get('/api/routes/weekend').expect(500);

        jest.spyOn(TravelRouteModel, 'find').mockImplementationOnce(() => { throw new Error('Штучна помилка БД'); });
        await request(app).get('/api/routes').expect(500);

        jest.spyOn(TravelRouteModel, 'findById').mockImplementationOnce(() => { throw new Error('Штучна помилка БД'); });
        await request(app).get(`/api/routes/${fakeId}`).expect(500);

        jest.spyOn(TravelRouteModel, 'findByIdAndUpdate').mockImplementationOnce(() => { throw new Error('Штучна помилка БД'); });
        await request(app).patch(`/api/routes/${fakeId}`).send({ price: 100 }).expect(500);

        jest.spyOn(TravelRouteModel, 'findByIdAndDelete').mockImplementationOnce(() => { throw new Error('Штучна помилка БД'); });
        await request(app).delete(`/api/routes/${fakeId}`).expect(500);
    });
});