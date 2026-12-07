import express from "express";
import mongoose from "mongoose";

import { extractYoutubeId } from "#server/extract-youtube-id.js";
import upload from "#server/utils/uploader.js";
import { buildPayload } from "#server/utils/build-payload.js";

import { ressourceNameInApi } from "./utils.js";

const base = "articles";
const router = express.Router();

// Une erreur dans une route async part vers la page d'erreur au lieu d'arrêter le serveur
const catchErrors = (handler) => (req, res, next) => handler(req, res, next).catch(next);

// Les auteurs pour le menu déroulant du formulaire
const getAuthors = async (res) => {
    try {
        const response = await fetch(`${res.locals.base_url}/api/${ressourceNameInApi.authors}?per_page=100`);
        const data = await response.json();
        return response.ok ? (data.data ?? []) : [];
    } catch (_error) {
        return [];
    }
};

// Affiche le formulaire, en ajout comme en édition
const renderForm = async (res, { article, listErrors, isEdit }) => {
    res.render("pages/back-end/articles/add-edit.njk", {
        article,
        list_errors: listErrors,
        is_edit: isEdit,
        list_authors: await getAuthors(res),
        author_id: article?.author?._id ?? article?.author ?? "",
        is_active: article?.is_active === undefined || String(article.is_active) === "true",
    });
};

// Get multiple articles
router.get(`/${base}`, catchErrors(async (req, res) => {
    let result = {};
    let listErrors = [];

    const queryParams = new URLSearchParams(req.query);
    const response = await fetch(`${res.locals.base_url}/api/${ressourceNameInApi.articles}?${queryParams.toString()}`);
    const data = await response.json();

    if (response.ok) {
        result = data;
    } else {
        listErrors = data.list_errors;
    }

    res.render("pages/back-end/articles/list.njk", {
        list_articles: result,
        list_errors: listErrors,
    });
}));

router
    .route([`/${base}/:id([a-f0-9]{24})`, `/${base}/add`])
    // Get or create article
    .get(catchErrors(async (req, res) => {
        const isEdit = mongoose.Types.ObjectId.isValid(req.params.id);

        let result = {};
        let listErrors = [];

        if (isEdit) {
            const response = await fetch(`${res.locals.base_url}/api/${ressourceNameInApi.articles}/${req.params.id}`);
            const data = await response.json();

            if (response.ok) {
                result = data;
            } else {
                listErrors = data.list_errors;
            }
        }

        await renderForm(res, { article: result, listErrors, isEdit });
    }))
    // Create or update article
    .post(upload.single("image"), catchErrors(async (req, res) => {
        const isEdit = mongoose.Types.ObjectId.isValid(req.params.id);
        let ressource = {};
        let listErrors = [];

        // Un texte vide est le seul moyen d'envoyer "inactif" à l'API.
        req.body.is_active = req.body.is_active === "true" ? "true" : "";

        // Vidéo YouTube : on vérifie le lien, puis on enregistre l'identifiant seul
        const videoValue = (req.body.yt_video_id ?? "").trim();
        const videoId = extractYoutubeId(videoValue);

        if (videoValue !== "" && !videoId) {
            listErrors.push("Le lien ou l'identifiant de la vidéo YouTube n'est pas valide.");
            ressource = { ...req.body, yt_video_id: videoValue };
        } else {
            req.body.yt_video_id = videoId ?? "";

            const url = isEdit
                ? `${res.locals.base_url}/api/${ressourceNameInApi.articles}/${req.params.id}`
                : `${res.locals.base_url}/api/${ressourceNameInApi.articles}`;

            const response = await fetch(url, {
                method: isEdit ? "PUT" : "POST",
                body: buildPayload(req.body, req.file),
            });
            const data = await response.json();

            if (response.ok) {
                ressource = data;
                req.flash("success", isEdit ? "Element mis à jour" : "Element crée");
            } else {
                listErrors = data.list_errors ?? ["Une erreur est survenue."];
                ressource = data.ressource;
            }
        }

        if (isEdit || listErrors.length) {
            await renderForm(res, { article: ressource, listErrors, isEdit });
        } else {
            res.redirect(`${res.locals.admin_url}/${base}`);
        }
    }));

// Activer ou désactiver un article depuis la liste
router.post(`/${base}/:id([a-f0-9]{24})/toggle-active`, catchErrors(async (req, res) => {
    const articleUrl = `${res.locals.base_url}/api/${ressourceNameInApi.articles}/${req.params.id}`;

    // On revient sur la liste telle qu'on l'a quittée (page, tri), à condition de rester dans l'admin
    const referer = req.get("referer");
    const backUrl = referer?.startsWith(res.locals.admin_url)
        ? referer
        : `${res.locals.admin_url}/${base}`;

    const response = await fetch(articleUrl);
    const article = await response.json();

    if (!response.ok) {
        req.flash("error", "Article introuvable.");
        return res.redirect(backUrl);
    }

    const willBeActive = !article.is_active;

    // On renvoie tous les champs de l'article : seul is_active change
    const updateResponse = await fetch(articleUrl, {
        method: "PUT",
        body: buildPayload({
            title: article.title,
            abstract: article.abstract,
            content: article.content,
            image: article.image,
            yt_video_id: article.yt_video_id ?? "",
            author: article.author?._id ?? article.author ?? "",
            is_active: willBeActive ? "true" : "",
        }),
    });

    if (!updateResponse.ok) {
        const data = await updateResponse.json().catch(() => ({}));
        req.flash("error", (data.list_errors ?? ["La modification a échoué."]).join(" "));
        return res.redirect(backUrl);
    }

    req.flash("success", willBeActive ? "Article activé" : "Article désactivé");
    res.redirect(backUrl);
}));

export default router;
