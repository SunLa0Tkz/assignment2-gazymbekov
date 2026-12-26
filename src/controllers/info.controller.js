const { RESOURCE, FILTER_FIELD, STUDENT } = require('../config');

const RESOURCE_PATH = `/api/${RESOURCE}`;

function getInfo(req, res) {
  res.json({
    data: {
      ...STUDENT,
      resource: RESOURCE,
      endpoints: [
        'GET /',
        `GET ${RESOURCE_PATH}`,
        `GET ${RESOURCE_PATH}?${FILTER_FIELD}=<value>`,
        `GET ${RESOURCE_PATH}/:id`,
        `POST ${RESOURCE_PATH}`,
        `PUT ${RESOURCE_PATH}/:id`,
        `PATCH ${RESOURCE_PATH}/:id`,
        `DELETE ${RESOURCE_PATH}/:id`,
      ],
    },
  });
}

module.exports = { getInfo };
