const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const { RESOURCE, FILTER_FIELD } = require('../config');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', `${RESOURCE}.json`);
const GROUPS = ['family', 'friends', 'work'];

const RULES = {
  name: {
    required: true,
    check: (value) =>
      typeof value === 'string' && value.trim() !== '' ? null : 'name must be a non-empty string',
  },
  email: {
    required: true,
    check: (value) =>
      typeof value === 'string' && value.includes('@') ? null : 'email must be a string containing "@"',
  },
  phone: {
    required: false,
    check: (value) => (typeof value === 'string' ? null : 'phone must be a string'),
  },
  group: {
    required: false,
    check: (value) => (GROUPS.includes(value) ? null : `group must be one of: ${GROUPS.join(', ')}`),
  },
};

// partial is for PATCH
function findErrors(data, { partial = false } = {}) {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    return ['request body must be a JSON object'];
  }

  const errors = [];
  for (const [field, rule] of Object.entries(RULES)) {
    const value = data[field];
    if (value === undefined) {
      if (rule.required && !partial) {
        errors.push(`${field} is required`);
      }
      continue;
    }
    const error = rule.check(value);
    if (error) {
      errors.push(error);
    }
  }
  return errors;
}

function pickFields(data) {
  const fields = {};
  for (const field of Object.keys(RULES)) {
    if (data[field] !== undefined) {
      fields[field] = data[field];
    }
  }
  return fields;
}

async function writeAll(contacts) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, `${JSON.stringify(contacts, null, 2)}\n`, 'utf8');
}

async function readAll() {
  try {
    return JSON.parse(await fs.readFile(DATA_FILE, 'utf8'));
  } catch (err) {
    if (err.code !== 'ENOENT') {
      throw err;
    }
    await writeAll([]);
    return [];
  }
}

async function findAll(filterValue) {
  const contacts = await readAll();
  if (filterValue === undefined) {
    return contacts;
  }
  const expected = String(filterValue).toLowerCase();
  return contacts.filter((contact) => contact[FILTER_FIELD]?.toLowerCase() === expected);
}

async function findById(id) {
  const contacts = await readAll();
  return contacts.find((contact) => contact.id === id);
}

async function create(data) {
  const contacts = await readAll();
  const now = new Date().toISOString();
  const contact = { id: crypto.randomUUID(), ...pickFields(data), createdAt: now, updatedAt: now };
  contacts.push(contact);
  await writeAll(contacts);
  return contact;
}

async function change(id, buildContact) {
  const contacts = await readAll();
  const index = contacts.findIndex((contact) => contact.id === id);
  if (index === -1) {
    return undefined;
  }
  contacts[index] = { ...buildContact(contacts[index]), updatedAt: new Date().toISOString() };
  await writeAll(contacts);
  return contacts[index];
}

async function replace(id, data) {
  return change(id, ({ createdAt }) => ({ id, ...pickFields(data), createdAt }));
}

async function update(id, data) {
  return change(id, (contact) => ({ ...contact, ...pickFields(data) }));
}

async function remove(id) {
  const contacts = await readAll();
  const remaining = contacts.filter((contact) => contact.id !== id);
  if (remaining.length === contacts.length) {
    return false;
  }
  await writeAll(remaining);
  return true;
}

module.exports = { findErrors, findAll, findById, create, replace, update, remove };
