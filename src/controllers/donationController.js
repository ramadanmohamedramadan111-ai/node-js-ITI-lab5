const ApiError = require("../errors/apiError");
const donationService = require("../services/donationService");
const emailService = require("../services/emailService");


async function createDonation(req, res, next) {
  try {
    const donation = await donationService.createDonation(req.body.amount, req.user.id);

   const payment =
await donationService
.createPaymentLink(
donation._id
);

const updatedDonation =
await donationService
.updateDonation(

donation._id,

{

providerSessionId:
payment._id,

link:
payment.sessionUrl

}

);

res.status(201).json({

status:"success",

data:updatedDonation

});

  } catch (err) {
    next(err);
  }
}


async function getDonationById(req, res, next) {
  try {
    const donation = await donationService.getDonationById(req.params.id);

    res.status(200).json({
      status: "success",
      data: donation
    });
    
  } catch (err) {
    next(err);
  }
}

async function listMyDonations(req, res, next) {
  try {
    const donations = await donationService.listMyDonations(req.user.id);

    res.status(200).json({
      status: "success",
      data: donations
    });
  } catch (err) {
    next(err);
  }
}

async function listAllDonations(req, res, next) {
  try {
    const donations = await donationService.listAllDonations();

    res.status(200).json({
      status: "success",
      data: donations
    });
  } catch (err) {
    next(err);
  }
}

async function handleWebhook(req, res, next) {
  try {

    const data = req.body.data;

    const donationId =
      data.merchantOrderId;

    const donationStatus =
      data.status === "SUCCESS"
      ? "completed"
      : "failed";

    const existingDonation = await donationService.getDonationById(donationId);

    await donationService
      .updateDonation(

        donationId,

        {
          status:
          donationStatus
        }

      );

    const donation = await donationService.getDonationByIdWithUser(donationId);

    if (
      donationStatus === "completed" &&
      existingDonation.status === "pending" &&
      donation.user &&
      donation.user.email
    ) {
      await emailService.sendEmail(
        "donationSuccess",
        {
          name: donation.user.name,
          amount: donation.amount,
          donationId: donation._id.toString()
        },
        donation.user.email,
        "Thank you for your donation!"
      );
    }

    res.status(200).json({

      status:"success",

      message:
      "Webhook received"

    });

  } catch (err) {

    next(err);

  }
}
module.exports = {
  createDonation,
  getDonationById,
  listMyDonations,
  listAllDonations,
  handleWebhook
};
