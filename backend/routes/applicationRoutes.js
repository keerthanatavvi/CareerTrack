const express = require("express");
const Application = require("../models/Application");

const router = express.Router();

// Handle errors
function handleError(res, error) {
  if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    return res.status(400).json({
      message: error.message
    });
  }

  console.error(error.message);
  res.status(500).json({
    message: "Internal server error"
  });
}

// CREATE - Add application
router.post("/", async (req, res) => {
  try {
    const { company, role, status, appliedDate, notes } = req.body;

    const application = await Application.create({
      company, role, status, appliedDate, notes
    });

    res.status(201).json(application);
  } catch (error) {
    handleError(res, error);
  }
});

// READ - Get all applications
router.get("/", async (req, res) => {
  try {
    const applications = await Application.find()
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    handleError(res, error);
  }
});

// READ - Get single application
router.get("/:id", async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        message: "Application not found"
      });
    }

    res.json(application);
  } catch (error) {
    handleError(res, error);
  }
});

// UPDATE - Edit application
router.put("/:id", async (req, res) => {
  try {
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      {
        company: req.body.company,
        role: req.body.role,
        status: req.body.status,
        appliedDate: req.body.appliedDate,
        notes: req.body.notes
      },
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({
        message: "Application not found"
      });
    }

    res.json(application);
  } catch (error) {
    handleError(res, error);
  }
});

// DELETE - Remove application
router.delete("/:id", async (req, res) => {
  try {
    const application = await Application.findByIdAndDelete(
      req.params.id
    );

    if (!application) {
      return res.status(404).json({
        message: "Application not found"
      });
    }

    res.json({
      message: "Application deleted successfully"
    });
  } catch (error) {
    handleError(res, error);
  }
});

module.exports = router;