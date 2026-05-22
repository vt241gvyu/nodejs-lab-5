import { Schema, model, Document } from "mongoose";

export interface ITravelRoute {
  routeName: string;
  description?: string;
  price: number;
  durationDays: number;
}

export interface ITravelRouteDocument extends ITravelRoute, Document {
  createdAt: Date;
  updatedAt: Date;
  pricePerDay: string;
}
const travelRouteSchema = new Schema<ITravelRouteDocument>(
  {
    routeName: {
      type: String,
      required: [true, "Назва маршруту обов'язкова"],
      trim: true,
      maxlength: [100, "Назва не може перевищувати 100 символів"],
    },
    description: {
      type: String,
      default: "Опис відсутній",
      maxlength: [500, "Опис занадто довгий"],
    },
    price: {
      type: Number,
      required: [true, "Ціна обов'язкова"],
      validate: {
        validator: (v: number) => v > 0,
        message: "Ціна має бути більшою за нуль",
      },
    },
    durationDays: {
      type: Number,
      required: [true, "Тривалість обов'язкова"],
      min: [1, "Тривалість має бути хоча б 1 день"],
      validate: {
        validator: Number.isInteger,
        message: "Тривалість має бути цілим числом",
      },
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

travelRouteSchema.virtual("pricePerDay").get(function () {
  return (this.price / this.durationDays).toFixed(2);
});

const TravelRouteModel = model<ITravelRouteDocument>(
  "TravelRoute",
  travelRouteSchema,
);

export default TravelRouteModel;
