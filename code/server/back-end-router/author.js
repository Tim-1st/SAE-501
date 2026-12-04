import express from "express";
import mongoose from "mongoose";

import { ressourceNameInApi } from "./utils.js";

import upload from "#server/utils/uploader.js";
import { buildPayload } from "#server/utils/build-payload.js";

const base = "auteurs";
const router = express.Router();

// Une erreur dans une route async part vers la page d'erreur au lieu d'arrêter le serveur
const catchErrors = (handler) => (req, res, next) => handler(req, res, next).catch(next);

// Get multiple authors
router.get(`/${base}`, catchErrors(async (req, res) => {
    const queryParams = new URLSearchParams({ per_page: 7, ...req.query });

    let result = {};
    let listErrors = [];

    const response = await fetch(`${res.locals.base_url}/api/${ressourceNameInApi.authors}?${queryParams.toString()}`);
    const data = await response.json();

    if (response.ok) {
        result = data;
    } else {
        listErrors = data.list_errors;
    }

    res.render("pages/back-end/authors/list.njk", {
        list_authors: result,
        list_errors: listErrors,
    });
}));

router
    .route([`/${base}/:id([a-f0-9]{24})`, `/${base}/add`])
    // Get or create author
    .get(catchErrors(async (req, res) => {
        const isEdit = mongoose.Types.ObjectId.isValid(req.params.id);

        let result = {};
        let listErrors = [];

        if (isEdit) {
            const response = await fetch(`${res.locals.base_url}/api/${ressourceNameInApi.authors}/${req.params.id}`);
            const data = await response.json();

            if (response.ok) {
                result = data;
            } else {
                listErrors = data.list_errors;
            }
        }

        res.render("pages/back-end/authors/add-edit.njk", {
            author: result,
            list_errors: listErrors,
            is_edit: isEdit,
        });
    }))
    // Create or update author
    .post(upload.single("image"), catchErrors(async (req, res) => {
        let ressource = {};
        let listErrors = [];
        const isEdit = mongoose.Types.ObjectId.isValid(req.params.id);

        const url = isEdit
            ? `${res.locals.base_url}/api/${ressourceNameInApi.authors}/${req.params.id}`
            : `${res.locals.base_url}/api/${ressourceNameInApi.authors}`;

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

        if (isEdit || listErrors.length) {
            res.render("pages/back-end/authors/add-edit.njk", {
                author: ressource,
                list_errors: listErrors,
                is_edit: isEdit,
            });
        } else {
            res.redirect(`${res.locals.admin_url}/${base}`);
        }
    }));

export default router;
