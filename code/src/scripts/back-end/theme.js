
const themeSelector = document.querySelector("[data-theme-selector]");
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

const themes = {
    blue: { primary: "#2563eb", light: "#dbeafe", dark: "#1e40af" },
    red: { primary: "#dc2626", light: "#fee2e2", dark: "#991b1b" },
    orange: { primary: "#ea580c", light: "#ffedd5", dark: "#9a3412" },
    amber: { primary: "#d97706", light: "#fef3c7", dark: "#92400e" },
    yellow: { primary: "#ca8a04", light: "#fef9c3", dark: "#854d0e" },
    lime: { primary: "#65a30d", light: "#ecfccb", dark: "#3f6212" },
    green: { primary: "#16a34a", light: "#dcfce7", dark: "#166534" },
    emerald: { primary: "#059669", light: "#d1fae5", dark: "#065f46" },
    teal: { primary: "#0d9488", light: "#ccfbf1", dark: "#115e59" },
    cyan: { primary: "#0891b2", light: "#cffafe", dark: "#155e75" },
    sky: { primary: "#0284c7", light: "#e0f2fe", dark: "#075985" },
    indigo: { primary: "#4f46e5", light: "#e0e7ff", dark: "#3730a3" },
    violet: { primary: "#7c3aed", light: "#ede9fe", dark: "#5b21b6" },
    purple: { primary: "#9333ea", light: "#f3e8ff", dark: "#6b21a8" },
    fuchsia: { primary: "#c026d3", light: "#fae8ff", dark: "#86198f" },
    pink: { primary: "#db2777", light: "#fce7f3", dark: "#9d174d" },
    rose: { primary: "#e11d48", light: "#ffe4e6", dark: "#9f1239" },
    slate: { primary: "#475569", light: "#f1f5f9", dark: "#1e293b" },
    gray: { primary: "#4b5563", light: "#f3f4f6", dark: "#1f2937" },
    zinc: { primary: "#52525b", light: "#f4f4f5", dark: "#27272a" },
    neutral: { primary: "#525252", light: "#f5f5f5", dark: "#262626" },
    stone: { primary: "#57534e", light: "#f5f5f4", dark: "#292524" },
};

function applyTheme(themeName) {
    const theme = themes[themeName] ?? themes.blue;

    document.documentElement.style.setProperty("--theme-primary", theme.primary);
    document.documentElement.style.setProperty("--theme-light", theme.light);
    document.documentElement.style.setProperty("--theme-dark", theme.dark);

    if (themeColorMeta) {
        themeColorMeta.setAttribute("content", theme.light);
    }
}

if (themeSelector) {
    const savedTheme = localStorage.getItem("admin-theme") || "blue";

    themeSelector.value = themes[savedTheme] ? savedTheme : "blue";
    applyTheme(themeSelector.value);

    themeSelector.addEventListener("change", () => {
        const selectedTheme = themeSelector.value;

        localStorage.setItem("admin-theme", selectedTheme);
        applyTheme(selectedTheme);
    });
}
