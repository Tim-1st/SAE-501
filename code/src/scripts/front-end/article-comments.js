
const section = document.querySelector("#commentaires");

if (section) {
    const articleId = section.dataset.articleId;
    const form = section.querySelector("#comment-form");
    const textarea = section.querySelector("#comment-content");
    const errorBox = section.querySelector("#comment-error");
    const successBox = section.querySelector("#comment-success");
    const commentList = section.querySelector("#comment-list");
    const template = section.querySelector("#comment-template");

    // Affiche un commentaire à partir du template
    const displayComment = (comment) => {
        const commentElement = template.content.cloneNode(true);

        commentElement.querySelector(".comment-content").textContent
            = comment.content;

        const dateElement = commentElement.querySelector(".comment-date");

        if (comment.created_at) {
            const date = new Date(comment.created_at);

            dateElement.dateTime = date.toISOString();
            dateElement.textContent = date.toLocaleString("fr-FR");
        }

        commentList.appendChild(commentElement);
    };

    // Récupère les commentaires existants
    const loadComments = async () => {
        try {
            const response = await fetch(
                `/api/articles/${articleId}/comments`
            );

            if (!response.ok) {
                throw new Error("Impossible de récupérer les commentaires.");
            }

            const data = await response.json();

            commentList.replaceChildren();
            data.list_comments.forEach(displayComment);
        } catch {
            errorBox.textContent
                = "Impossible de charger les commentaires.";
            errorBox.hidden = false;
        }
    };

    // Envoie un nouveau commentaire
    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        errorBox.hidden = true;
        successBox.hidden = true;

        const content = textarea.value.trim();

        if (!content) {
            errorBox.textContent = "Veuillez écrire un commentaire.";
            errorBox.hidden = false;
            return;
        }

        try {
            const response = await fetch(
                `/api/articles/${articleId}/comments`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ content }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                errorBox.textContent = (
                    data.list_errors || ["Impossible d'ajouter le commentaire."]
                ).join("\n");
                errorBox.hidden = false;
                return;
            }

            // Ajoute le commentaire à l'affichage
            displayComment(data);

            form.reset();
            successBox.hidden = false;
        } catch {
            errorBox.textContent
                = "Une erreur est survenue. Veuillez réessayer.";
            errorBox.hidden = false;
        }
    });

    // Chargement initial
    loadComments();
}
