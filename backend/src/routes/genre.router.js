const express = require("express");
const genreController = require("../controllers/genre.controller");

const genreRoute = express.Router();


genreRoute.get("/all", genreController.getAll);

module.exports = genreRoute;
