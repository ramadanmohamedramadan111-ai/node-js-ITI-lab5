const Joi = require("joi");

const createDonationSchema = Joi.object({
    amount: Joi.number().required()
});

module.exports = createDonationSchema;  