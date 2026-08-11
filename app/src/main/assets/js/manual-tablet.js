(function () {
    "use strict";

    const HOME_URL = "index.html?v=10001#/inicio";
    const SUPPORT_URL = "index.html?v=10001#/soporte";
    const backButtons = [
        document.getElementById("backButton"),
        document.getElementById("footerBackButton")
    ].filter(Boolean);
    const searchInput = document.getElementById("manualSearch");
    const searchStatus = document.getElementById("searchStatus");
    const sections = Array.from(document.querySelectorAll(".searchable-section"));
    const tabs = Array.from(document.querySelectorAll(".section-tabs a"));

    function normalize(value) {
        return String(value || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[̀-ͯ]/g, "")
            .replace(/\s+/g, " ")
            .trim();
    }

    function goHome() {
        window.location.href = HOME_URL;
    }

    backButtons.forEach(function (button) {
        button.addEventListener("click", function (event) {
            event.preventDefault();
            goHome();
        });
    });

    function sectionText(section) {
        return normalize(section.textContent + " " + (section.dataset.keywords || ""));
    }

    function applySearch() {
        const query = normalize(searchInput.value);
        let visible = 0;
        let firstVisible = null;

        sections.forEach(function (section) {
            section.classList.remove("search-highlight");

            if (!query) {
                section.classList.remove("search-hidden");
                visible += 1;
                return;
            }

            const haystack = sectionText(section);
            const matches = haystack.includes(query);
            section.classList.toggle("search-hidden", !matches);

            if (matches) {
                section.classList.add("search-highlight");
                visible += 1;
                if (!firstVisible) {
                    firstVisible = section;
                }
            }
        });

        if (!query) {
            searchStatus.textContent = "";
            return;
        }

        if (visible === 0) {
            searchStatus.textContent = "No se encontraron secciones relacionadas.";
            return;
        }

        searchStatus.textContent = visible === 1
            ? "Se encontró 1 sección relacionada."
            : "Se encontraron " + visible + " secciones relacionadas.";

        if (firstVisible) {
            firstVisible.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }

    searchInput.addEventListener("input", applySearch);
    searchInput.addEventListener("search", applySearch);

    const observer = new IntersectionObserver(function (entries) {
        const visible = entries
            .filter(function (entry) { return entry.isIntersecting; })
            .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; })[0];

        if (!visible) {
            return;
        }

        tabs.forEach(function (tab) {
            tab.classList.toggle("active", tab.getAttribute("href") === "#" + visible.target.id);
        });
    }, {
        rootMargin: "-18% 0px -66% 0px",
        threshold: [0.08, 0.25, 0.5]
    });

    sections.forEach(function (section) { observer.observe(section); });

    document.querySelectorAll('a[href="' + SUPPORT_URL + '"]').forEach(function (link) {
        link.addEventListener('click', function (event) {
            event.preventDefault();
            window.location.href = SUPPORT_URL;
        });
    });
})();

/* BY NICOLAS CORTEZ */
