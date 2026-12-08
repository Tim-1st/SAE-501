import * as z from "zod";

// Schéma de validation du formulaire Auteur
const authorSchema = z.object({
    firstname: z.string().trim().min(1, "Veuillez saisir un prénom"),
    lastname: z.string().trim().min(1, "Veuillez saisir un nom de famille"),
    email: z.email({ error: "Veuillez saisir une adresse e-mail valide" }).trim(),
    bio: z.string().max(300, 'La biographie ne peut pas dépasser 300 caractères'),
    color: z.string(),
});

// Schéma de validation du formulaire Article
const articleSchema = z.object({
    title: z.string().trim().min(1, "Veuillez saisir un titre"),
    abstract: z.string(),
    content: z.string()
        .trim()
        .min(1, "Veuillez saisir le contenu de l'article")
        .max(2000, "Le contenu ne peut pas dépasser 2000 caractères"),
    author: z.string(),
    yt_video_id: z.string(),
});

// Schéma de validation du formulaire SAE
const saeSchema = z.object({
    title: z.string().trim().min(1, "Veuillez saisir un titre"),
    content: z.string().max(200, "Le contenu ne peut pas dépasser 200 caractères"),
});

const schemas = {
    author: authorSchema,
    article: articleSchema,
    sae: saeSchema,
};

// Récupère la valeur d'un champ du formulaire
const getFieldValue = (formData, name) => String(formData.get(name) ?? "");

// Vérifie si une image est présente ou si une nouvelle image a été sélectionnée
const hasRequiredImage = (form) => {
    const fileInput = form.querySelector('[data-upload-file="image"]');
    const currentImage = form.querySelector('[data-current-image="image"]');
    const deleteCheckbox = form.querySelector('[data-current-image-checkbox="image"]');

    const hasCurrentImage = Boolean(currentImage?.dataset.imagePath)
        && !deleteCheckbox?.checked;
    const hasNewImage = Boolean(fileInput?.files?.length);

    return hasCurrentImage || hasNewImage;
};

// Affiche les erreurs au-dessus du formulaire
const showErrors = (form, errors) => {
    let errorBox = form.querySelector("[data-validation-errors]");

    if (!errorBox) {
        errorBox = document.createElement("div");
        errorBox.dataset.validationErrors = "";
        errorBox.setAttribute("role", "alert");
        errorBox.className = "mb-4 rounded-lg border border-red-700 bg-red-100 p-3 text-red-800";
        form.prepend(errorBox);
    }

    errorBox.replaceChildren();

    const list = document.createElement("ul");
    list.className = "list-disc pl-5";

    errors.forEach((message) => {
        const item = document.createElement("li");
        item.textContent = message;
        list.append(item);
    });

    errorBox.append(list);
};

// Active la validation sur les formulaires concernés
document.querySelectorAll("[data-validation-form]").forEach((form) => {
    const formType = form.dataset.validationForm;
    const schema = schemas[formType];

    if (!schema) return;

    form.addEventListener("submit", (event) => {
        const formData = new FormData(form);

        const fields = {
            author: ["firstname", "lastname", "email", "bio", "color"],
            article: ["title", "abstract", "content", "author", "yt_video_id"],
            sae: ["title", "content"],
        }[formType];

        const data = Object.fromEntries(
            fields.map((field) => [field, getFieldValue(formData, field)]),
        );
        const result = schema.safeParse(data);
        const errors = result.success
            ? []
            : result.error.issues.map((issue) => issue.message);


        // L'image est obligatoire pour les articles et les auteurs
        if (
            ["article", "author"].includes(formType)
            && !hasRequiredImage(form)
        ) {
            errors.push("Veuillez sélectionner une image");
        }

        if (errors.length > 0) {
            event.preventDefault();
            showErrors(form, errors);
        }
    });
});
