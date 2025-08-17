const Contact = require("../models/Contact");
const sanitizeHtml = require("sanitize-html");

exports.createContact = async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const contact = new Contact({
      name: sanitizeHtml(name),
      email: sanitizeHtml(email),
      message: sanitizeHtml(message),
    });
    await contact.save();
    res.status(201).json({ message: "Contact message saved" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to save contact message", error: err.message });
  }
};

exports.getContacts = async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ createdAt: -1 });
    res.json(contacts);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
