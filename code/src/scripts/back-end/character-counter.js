const textarea = document.querySelector('textarea[name="content"]');
const counter = document.querySelector("#counter_description");

if (textarea && counter) {
    const maxLength = textarea.maxLength;

    const updateCounter = () => {
        const remaining = maxLength - textarea.value.length;
        counter.textContent = `${remaining} caractères restants`;
    };

    textarea.addEventListener("input", updateCounter);

    updateCounter();
}
