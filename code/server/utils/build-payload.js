import fs from "node:fs";

export const buildPayload = (body = {}, file = null) => {
    if (!file) {
        // Un Blob JSON fait envoyer à fetch l'en-tête Content-Type: application/json
        return new Blob([JSON.stringify(body)], { type: "application/json" });
    }

    const form = new FormData();

    Object.entries(body).forEach(([key, value]) => {
        form.append(key, value);
    });

    const content = new Blob([fs.readFileSync(file.path)], { type: file.mimetype });
    form.append(file.fieldname, content, file.originalname);

    return form;
};
