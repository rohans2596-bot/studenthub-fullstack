const express = require('express');
const studentController = require('../controllers/studentController');
const {
  validateIdParam,
  validateStudentQuery,
  studentBodyRules,
} = require('../validators/studentValidator');

const router = express.Router();

router.get('/', validateStudentQuery, studentController.getStudents);
router.get('/:id', validateIdParam, studentController.getStudentById);
router.post('/', studentBodyRules, studentController.createStudent);
router.put('/:id', validateIdParam, studentBodyRules, studentController.updateStudent);
router.delete('/:id', validateIdParam, studentController.deleteStudent);

module.exports = router;
