import TravelRouteModel from '../models/travel.model';
import { CreateInput, UpdateInput } from '../schemas/travel.schema';

export interface RouteFilters {
    search?: string;
    maxPrice?: number;
    sort?: string;
    page?: number;
    limit?: number;
}

export const getAllRoutes = async (filters: RouteFilters = {}) => {
    const { search, maxPrice, sort, page = 1, limit = 10 } = filters;
    const query: any = {};

    if (search) {
        query.routeName = { $regex: search, $options: 'i' };
    }
    if (maxPrice) {
        query.price = { $lte: maxPrice };
    }

    let sortOptions: any = { createdAt: -1 };
    if (sort) {
        const [field, order] = sort.split(':');
        sortOptions = { [field]: order === 'desc' ? -1 : 1 };
    }

    const skip = (page - 1) * limit;

    const [data, totalItems] = await Promise.all([
        TravelRouteModel.find(query)
            .sort(sortOptions)
            .skip(skip)
            .limit(limit)
            .exec(),
        TravelRouteModel.countDocuments(query).exec()
    ]);

    const totalPages = Math.ceil(totalItems / limit);

    return {
        data,
        pagination: {
            page,
            limit,
            totalItems,
            totalPages
        }
    };
};

export const getWeekendRoutes = async () => {
    return TravelRouteModel.find({ durationDays: { $lte: 3 } }).exec();
};

export const getRouteById = async (id: string) => {
    return TravelRouteModel.findById(id).exec();
};

export const createRoute = async (data: CreateInput) => {
    return TravelRouteModel.create(data);
};

export const updateRoute = async (id: string, data: UpdateInput) => {
    return TravelRouteModel.findByIdAndUpdate(
        id,
        { $set: data },
        { returnDocument: 'after', runValidators: true }
    ).exec();
};

export const deleteRoute = async (id: string) => {
    const result = await TravelRouteModel.findByIdAndDelete(id).exec();
    return result !== null;
};