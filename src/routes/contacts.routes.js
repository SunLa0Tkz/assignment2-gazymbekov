const express = require('express');
const contactsController = require('../controllers/contacts.controller');
const { findErrors } = require('../models/contacts.model');
const validate = require('../middleware/validate');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router();

router
  .route('/')
  .get(contactsController.listContacts)
  .post(validate(findErrors), contactsController.createContact)
  .all(methodNotAllowed('GET', 'POST'));

router
  .route('/:id')
  .get(contactsController.getContact)
  .put(validate(findErrors), contactsController.replaceContact)
  .patch(validate(findErrors, { partial: true }), contactsController.updateContact)
  .delete(contactsController.deleteContact)
  .all(methodNotAllowed('GET', 'PUT', 'PATCH', 'DELETE'));

module.exports = router;
