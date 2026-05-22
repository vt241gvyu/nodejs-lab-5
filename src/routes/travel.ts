import { Router, Request, Response, NextFunction } from 'express';
import { createSchema, updateSchema, CreateInput, UpdateInput } from '../schemas/travel.schema';
import { validate } from '../middleware/validate';
import * as storage from '../storage/travel';

const router = Router();

router.get('/weekend', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const routes = await storage.getWeekendRoutes();
        res.json(routes);
    } catch (error) {
        next(error);
    }
});

router.get('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { search, maxPrice, sort, page, limit } = req.query;

        const result = await storage.getAllRoutes({
            search: search as string,
            maxPrice: maxPrice ? Number(maxPrice) : undefined,
            sort: sort as string,
            page: page ? Number(page) : undefined,
            limit: limit ? Number(limit) : undefined
        });

        res.json(result);
    } catch (error) {
        next(error);
    }
});

router.post('/', validate(createSchema), async (req: Request<unknown, unknown, CreateInput>, res: Response, next: NextFunction) => {
    try {
        const newRoute = await storage.createRoute(req.body);
        res.status(201).json(newRoute);
    } catch (error) {
        next(error);
    }
});

router.get('/:id', async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
    try {
        const route = await storage.getRouteById(req.params.id);

        if (!route) {
            return res.status(404).json({ message: 'Туристичний маршрут не знайдено' });
        }
        res.json(route);
    } catch (error) {
        next(error);
    }
});

router.patch('/:id', validate(updateSchema), async (req: Request<{ id: string }, unknown, UpdateInput>, res: Response, next: NextFunction) => {
    try {
        const updatedRoute = await storage.updateRoute(req.params.id, req.body);

        if (!updatedRoute) {
            return res.status(404).json({ message: 'Туристичний маршрут не знайдено' });
        }
        res.json(updatedRoute);
    } catch (error) {
        next(error);
    }
});

router.delete('/:id', async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
    try {
        const isDeleted = await storage.deleteRoute(req.params.id);
        if (!isDeleted) {
            return res.status(404).json({ message: 'Туристичний маршрут не знайдено' });
        }
        res.status(204).send();
    } catch (error) {
        next(error);
    }
});

export default router;