const express = require("express");
const donationController = require("../controllers/donationController");
const { validate } = require("../middleware/validationMiddleware");
const createDonationSchema = require("../validation/createDonationSchema");

const authMiddleware = require("../middleware/auth");
const restrictTo = require("../middleware/restrictTo");
const validateKashierHash = require("../middleware/validateKashierHash");

const router = express.Router();

router.get("/all", authMiddleware, restrictTo("admin"), donationController.listAllDonations);
router.get("/", authMiddleware, donationController.listMyDonations);
router.post("/", authMiddleware, validate({ body: createDonationSchema }), donationController.createDonation);
router.post("/webhook", validateKashierHash, donationController.handleWebhook);


module.exports = router;
