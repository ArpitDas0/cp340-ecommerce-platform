export const reviewLimits = { name: 40, body: 700, list: 50 };

export type Review = {
  id: string;
  name: string;
  rating: number;
  body: string;
};
