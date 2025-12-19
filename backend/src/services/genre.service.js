const prisma = require("../libs/prisma");

const genreService = {
  getAll: async () => {
    const genres = await prisma.genre.findMany({
      select: {
        genreId: true,
        name: true,
      },
      orderBy: {
        name: "asc",
      },
    });
    return genres;
  },
};

module.exports = genreService;
