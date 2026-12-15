const { body, param, query, validationResult } = require('express-validator');

function handleValidationErrors(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array({ onlyFirstError: true }).map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  return res.status(400).json({
    success: false,
    message: errors[0]?.message || 'Validation failed',
    errors,
  });
}

const validateIdParam = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Student record ID must be a positive integer'),
  handleValidationErrors,
];

const validateStudentQuery = [
  query('page')
    .optional({ values: 'falsy' })
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  handleValidationErrors,
];

const studentBodyRules = [
  body('student_id')
    .trim()
    .notEmpty()
    .withMessage('Student ID is required')
    .isLength({ min: 2, max: 30 })
    .withMessage('Student ID must be between 2 and 30 characters')
    .matches(/^[A-Za-z0-9_-]+$/)
    .withMessage('Student ID may only contain letters, numbers, hyphens, and underscores'),

  body('full_name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 120 })
    .withMessage('Full name must be between 2 and 120 characters'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .isLength({ max: 150 })
    .withMessage('Email address cannot exceed 150 characters')
    .normalizeEmail({ gmail_remove_dots: false }),

  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[+]?[\d\s()-]{7,20}$/)
    .withMessage('Phone number must be 7 to 20 characters and contain valid digits/symbols'),

  body('date_of_birth')
    .optional({ values: 'null' })
    .custom((value) => {
      if (value === undefined || value === null || String(value).trim() === '') {
        return true;
      }
      const str = String(value).trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) {
        throw new Error('Date of birth must be in YYYY-MM-DD format');
      }
      const parsed = new Date(`${str}T00:00:00Z`);
      if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== str) {
        throw new Error('Date of birth is not a valid calendar date');
      }
      if (parsed > new Date()) {
        throw new Error('Date of birth cannot be in the future');
      }
      return true;
    }),

  body('gender')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 20 })
    .withMessage('Gender cannot exceed 20 characters'),

  body('course')
    .trim()
    .notEmpty()
    .withMessage('Course is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Course must be between 2 and 100 characters'),

  body('academic_year')
    .trim()
    .notEmpty()
    .withMessage('Academic year is required')
    .isLength({ min: 2, max: 20 })
    .withMessage('Academic year must be between 2 and 20 characters'),

  body('semester')
    .trim()
    .notEmpty()
    .withMessage('Semester is required')
    .isLength({ min: 1, max: 20 })
    .withMessage('Semester must be between 1 and 20 characters'),

  body('enrollment_date')
    .trim()
    .notEmpty()
    .withMessage('Enrollment date is required')
    .custom((value) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        throw new Error('Enrollment date must be in YYYY-MM-DD format');
      }
      const parsed = new Date(`${value}T00:00:00Z`);
      if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
        throw new Error('Enrollment date is not a valid calendar date');
      }
      return true;
    }),

  body('address')
    .optional({ values: 'null' })
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Address cannot exceed 1000 characters'),

  handleValidationErrors,
];

module.exports = {
  validateIdParam,
  validateStudentQuery,
  studentBodyRules,
};
