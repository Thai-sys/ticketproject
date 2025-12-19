const { z } = require("zod");

const reviewSchema = {
  addReviewSchema: z.object({
    movieId: z.number(),
    rating: z.number().min(1).max(5),
    comment: z.string().optional(),
  }),

  editReviewSchema: z.object({
    rating: z.preprocess(
      (val) => (val === "" || val === undefined ? undefined : Number(val)),
      z.number().min(1).max(5).optional()
    ),
    comment: z.string().optional(),
  }),
};

module.exports = reviewSchema;
