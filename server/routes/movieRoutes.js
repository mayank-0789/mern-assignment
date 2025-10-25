const router = require('express').Router();
const Movie = require('../models/movieModel');

// Create a new movie
router.post('/add-movie', async (req, res) => {
    try {
        const movieData = req.body;
        const newMovie = new Movie(movieData);
        await newMovie.save();
        
        res.status(201).json({
            success: true,
            message: 'Movie added successfully to the catalog!',
            data: newMovie
        });
    } catch (error) {
        console.error("Add movie error:", error);
        res.status(500).json({
            success: false,
            message: 'Failed to add movie. Please try again.'
        });
    }
});

// Retrieve all movies from database
router.get('/get-all-movies', async (req, res) => {
    try {
        const moviesList = await Movie.find().sort({ releaseDate: -1 });
        
        res.status(200).json({
            success: true,
            message: `Found ${moviesList.length} movies in the catalog.`,
            data: moviesList
        });
    } catch (error) {
        console.error("Fetch movies error:", error);
        res.status(500).json({
            success: false,
            message: 'Unable to retrieve movies at this time.'
        });
    }
});

// Update movie details
router.put('/update-movie', async (req, res) => {
    try {
        const { movieId, ...updateData } = req.body;
        
        const updatedMovie = await Movie.findByIdAndUpdate(
            movieId, 
            updateData, 
            { new: true }
        );

        if (!updatedMovie) {
            return res.status(404).json({
                success: false,
                message: 'Movie not found in the database.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Movie details updated successfully!',
            data: updatedMovie
        });
    } catch (err) {
        console.error("Update movie error:", err);
        res.status(500).json({
            success: false,
            message: 'Failed to update movie details.'
        });
    }
});

// Remove movie from catalog
router.put('/delete-movie', async (req, res) => {
    try {
        const { movieId } = req.body;
        
        const deletedMovie = await Movie.findByIdAndDelete(movieId);

        if (!deletedMovie) {
            return res.status(404).json({
                success: false,
                message: 'Movie not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Movie removed from catalog successfully!',
        });
    } catch (err) {
        console.error("Delete movie error:", err);
        res.status(500).json({
            success: false,
            message: 'Failed to delete movie.'
        });
    }
});

// Get single movie details by ID
router.get('/movie/:id', async (req, res) => {
    try {
        const movieId = req.params.id;
        const movie = await Movie.findById(movieId);

        if (!movie) {
            return res.status(404).json({
                success: false,
                message: 'Movie not found.'
            });
        }

        res.status(200).json({
            success: true,
            message: "Movie details retrieved successfully!",
            data: movie
        });
    } catch (err) {
        console.error("Fetch movie error:", err);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch movie details.'
        });
    }
});

module.exports = router;
