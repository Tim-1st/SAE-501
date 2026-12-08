
const paginationSelect = document.querySelector("#select-page");

if (paginationSelect) {
    paginationSelect.addEventListener("change", (event) => {
        const url = new URL(window.location.href);

        url.searchParams.set("page", event.currentTarget.value);

        window.location.href = url.toString();
    });
}
