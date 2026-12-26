const contactsModel = require('../models/contacts.model');
const HttpError = require('../utils/httpError');
const { FILTER_FIELD } = require('../config');

function assertFound(result, id) {
  if (!result) {
    throw new HttpError(404, `Contact with id "${id}" not found`);
  }
}

async function listContacts(req, res) {
  const contacts = await contactsModel.findAll(req.query[FILTER_FIELD]);
  res.json({ count: contacts.length, data: contacts });
}

async function getContact(req, res) {
  const contact = await contactsModel.findById(req.params.id);
  assertFound(contact, req.params.id);
  res.json({ data: contact });
}

async function createContact(req, res) {
  const contact = await contactsModel.create(req.body);
  res.status(201).set('Location', `${req.baseUrl}/${contact.id}`).json({ data: contact });
}

async function replaceContact(req, res) {
  const contact = await contactsModel.replace(req.params.id, req.body);
  assertFound(contact, req.params.id);
  res.json({ data: contact });
}

async function updateContact(req, res) {
  const contact = await contactsModel.update(req.params.id, req.body);
  assertFound(contact, req.params.id);
  res.json({ data: contact });
}

async function deleteContact(req, res) {
  const deleted = await contactsModel.remove(req.params.id);
  assertFound(deleted, req.params.id);
  res.status(204).end();
}

module.exports = {
  listContacts,
  getContact,
  createContact,
  replaceContact,
  updateContact,
  deleteContact,
};
