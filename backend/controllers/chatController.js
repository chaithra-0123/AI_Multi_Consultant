
const { generateConsultantResponse } = require("../services/consultantService");

exports.chat = async (req, res) => {
    try {
        const {
            consultantId,
            message,
            history = [],
            language = "en-IN",
            image = null
        } = req.body;

        if (!consultantId || (typeof message !== "string") || (!message.trim() && !image)) {
            return res.status(400).json({
                success: false,
                message: "Consultant and message are required",
            });
        }

        if (message.length > 4000) {
            return res.status(400).json({
                success: false,
                message: "Message is too long (maximum 4000 characters)",
            });
        }

        const safeHistory = Array.isArray(history)
            ? history
                .filter(
                    item =>
                        ["user", "assistant"].includes(item.role) &&
                        typeof item.content === "string"
                )
                .slice(-10)
            : [];

        const response = await generateConsultantResponse(
            consultantId,
            message.trim(),
            safeHistory,
            language,
            image
        );

        return res.json({
            success: true,
            response,
        });

    } catch (error) {
        console.error("AI chat error details:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Unable to get AI response.",
        });
    }
};
