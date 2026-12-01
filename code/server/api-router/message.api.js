
import express from "express";

import Message, { MessageZodSchema } from "../../database/models/message.js";

const router = express.Router();

const base = "messages";

// Récupérer les 5 derniers messages
router.get(`/${base}`, async (req, res) => {
    try {
        const listMessages = await Message.find()
            .sort({ created_at: -1 })
            .limit(5);

        return res.status(200).json(listMessages);
    } catch (error) {
        console.error("Erreur récupération messages :", error);

        return res.status(400).json({
            list_errors: ["Impossible de récupérer les messages"],
        });
    }
});

// Récupérer un message par son identifiant
router.get(`/${base}/:id`, async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^[a-f0-9]{24}$/i.test(id)) {
            return res.status(400).json({
                list_errors: ["Identifiant de message invalide"],
            });
        }

        const message = await Message.findById(id);

        if (!message) {
            return res.status(404).json({
                list_errors: ["Ce message n'existe pas"],
            });
        }

        return res.status(200).json(message);
    } catch (error) {
        console.error("Erreur récupération message :", error);

        return res.status(400).json({
            list_errors: ["Impossible de récupérer ce message"],
        });
    }
});

// Créer un nouveau message
router.post(`/${base}`, async (req, res) => {
    try {
        const data = MessageZodSchema.parse(req.body);

        const newMessage = new Message(data);
        await newMessage.save();

        return res.status(201).json(newMessage);
    } catch (error) {
        console.error("Erreur création message :", error);

        if (error.name === "ZodError") {
            return res.status(400).json({
                list_errors: error.issues.map((issue) => issue.message),
            });
        }

        return res.status(400).json({
            list_errors: ["Impossible de créer le message"],
        });
    }
});

export default router;
