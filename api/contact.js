module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed.",
    });
  }

  try {
    const { name, email, subject, message, website } = req.body || {};

    // Basic spam protection
    if (website) {
      return res.status(200).json({ success: true });
    }

    // Validate required fields
    if (
      !name ||
      !email ||
      !subject ||
      !message ||
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof subject !== "string" ||
      typeof message !== "string"
    ) {
      return res.status(400).json({
        error: "Please complete all fields.",
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();

    const allowedSubjects = [
      "General question",
      "Technical support",
      "Feedback or suggestion",
      "Account assistance",
      "Business inquiry",
      "Other",
    ];

    if (
      cleanName.length < 1 ||
      cleanName.length > 100 ||
      cleanEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
      !allowedSubjects.includes(subject) ||
      cleanMessage.length < 1 ||
      cleanMessage.length > 5000
    ) {
      return res.status(400).json({
        error: "Please check your information and try again.",
      });
    }

    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      throw new Error("Missing RESEND_API_KEY environment variable.");
    }

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Cenlume Support <contact@cenlume.app>",
        to: ["cenlume.support@gmail.com"],
        reply_to: cleanEmail,
        subject: `[Cenlume Contact] ${subject}`,
        text: [
          "New message from the Cenlume contact form",
          "",
          `Name: ${cleanName}`,
          `Email: ${cleanEmail}`,
          `Subject: ${subject}`,
          "",
          "Message:",
          cleanMessage,
        ].join("\n"),
      }),
    });

    const result = await emailResponse.json();

    if (!emailResponse.ok) {
      console.error("Resend API error:", result);

      return res.status(502).json({
        error: "We couldn't send your message. Please try again.",
      });
    }

    return res.status(200).json({
      success: true,
    });
  } catch (error) {
    console.error("Contact API error:", error);

    return res.status(500).json({
      error: "Something went wrong. Please try again later.",
    });
  }
};
