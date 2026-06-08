
const ApiError = require("../errors/apiError");
const Donation = require("../models/Donation");
const axios=require("axios");
async function createDonation(amount, userId) {
  if (!amount) {
    throw ApiError.BadRequest("Donation amount is required.");
  }

  const donation = await Donation.create({
    amount,
    user: userId,
  });

  return donation.toObject ? donation.toObject() : donation;
}

async function getDonationById(id) {
  const donation = await Donation.findById(id);
  if (!donation) {
    throw ApiError.NotFound("Donation not found.");
  }

  return donation.toObject ? donation.toObject() : donation;
}

async function getDonationByIdWithUser(id) {
  const donation = await Donation.findById(id).populate("user", "name email");
  if (!donation) {
    throw ApiError.NotFound("Donation not found.");
  }

  return donation;
}

async function listMyDonations(userId) {
  return await Donation.find({ user: userId }).sort({ createdAt: -1 });
}

async function listAllDonations() {
  return await Donation.find()
    .populate("user", "name email")
    .sort({ createdAt: -1 });
}

async function updateDonation(id, changes) {
  const donation = await Donation.findById(id);

  if (!donation) {
    throw ApiError.NotFound("Donation not found.");
  }

  Object.assign(donation, changes);

  await donation.save();

  return donation.toObject
    ? donation.toObject()
    : donation;
}

async function createPaymentLink(donationId) {
  const donation = await Donation.findById(donationId);

  if (!donation) {
    throw ApiError.NotFound("Donation not found.");
  }

  const response = await axios.post(

    "https://test-api.kashier.io/v3/payment/sessions",

    {

      maxFailureAttempts: 3,

      paymentType: "credit",

      amount: donation.amount.toFixed(2),

      currency: "EGP",

      order: donation._id.toString(),

      merchantRedirect:
        "https://example.com/redirect",

      display: "en",

      type: "one-time",

      allowedMethods: "card,wallet",

      redirectMethod: null,

      iframeBackgroundColor: "#FFFFFF",

      metaData: {

        donationId:
          donation._id.toString(),

      },

      merchantId:
        process.env.KASHIER_MERCHANT_ID,

      failureRedirect: false,

      brandColor: "#FF5733",

      defaultMethod: "card",

      description:
        `Donation ${donation._id}`,

      manualCapture: false,

      customer: {

        email: "john@gmail.com",

        reference:
          donation.user.toString()

      },

      saveCard: "optional",

      retrieveSavedCard: true,

      interactionSource:
        "ECOMMERCE",

      enable3DS: true,

      serverWebhook:
        process.env.KASHIER_WEBHOOK_URL,

      notes:
        "Donation Payment"

    },

    {

      headers: {

        Authorization:
          process.env.KASHIER_SECRET_KEY,

        "api-key":
          process.env.KASHIER_API_KEY

      }

    }

  );

  return response.data;
}



module.exports = {
  createDonation,
  getDonationById,
  getDonationByIdWithUser,
  listMyDonations,
  listAllDonations,
  updateDonation,
  createPaymentLink
};

