"use strict";

const app = document.getElementById("app");

const state = {
    content: null,
    categories: [],
    guides: [],
    diagnostic: {
        step: "start",
        answers: {}
    }
};

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function normalize(value) {
    return String(value ?? "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}

function guide(id) {
    return state.guides.find(item => item.id === id);
}

function category(id) {
    return state.categories.find(item => item.id === id);
}

function categoryForGuide(guideId) {
    return state.categories.find(cat =>
        (cat.guides || []).some(item => item.id === guideId)
    );
}

function themeClass(categoryId) {
    return `theme-${categoryId}`;
}

function symbolFor(categoryId) {
    const values = {
        conectividad: "Wi",
        "portales-empresa": "PI",
        "manual-tablet": "DOC"
    };

    return values[categoryId] || "→";
}

function wifiIconSvg() {
    return `
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M3.5 9.5a13 13 0 0 1 17 0"></path>
            <path d="M6.8 13a8.1 8.1 0 0 1 10.4 0"></path>
            <path d="M10 16.5a3.2 3.2 0 0 1 4 0"></path>
            <circle cx="12" cy="20" r="1"></circle>
        </svg>
    `;
}

function iconMarkup(item, fallback = "→") {
    if (item?.icon) {
        return `<img class="card-icon-img" src="${escapeHtml(item.icon)}" alt="">`;
    }

    if (item?.id === "conectar-wifi-afp-habitat") {
        return `<span class="card-icon card-icon-line">${wifiIconSvg()}</span>`;
    }

    if (item?.id === "conectar-vpn") {
        return '<span class="card-icon card-icon-text">VPN</span>';
    }

    return `<span class="card-icon">${escapeHtml(fallback)}</span>`;
}

function backButton(href) {
    return `<a class="back-button" href="${escapeHtml(href)}">← Volver</a>`;
}

function credentialIcon(kind) {
    if (kind === "unlock") {
        return `
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <rect x="5" y="10" width="14" height="10" rx="2"></rect>
                <path d="M9 10V7a4 4 0 0 1 7.2-2.4"></path>
            </svg>
        `;
    }

    return `
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="8" cy="15" r="4"></circle>
            <path d="m11 12 8-8"></path>
            <path d="m17 6 2 2"></path>
            <path d="m15 8 2 2"></path>
        </svg>
    `;
}

function diagnosticChoiceIcon(title) {
    const value = normalize(title).trim();

    if (value.startsWith("si")) {
        return `
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="m5 12 4 4 10-10"></path>
            </svg>
        `;
    }

    if (value.startsWith("no")) {
        return `
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="m7 7 10 10"></path>
                <path d="m17 7-10 10"></path>
            </svg>
        `;
    }

    return `
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="12" cy="12" r="8"></circle>
            <path d="M9.8 9a2.5 2.5 0 1 1 3.7 2.2c-.9.5-1.5 1-1.5 2"></path>
            <path d="M12 17h.01"></path>
        </svg>
    `;
}


const companyPortals = [
    {
        id: "traspaso-asistido",
        short: "TA",
        name: "Traspaso Asistido",
        description: "Acceso al portal de Traspaso Asistido.",
        url: "https://front.prod.afphabitat.cl/solicitudTraspasoWeb/traspaso/asistido/movil/index.htm"
    },
    {
        id: "traspaso-remoto",
        short: "TR",
        name: "Traspaso Remoto",
        description: "Acceso al portal de Traspaso Remoto.",
        url: "https://front.prod.afphabitat.cl/solicitudTraspasoWeb/traspaso/remoto/movil/index.htm"
    },
    {
        id: "sgc",
        short: "SGC",
        name: "SGC",
        description: "Acceso al portal SGC. Este portal no corresponde a El Pulso.",
        url: "https://sgc.afphabitat.cl/admin/authentication/"
    },
    {
        id: "vista-360",
        short: "360",
        name: "Vista 360",
        description: "Acceso al portal Vista 360.",
        url: "http://webportal.afphabitat.cl/portal/server.pt"
    },
    {
        id: "pac",
        short: "PAC",
        name: "PAC",
        description: "Acceso al portal PAC.",
        url: "http://certfront.afphabitat.cl/portalAtencionClienteWeb/public/login.htm"
    },
    {
        id: "portal-global-soluciones",
        short: "PGS",
        name: "Portal Global de Soluciones",
        description: "Acceso al Portal Global de Soluciones.",
        url: "https://portalglobaldesoluciones.prod.afphabitat.cl/portal-base-front/"
    },
    {
        id: "portal-autoatencion",
        short: "PA",
        name: "Portal de Autoatención",
        description: "Acceso al Portal de Autoatención.",
        url: "https://autoatencion.afphabitat.cl/irj/portal"
    },    {
        id: "el-pulso",
        short: "EP",
        name: "El Pulso",
        description: "Acceso al sitio de SharePoint corporativo El Pulso.",
        url: "https://afphabitat.sharepoint.com/sites/elpulso/Paginas/default.aspx"
    }
];
function topbar(action = "", actionFirst = false) {
    return `
        <header class="topbar">
            ${actionFirst ? action : ""}
            <a class="brand" href="#/inicio">
                <span class="brand-logo">
                    <img src="images/brand/logo-habitat-oficial.png" alt="">
                </span>
                <span>
                    <span class="brand-eyebrow">AFP Habitat</span>
                    <span class="brand-name">Ayuda Habitat</span>
                </span>
            </a>
            ${actionFirst ? "" : action}
        </header>
    `;
}

function nav(current) {
    return `
        <nav class="bottom-nav">
            <a href="#/inicio" ${current === "inicio" ? 'aria-current="page"' : ""}>Inicio</a>
            <a href="#/categorias" ${current === "categorias" ? 'aria-current="page"' : ""}>Categorías</a>
            <a href="#/soporte" ${current === "soporte" ? 'aria-current="page"' : ""}>Soporte</a>
        </nav>
    `;
}

function paint(markup, afterRender) {
    const currentShell = app.querySelector("#routeShell");

    const placeMarkup = () => {
        app.innerHTML = markup;

        if (typeof afterRender === "function") {
            afterRender();
        }

        requestAnimationFrame(() => {
            app.querySelector("#routeShell")?.classList.add("is-visible");
        });
    };

    if (!currentShell) {
        placeMarkup();
        return;
    }

    currentShell.classList.remove("is-visible");
    currentShell.classList.add("is-leaving");
    window.setTimeout(placeMarkup, 170);
}

function homeGuideCard(item) {
    const pending = item.status === "content-pending";
    const parent = categoryForGuide(item.id);
    const href = item.localUrl
        ? item.localUrl
        : pending
            ? `#/categoria/${encodeURIComponent(parent?.id || "categorias")}`
            : `#/guia/${encodeURIComponent(item.id)}`;

    return `
        <a class="card" href="${escapeHtml(href)}">
            ${iconMarkup(item)}
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.subtitle || item.description || "Contenido en preparación.")}</p>
            <div class="card-spacer"></div>
            <div class="card-meta">
                ${item.estimatedMinutes ? `<span class="pill">${item.estimatedMinutes} min</span>` : ""}
                ${item.offline ? '<span class="pill">Sin conexión</span>' : ""}
                ${pending ? '<span class="pill">Próximamente</span>' : ""}
            </div>
        </a>
    `;
}

function categoryCard(item) {
    const href = item.directUrl
        ? item.directUrl
        : `#/categoria/${encodeURIComponent(item.id)}`;

    return `
        <a class="category-card" href="${escapeHtml(href)}">
            ${item.icon
                ? `<img class="card-icon-img" src="${escapeHtml(item.icon)}" alt="">`
                : `<span class="card-icon">${escapeHtml(symbolFor(item.id))}</span>`}
            <div class="category-top">
                <h3>${escapeHtml(item.title)}</h3>
                <p>${escapeHtml(item.description)}</p>
            </div>
            <div class="card-spacer"></div>
            <div class="category-meta">
                <span class="pill">${item.guides.length} guías</span>
            </div>
            <div class="category-cta">Explorar categoría →</div>
        </a>
    `;
}

function frequentProblems() {
    const problems = [
        {
            title: "No puedo conectarme al Wi-Fi",
            description: "Ayuda paso a paso basado en incidencias reales de autenticación y conectividad.",
            icon: "Wi",
            active: true,
            href: "#/diagnostico/wifi"
        },
        {
            title: "La VPN conecta, pero no puedo navegar por Internet",
            description: "GlobalProtect aparece conectado, pero la navegación puede quedar restringida por una política aplicada al dispositivo móvil.",
            icon: "VPN",
            active: true,
            href: "#/diagnostico/vpn"
        },
        {
            title: "No abre un portal interno",
            description: "Revisa la VPN, la red AFP HABITAT y los permisos de tu cuenta.",
            icon: "PI",
            active: true,
            href: "#/diagnostico/portal"
        },
        {
            title: "El huellero no me identifica",
            description: "El huellero está conectado, pero Autentia no reconoce al usuario.",
            icon: "H",
            active: true,
            href: "#/diagnostico/autentia"
        },
        {
            title: "No puedo imprimir",
            description: "Configura el servicio de impresión Kyocera, agrega la impresora con su número IP y selecciónala al imprimir.",
            icon: "P",
            active: true,
            href: "#/diagnostico/impresion"
        },
        {
            title: "Mi clave o credencial no funciona",
            description: "Diferencia entre clave corporativa, acceso a red y bloqueo de cuenta.",
            icon: "K",
            active: true,
            href: "#/diagnostico/credenciales"
        }
    ];

    return `
        <section class="section">
            <div class="section-heading">
                <div>
                    <small></small>
                    <h2>Problemas frecuentes</h2>
                </div>
                <p></p>
            </div>

            <div class="frequent-grid">
                ${problems.map(problem => {
                    const element = problem.active ? "a" : "article";
                    const href = problem.active ? ` href="${problem.href}"` : "";

                    return `
                        <${element} class="problem-card ${problem.active ? "active" : "pending"}"${href}>
                            <span class="problem-icon ${problem.icon === "Wi" ? "problem-icon-line" : ""}">
                                ${problem.icon === "Wi" ? wifiIconSvg() : escapeHtml(problem.icon)}
                            </span>
                            <h3>${escapeHtml(problem.title)}</h3>
                            <p>${escapeHtml(problem.description)}</p>
                            <div class="problem-card-footer">
                                <span>${problem.active ? "Iniciar diagnóstico" : "Próximamente"}</span>
                                <span>${problem.active ? "→" : "…"}</span>
                            </div>
                        </${element}>
                    `;
                }).join("")}
            </div>
        </section>
    `;
}

function supportBanner() {
    return `
        <section class="section support-banner">
            <div>
                <small>Mesa de Servicios</small>
                <h2>¿Necesitas ayuda de una persona?</h2>
                <p></p>
            </div>
            <a class="primary-button" href="#/soporte">Abrir Mesa de Servicios</a>
        </section>
    `;
}

function renderHome() {
    const quickIds = [
        "conectar-wifi-afp-habitat",
        "conectar-vpn",
        "traspaso-asistido",
        "manual-tecnico-tablet"
    ];

    const quick = quickIds.map(guide).filter(Boolean);

    const markup = `
        ${topbar('<span class="topbar-action">Versión 1.0.1</span>')}
        <div id="routeShell" class="route-shell">
            <main>
                <section class="hero hero-with-device-status">
                    <div class="hero-copy">
                        <span class="hero-kicker">Tablet corporativa · Contenido offline</span>
                        <h1>¿Qué necesitas resolver?</h1>
                        <p>Guías visuales y diagnósticos breves para resolver problemas habituales.</p>
                    </div>

                    <aside id="deviceStatusPanel" class="device-status-panel" aria-label="Estado del dispositivo">
                        <div class="device-status-heading">
                            <small>Estado del dispositivo</small>
                            <span id="deviceStatusSource">Revisando estado...</span>
                        </div>

                        <div class="device-status-list">
                            <button
                                id="deviceWifiStatus"
                                class="device-status-item device-status-action status-unknown"
                                type="button"
                                aria-label="Abrir configuración Wi-Fi">
                                <span class="device-status-symbol device-status-symbol-line">${wifiIconSvg()}</span>
                                <span class="device-status-copy">
                                    <strong>Wi-Fi</strong>
                                    <small id="deviceWifiValue">Consultando...</small>
                                </span>
                                <span class="device-status-open" aria-hidden="true">›</span>
                            </button>

                            <button
                                id="deviceVpnStatus"
                                class="device-status-item device-status-action status-unknown"
                                type="button"
                                aria-label="Abrir GlobalProtect">
                                <span class="device-status-symbol">VPN</span>
                                <span class="device-status-copy">
                                    <strong>VPN</strong>
                                    <small id="deviceVpnValue">Consultando...</small>
                                </span>
                                <span class="device-status-open" aria-hidden="true">›</span>
                            </button>

                            <div id="deviceFingerprintStatus" class="device-status-item status-unknown" role="status">
                                <span class="device-status-symbol">H</span>
                                <span class="device-status-copy">
                                    <strong>Huellero</strong>
                                    <small id="deviceFingerprintValue">Revisando...</small>
                                </span>
                            </div>
                        </div>
                    </aside>
                </section>

                <section class="section">
                    <div class="section-heading">
                        <div>
                            <small>Accesos directos</small>
                            <h2>Acciones rápidas</h2>
                        </div>
                        <p></p>
                    </div>
                    <div class="card-grid">
                        ${quick.map(homeGuideCard).join("")}
                    </div>
                </section>

                ${frequentProblems()}

                ${supportBanner()}

                <section class="section">
                    <div class="section-heading">
                        <div>
                            <small></small>
                            <h2>Categorías</h2>
                        </div>
                        <p></p>
                    </div>
                    <div class="category-grid">
                        ${state.categories.map(categoryCard).join("")}
                    </div>
                </section>

                <section class="section">
                    <div class="section-heading">
                        <div>
                            <small>Al final de la página</small>
                            <h2>Buscar una guía</h2>
                        </div>
                        <p>Busca dentro del contenido disponible en la tablet.</p>
                    </div>
                    <div class="search-box">
                        <input id="searchInput" type="search" placeholder="Ej.: Wi-Fi, VPN, huellero, Vista 360...">
                        <button id="searchButton" class="primary-button" type="button">Buscar</button>
                    </div>
                    <div id="searchResults" class="search-results"></div>
                </section>
            </main>
        </div>
        ${nav("inicio")}
    `;

    paint(markup, () => {
        const input = document.getElementById("searchInput");
        const execute = () => renderSearch(input.value);

        input.addEventListener("input", execute);
        document.getElementById("searchButton").addEventListener("click", execute);
        bindDeviceStatusActions();
        refreshNativeDeviceStatus();
    });
}

function renderSearch(query) {
    const target = document.getElementById("searchResults");
    const value = normalize(query.trim());

    if (!value) {
        target.innerHTML = "";
        return;
    }

    const matches = state.guides.filter(item =>
        normalize([
            item.title,
            item.subtitle,
            item.description,
            ...(item.keywords || [])
        ].join(" ")).includes(value)
    );

    target.innerHTML = matches.length
        ? matches.map(homeGuideCard).join("")
        : '<div class="empty-state">No encontramos una guía para esa búsqueda.</div>';
}

function renderCategories() {
    const markup = `
        ${topbar(backButton("#/inicio"), true)}
        <div id="routeShell" class="route-shell">
            <main>
                <header class="page-header">
                    <span class="hero-kicker">Directorio principal</span>
                    <h1>Categorías</h1>
                    <p>Selecciona una rama para entrar a un espacio visual propio.</p>
                </header>

                <section class="section">
                    <div class="category-grid">
                        ${state.categories.map(categoryCard).join("")}
                    </div>
                </section>
            </main>
        </div>
        ${nav("categorias")}
    `;

    paint(markup);
}

function directoryItem(item, index) {
    const pending = item.status === "content-pending";

    return `
        <a
            class="directory-item ${pending ? "pending" : ""}"
            href="${pending ? "#" : `#/guia/${encodeURIComponent(item.id)}`}">
            <span class="directory-index">${String(index + 1).padStart(2, "0")}</span>
            <span class="directory-copy">
                <h3>${escapeHtml(item.title)}</h3>
                <p>${escapeHtml(item.subtitle || item.description || "Contenido en preparación.")}</p>
            </span>
            <span class="directory-meta">
                <span class="pill">${pending ? "Próximamente" : "Abrir guía"}</span>
                <span class="directory-arrow">${pending ? "…" : "→"}</span>
            </span>
        </a>
    `;
}


function portalCard(item) {
    const accessButton = item.url
        ? `<a class="primary-button portal-action" href="${escapeHtml(item.url)}">Abrir portal</a>`
        : `<span class="portal-action portal-action-disabled">Acceso directo pendiente</span>`;

    return `
        <article class="company-portal-card">
            <div class="company-portal-top">
                <span class="company-portal-symbol">${escapeHtml(item.short)}</span>
                <div>
                    <h2>${escapeHtml(item.name)}</h2>
                    <p>${escapeHtml(item.description)}</p>
                </div>
            </div>
<div class="company-portal-actions">
                ${accessButton}
                <a
                    class="secondary-button portal-action"
                    href="#/diagnostico/portal/${encodeURIComponent(item.id)}">
                    Problema de acceso
                </a>
            </div>
        </article>
    `;
}

function renderCompanyPortals(categoryItem) {
    const markup = `
        ${topbar(backButton("#/categorias"), true)}
        <div id="routeShell" class="route-shell theme-portales-empresa">
            <main class="company-portals-stage">
                <header class="company-portals-header">
                    <div class="company-portals-brand" aria-label="AFP Habitat">
                        <img src="images/brand/logo-habitat-oficial.png" alt="">
                        <span>
                            <small>AFP</small>
                            <strong>HABITAT</strong>
                        </span>
                    </div>

                    <div class="category-crumbs">
                        <a href="#/inicio">Inicio</a>
                        <span>•</span>
                        <a href="#/categorias">Categorías</a>
                        <span>•</span>
                        <strong>Portales de empresa</strong>
                    </div>

                    <small>Accesos corporativos</small>
                    <h1>Portales de empresa</h1>
                    <p>
                        Abre el portal que necesitas o inicia la ayuda de acceso
                        correspondiente.
                    </p>
                </header>


                <section class="company-portals-grid">
                    ${companyPortals.map(portalCard).join("")}
                </section>


            </main>
        </div>
        ${nav("categorias")}
    `;

    paint(markup);
}

function renderPortalProblem(portalId) {
    const portal = companyPortals.find(item => item.id === portalId);

    if (!portal || typeof portalDiagnosticState === "undefined") {
        renderDiagnosticPortal();
        return;
    }

    portalDiagnosticState.answers = {
        portalName: portal.name
    };
    portalDiagnosticState.step = "connectionContext";
    renderDiagnosticPortal();
}
function renderCategory(id) {
    const item = category(id);

    if (!item) {
        renderNotFound();
        return;
    }

    if (item.directUrl) {
        window.location.href = item.directUrl;
        return;
    }

    if (id === "portales-empresa") {
        renderCompanyPortals(item);
        return;
    }

    const theme = themeClass(item.id);

    const markup = `
        ${topbar(backButton("#/categorias"), true)}
        <div id="routeShell" class="route-shell ${theme}">
            <main class="category-stage ${theme}">
                <section class="category-identity">
                    <div>
                        <div class="category-crumbs">
                            <a href="#/inicio">Inicio</a>
                            <span>•</span>
                            <a href="#/categorias">Categorías</a>
                            <span>•</span>
                            <strong>${escapeHtml(item.title)}</strong>
                        </div>

                        <div class="category-symbol">${escapeHtml(symbolFor(item.id))}</div>
                        <small>Espacio temático</small>
                        <h1>${escapeHtml(item.title)}</h1>
                        <p>${escapeHtml(item.description)}</p>
                    </div>

                    <div class="category-foot">
                        <strong>${item.guides.length}</strong>
                        <span>guías disponibles o en preparación</span>
                    </div>
                </section>

                <section class="category-directory">
                    <header class="directory-head">
                        <div>
                            <small>Directorio</small>
                            <h2>¿Qué necesitas abrir?</h2>
                        </div>
                        <p>Cada opción conduce a una guía o procedimiento específico.</p>
                    </header>

                    <div class="directory-list">
                        ${(item.guides || []).map(directoryItem).join("")}
                    </div>
                </section>
            </main>
        </div>
        ${nav("categorias")}
    `;

    paint(markup, () => {
        document.querySelectorAll(".directory-item.pending").forEach(link => {
            link.addEventListener("click", event => event.preventDefault());
        });
    });
}

function classifyField(field) {
    const label = normalize(field.label);

    const important =
        label.includes("identidad") ||
        label.includes("contrasena") ||
        label.includes("cuenta") ||
        label.includes("usuario");

    return important ? "" : "secondary";
}

function renderGuide(id) {
    const item = guide(id);
    const parent = categoryForGuide(id);

    if (item?.localUrl) {
        window.location.href = item.localUrl;
        return;
    }

    if (!item || !Array.isArray(item.steps) || !parent) {
        renderNotFound();
        return;
    }

    const theme = themeClass(parent.id);

    const stepLinks = item.steps.map(step => `
        <a href="#step-${escapeHtml(step.number)}">
            <b>${escapeHtml(step.number)}</b>
            <span>${escapeHtml(step.title)}</span>
        </a>
    `).join("");

    const steps = item.steps.map(step => {
        const dataBlock = Array.isArray(step.fields) && step.fields.length
            ? `
                <section class="document-data">
                    <div class="document-data-title">Datos de configuración</div>
                    <div class="document-data-grid">
                        ${step.fields.map(field => `
                            <article class="document-data-item ${classifyField(field)}">
                                <strong>${escapeHtml(field.label)}</strong>
                                <span>${escapeHtml(field.value)}</span>
                            </article>
                        `).join("")}
                    </div>
                </section>
            `
            : "";

        return `
            <article class="document-step" id="step-${escapeHtml(step.number)}">
                <div class="document-step-copy">
                    <div class="step-label">
                        <b>${escapeHtml(step.number)}</b>
                        Paso ${escapeHtml(step.number)}
                    </div>
                    <h3>${escapeHtml(step.title)}</h3>
                    <p>${escapeHtml(step.description)}</p>
                </div>

                <figure class="document-media">
                    <img src="${escapeHtml(step.image)}" alt="${escapeHtml(step.imageAlt || step.title)}">
                    <figcaption>${escapeHtml(step.imageAlt || step.title)}</figcaption>
                </figure>

                ${dataBlock}
            </article>
        `;
    }).join("");

    const markup = `
        ${topbar(backButton(`#/categoria/${encodeURIComponent(parent.id)}`), true)}
        <div id="routeShell" class="route-shell">
            <main class="guide-stage ${theme}">
                <aside class="guide-side">
                    <div class="category-crumbs">
                        <a href="#/inicio">Inicio</a>
                        <span>•</span>
                        <a href="#/categoria/${encodeURIComponent(parent.id)}">${escapeHtml(parent.title)}</a>
                    </div>

                    <div class="category-symbol">${escapeHtml(symbolFor(parent.id))}</div>
                    <small>Procedimiento guiado</small>
                    <h1>${escapeHtml(item.title)}</h1>
                    <p>${escapeHtml(item.subtitle || item.description)}</p>

                    <div class="guide-tags">
                        <span>${escapeHtml(item.estimatedMinutes || 3)} minutos</span>
                        ${item.offline ? "<span>Sin conexión</span>" : ""}
                    </div>

                    <nav class="step-nav" aria-label="Pasos de la guía">
                        ${stepLinks}
                    </nav>
                </aside>

                <section class="guide-document">
                    <header class="document-head">
                        <small>Guía visual</small>
                        <h2>Sigue estos pasos</h2>
                        <p>Las capturas sirven como referencia y los datos aparecen debajo del paso correspondiente.</p>
                    </header>

                    <div class="document-steps">
                        ${steps}
                    </div>
                </section>
            </main>
        </div>
        ${nav("categorias")}
    `;

    paint(markup);
}

function setDiagnosticStep(step, answerKey, answerValue) {
    if (answerKey) {
        state.diagnostic.answers[answerKey] = answerValue;
    }

    state.diagnostic.step = step;
    renderDiagnosticWifi();
}

function diagnosticProgress(step) {
    const levels = {
        start: 1,
        networks: 1,
        habitat: 2,
        auth: 3,
        reconnect: 4,
        password: 4,
        vpn: 4,
        resultResolved: 5,
        resultNoNetworks: 5,
        resultNoHabitat: 5,
        resultAccess: 5,
        resultPassword: 5,
        resultVpn: 5,
        resultNetwork: 5
    };

    const current = levels[step] || 1;

    return `
        <div class="diagnostic-progress" aria-label="Progreso del diagnóstico">
            ${[1,2,3,4,5].map(level =>
                `<span class="progress-segment ${level <= current ? "done" : ""}"></span>`
            ).join("")}
        </div>
    `;
}

function diagnosticOption(index, title, description, nextStep, answerKey, answerValue) {
    return `
        <button
            class="diagnostic-option"
            type="button"
            data-next="${escapeHtml(nextStep)}"
            data-key="${escapeHtml(answerKey || "")}"
            data-value="${escapeHtml(answerValue || "")}">
            <span class="diagnostic-option-index" aria-label="Opción ${escapeHtml(index)}">
                ${diagnosticChoiceIcon(title)}
            </span>
            <span>
                <strong>${escapeHtml(title)}</strong>
                <span>${escapeHtml(description)}</span>
            </span>
            <span class="diagnostic-option-arrow">→</span>
        </button>
    `;
}

function diagnosticQuestion(step) {
    if (step === "start" || step === "networks") {
        return {
            title: "¿La tablet muestra otras redes Wi-Fi?",
            explanation: "Esto permite distinguir un problema general del dispositivo de una falla específica con AFP HABITAT.",
            options: [
                diagnosticOption("A", "Sí, veo otras redes", "La tarjeta Wi-Fi está detectando redes cercanas.", "habitat", "otherNetworks", "Sí"),
                diagnosticOption("B", "No aparece ninguna red", "No veo AFP HABITAT ni redes particulares.", "resultNoNetworks", "otherNetworks", "No")
            ]
        };
    }

    if (step === "habitat") {
        return {
            title: "¿Aparece la red AFP HABITAT?",
            explanation: "Revisa la lista completa de redes disponibles antes de continuar.",
            options: [
                diagnosticOption("A", "Sí, aparece AFP HABITAT", "Puedo seleccionarla, pero tengo problemas para entrar o navegar.", "auth", "habitatVisible", "Sí"),
                diagnosticOption("B", "No aparece AFP HABITAT", "Otras redes sí aparecen, pero la red corporativa no.", "resultNoHabitat", "habitatVisible", "No")
            ]
        };
    }

    if (step === "auth") {
        return {
            title: "¿Qué ocurre al intentar conectarte?",
            explanation: "Selecciona el síntoma más parecido al que muestra la tablet.",
            options: [
                diagnosticOption("A", "Rechaza la credencial o muestra error de autenticación", "El problema aparece después de ingresar identidad o contraseña.", "reconnect", "symptom", "Error de autenticación"),
                diagnosticOption("B", "Se conecta, pero no puedo navegar", "AFP HABITAT aparece conectada, pero los sitios no cargan.", "vpn", "symptom", "Conecta sin Internet"),
                diagnosticOption("C", "El comportamiento es distinto", "La red aparece, pero el problema no coincide con los anteriores.", "resultNetwork", "symptom", "Otro")
            ]
        };
    }

    if (step === "reconnect") {
        return {
            title: "Olvida la red y vuelve a ingresar los datos",
            explanation: "Esta acción resolvió varios tickets donde la tablet conservaba una credencial anterior o una configuración incompleta.",
            options: [
                diagnosticOption("A", "Ya conectó correctamente", "AFP HABITAT aparece conectada y puedo navegar.", "resultResolved", "reconnectResult", "Resuelto"),
                diagnosticOption("B", "Sigue rechazando la conexión", "Olvidé la red, repetí los campos y el error continúa.", "password", "reconnectResult", "Rechaza"),
                diagnosticOption("C", "Conecta, pero sigo sin Internet", "La autenticación funciona, pero no cargan los sitios.", "vpn", "reconnectResult", "Sin Internet")
            ]
        };
    }

    if (step === "password") {
        return {
            title: "¿Cambiaste tu contraseña recientemente?",
            explanation: "En los tickets revisados, algunos errores aparecieron después de un cambio de clave o por usar una clave diferente a la corporativa.",
            options: [
                diagnosticOption("A", "Sí, cambié la clave recientemente", "El problema comenzó después del cambio.", "resultPassword", "passwordChanged", "Sí"),
                diagnosticOption("B", "No, mi clave no ha cambiado", "La misma clave funciona en otros servicios corporativos.", "resultAccess", "passwordChanged", "No"),
                diagnosticOption("C", "No estoy seguro de cuál clave corresponde", "Podría estar usando la clave de desbloqueo u otra contraseña.", "resultPassword", "passwordChanged", "No sabe")
            ]
        };
    }

    if (step === "vpn") {
        return {
            title: "¿Internet falla solo al activar GlobalProtect?",
            explanation: "Un ticket mostró conectividad normal en varias redes, pero pérdida de Internet cuando la VPN quedaba activa.",
            options: [
                diagnosticOption("A", "Sí, falla al activar GlobalProtect", "Sin VPN navego; con VPN dejan de cargar los sitios.", "resultVpn", "vpnImpact", "Sí"),
                diagnosticOption("B", "No, tampoco navega sin VPN", "El problema de Internet ocurre incluso con GlobalProtect desconectado.", "resultNetwork", "vpnImpact", "No"),
                diagnosticOption("C", "No pude comprobarlo", "Necesito ayuda para distinguir red y VPN.", "resultNetwork", "vpnImpact", "No comprobado")
            ]
        };
    }

    return null;
}

function supportSummary(resultTitle) {
    const answers = state.diagnostic.answers;

    const lines = [
        "Diagnóstico Ayuda Habitat",
        `Resultado: ${resultTitle}`,
        `Otras redes visibles: ${answers.otherNetworks || "No informado"}`,
        `AFP HABITAT visible: ${answers.habitatVisible || "No informado"}`,
        `Síntoma: ${answers.symptom || "No informado"}`,
        `Resultado al olvidar/reconectar: ${answers.reconnectResult || "No informado"}`,
        `Cambio reciente de contraseña: ${answers.passwordChanged || "No informado"}`,
        `Impacto de GlobalProtect: ${answers.vpnImpact || "No informado"}`
    ];

    return lines.join("\n");
}

function diagnosticResult(step) {
    const results = {
        resultResolved: {
            title: "Conexión restablecida",
            type: "success",
            text: "La red quedó funcionando después de olvidar AFP HABITAT y volver a ingresar la configuración.",
            steps: [
                "Comprueba que AFP HABITAT indique Conectada.",
                "Abre un sitio permitido para confirmar navegación.",
                "Luego activa GlobalProtect cuando necesites portales corporativos."
            ]
        },
        resultNoNetworks: {
            title: "La tablet no está detectando redes",
            type: "warning",
            text: "Como no aparece ninguna red Wi-Fi, el problema no parece limitarse a las credenciales de AFP HABITAT.",
            steps: [
                "Desactiva y vuelve a activar Wi-Fi desde el panel rápido.",
                "Reinicia la tablet y revisa nuevamente la lista de redes.",
                "Si no aparece ninguna red, solicita revisión técnica del dispositivo."
            ]
        },
        resultNoHabitat: {
            title: "AFP HABITAT no aparece",
            type: "warning",
            text: "La tablet detecta otras redes, pero no muestra la red corporativa. Esto puede depender de cobertura o disponibilidad local.",
            steps: [
                "Acércate a un punto con cobertura de la red corporativa.",
                "Desactiva y activa Wi-Fi para refrescar la búsqueda.",
                "Si otras personas tampoco ven AFP HABITAT, reporta posible incidencia de la sucursal."
            ]
        },
        resultAccess: {
            title: "Posible problema de acceso o autorización",
            type: "warning",
            text: "Si otras redes funcionan y la credencial corporativa sigue siendo rechazada, la configuración local puede estar correcta y requerir validación de permisos.",
            steps: [
                "Confirma que Identidad use tu correo corporativo corto.",
                "Deja Identidad anónima completamente vacía.",
                "Solicita a Mesa de Servicios validar grupo de Wi-Fi, NAC o autorización de la cuenta."
            ]
        },
        resultPassword: {
            title: "Revisar contraseña corporativa",
            type: "warning",
            text: "El error puede estar relacionado con un cambio reciente de clave o con el uso de una contraseña que no corresponde a la cuenta corporativa.",
            steps: [
                "Utiliza la contraseña corporativa actual, no la clave de desbloqueo de la tablet.",
                "Olvida AFP HABITAT antes de volver a probar.",
                "Si la clave no funciona en otros servicios, solicita revisión o restablecimiento de acceso."
            ]
        },
        resultVpn: {
            title: "La red funciona; revisar GlobalProtect",
            type: "warning",
            text: "La conectividad parece funcionar sin VPN, pero falla al activar GlobalProtect. Esto debe tratarse como un problema de VPN y no de Wi-Fi.",
            steps: [
                "Desconecta GlobalProtect y confirma que Internet vuelva a funcionar.",
                "Reinicia GlobalProtect y valida nuevamente.",
                "Si la caída se repite, registra el caso indicando que la navegación falla solo con VPN activa."
            ]
        },
        resultNetwork: {
            title: "El caso requiere una revisión adicional",
            type: "warning",
            text: "El síntoma no permite confirmar si la causa es Wi-Fi, VPN, configuración o acceso.",
            steps: [
                "Comprueba si puedes navegar conectado a una red particular.",
                "Prueba con GlobalProtect desconectado y luego conectado.",
                "Entrega a Mesa de Servicios el resultado de ambas pruebas."
            ]
        }
    };

    const result = results[step];

    if (!result) {
        return "";
    }

    const summary = supportSummary(result.title);

    return `
        <section class="diagnostic-result ${result.type === "warning" ? "warning" : ""}">
            <small>Resultado del diagnóstico</small>
            <h2>${escapeHtml(result.title)}</h2>
            <p>${escapeHtml(result.text)}</p>

            <div class="result-steps">
                ${result.steps.map((item, index) => `
                    <div class="result-step">
                        <b>${index + 1}</b>
                        <span>${escapeHtml(item)}</span>
                    </div>
                `).join("")}
            </div>

            ${result.type === "warning" ? `
                <div class="support-summary">
                    <small>Resumen para soporte</small>
                    <pre id="diagnosticSummary">${escapeHtml(summary)}</pre>
                </div>
            ` : ""}

            <div class="diagnostic-actions">
                ${result.type === "warning"
                    ? '<button id="copyDiagnostic" class="secondary-button" type="button">Copiar resumen</button>'
                    : ""}
                <a class="primary-button" href="#/soporte">
                    ${result.type === "warning" ? "Abrir Mesa de Servicios" : "Finalizar"}
                </a>
                <button id="restartDiagnostic" class="secondary-button" type="button">Volver a empezar</button>
            </div>
        </section>
    `;
}

function renderDiagnosticWifi() {
    const step = state.diagnostic.step;
    const question = diagnosticQuestion(step);
    const result = diagnosticResult(step);

    const content = question
        ? `
            ${diagnosticProgress(step)}
            <h2 class="diagnostic-question">${escapeHtml(question.title)}</h2>
            <p class="diagnostic-explanation">${escapeHtml(question.explanation)}</p>
            <div class="diagnostic-options">${question.options.join("")}</div>

            ${step === "reconnect" ? `
                <div class="diagnostic-result" style="margin-top:22px">
                    <small>Configuración que debes comprobar</small>
                    <h2 style="font-size:27px">Antes de responder</h2>
                    <div class="result-steps">
                        <div class="result-step"><b>1</b><span>Olvida la red AFP HABITAT.</span></div>
                        <div class="result-step"><b>2</b><span>Identidad: tu correo corporativo corto.</span></div>
                        <div class="result-step"><b>3</b><span>Identidad anónima: dejar completamente vacía.</span></div>
                        <div class="result-step"><b>4</b><span>Contraseña: tu clave corporativa actual.</span></div>
                    </div>
                    <div class="diagnostic-actions">
                        <a class="secondary-button" href="#/guia/conectar-wifi-afp-habitat">Abrir guía visual Wi-Fi</a>
                    </div>
                </div>
            ` : ""}
        `
        : result;

    const markup = `
        ${topbar(backButton("#/inicio"), true)}
        <div id="routeShell" class="route-shell">
            <main class="diagnostic-stage">
                <header class="diagnostic-header">
                    <div class="diagnostic-breadcrumbs">
                        <a href="#/inicio">Inicio</a>
                        <span>•</span>
                        <strong>Problemas frecuentes</strong>
                    </div>
                    <small>Ayuda paso a paso</small>
                    <h1>No puedo conectarme al Wi-Fi</h1>
                    <p>Responde según lo que ves en la tablet. La aplicación no detecta ni inventa estados automáticamente.</p>
                </header>

                <div class="diagnostic-body">
                    <section class="diagnostic-main">
                        ${content}
                    </section>

                    <aside class="diagnostic-sidebar">
                        <small>Revisaremos</small>
                        <h2>Wi-Fi, credenciales y VPN</h2>
                        <p>El flujo separa problemas del dispositivo, autenticación, permisos y GlobalProtect.</p>

                        <div class="diagnostic-sidebar-list">
                            <div class="diagnostic-sidebar-item"><b>1</b><span>¿La tablet detecta redes?</span></div>
                            <div class="diagnostic-sidebar-item"><b>2</b><span>¿AFP HABITAT está visible?</span></div>
                            <div class="diagnostic-sidebar-item"><b>3</b><span>¿Falla la autenticación?</span></div>
                            <div class="diagnostic-sidebar-item"><b>4</b><span>¿La VPN afecta Internet?</span></div>
                        </div>
                    </aside>
                </div>
            </main>
        </div>
        ${nav("inicio")}
    `;

    paint(markup, () => {
        document.querySelectorAll(".diagnostic-option").forEach(button => {
            button.addEventListener("click", () => {
                setDiagnosticStep(
                    button.dataset.next,
                    button.dataset.key,
                    button.dataset.value
                );
            });
        });

        document.getElementById("restartDiagnostic")?.addEventListener("click", () => {
            state.diagnostic = { step: "start", answers: {} };
            renderDiagnosticWifi();
        });

        document.getElementById("copyDiagnostic")?.addEventListener("click", async () => {
            const summary = document.getElementById("diagnosticSummary")?.textContent || "";

            try {
                await navigator.clipboard.writeText(summary);
                document.getElementById("copyDiagnostic").textContent = "Diagnóstico copiado";
            } catch {
                const textArea = document.createElement("textarea");
                textArea.value = summary;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand("copy");
                textArea.remove();
                document.getElementById("copyDiagnostic").textContent = "Diagnóstico copiado";
            }
        });
    });
}




const vpnDiagnosticState = {
    step: "start",
    answers: {}
};

function setVpnDiagnosticStep(step, answerKey, answerValue) {
    if (answerKey) {
        vpnDiagnosticState.answers[answerKey] = answerValue;
    }

    vpnDiagnosticState.step = step;
    renderDiagnosticVpn();
}

function vpnDiagnosticProgress(step) {
    const levels = {
        start: 1,
        connected: 1,
        withoutVpn: 2,
        withVpn: 3,
        resultNotConnected: 4,
        resultBaseNetwork: 4,
        resultRestriction: 4,
        resultNavigationWorks: 4,
        resultAdditionalReview: 4
    };

    const current = levels[step] || 1;

    return `
        <div class="diagnostic-progress" aria-label="Progreso del diagnóstico VPN">
            ${[1, 2, 3, 4].map(level =>
                `<span class="progress-segment ${level <= current ? "done" : ""}"></span>`
            ).join("")}
        </div>
    `;
}

function vpnDiagnosticQuestion(step) {
    if (step === "start" || step === "connected") {
        return {
            title: "¿GlobalProtect muestra el estado Conectado?",
            explanation: "Primero confirmaremos que la sesión VPN realmente quedó establecida.",
            options: [
                diagnosticOption(
                    "A",
                    "Sí, GlobalProtect muestra Conectado",
                    "La VPN está activa, pero necesito revisar la navegación.",
                    "withoutVpn",
                    "vpnConnected",
                    "Sí"
                ),
                diagnosticOption(
                    "B",
                    "No, la VPN no está conectada",
                    "GlobalProtect muestra desconectado, un error o solicita autenticación.",
                    "resultNotConnected",
                    "vpnConnected",
                    "No"
                )
            ]
        };
    }

    if (step === "withoutVpn") {
        return {
            title: "¿Puedes navegar por Internet con la VPN desconectada?",
            explanation: "Esta prueba separa un problema general de conectividad de una restricción que aparece únicamente al usar la VPN.",
            options: [
                diagnosticOption(
                    "A",
                    "Sí, sin VPN puedo navegar",
                    "La conexión Wi-Fi o móvil funciona normalmente antes de activar GlobalProtect.",
                    "withVpn",
                    "browsesWithoutVpn",
                    "Sí"
                ),
                diagnosticOption(
                    "B",
                    "No, tampoco puedo navegar sin VPN",
                    "El problema ya existe antes de conectar GlobalProtect.",
                    "resultBaseNetwork",
                    "browsesWithoutVpn",
                    "No"
                )
            ]
        };
    }

    if (step === "withVpn") {
        return {
            title: "¿La navegación deja de funcionar al conectar la VPN?",
            explanation: "Selecciona la opción que represente lo que ocurre inmediatamente después de que GlobalProtect muestra Conectado.",
            options: [
                diagnosticOption(
                    "A",
                    "Sí, con la VPN conectada no puedo navegar",
                    "Sin VPN navego normalmente; con GlobalProtect conectado dejan de cargar los sitios.",
                    "resultRestriction",
                    "browsesWithVpn",
                    "No"
                ),
                diagnosticOption(
                    "B",
                    "No, con la VPN también puedo navegar",
                    "GlobalProtect está conectado y los sitios cargan normalmente.",
                    "resultNavigationWorks",
                    "browsesWithVpn",
                    "Sí"
                ),
                diagnosticOption(
                    "C",
                    "Solo fallan algunos sitios o portales",
                    "La navegación funciona parcialmente y el problema no afecta a todos los destinos.",
                    "resultAdditionalReview",
                    "browsesWithVpn",
                    "Parcial"
                )
            ]
        };
    }

    return null;
}

function vpnSupportSummary(resultTitle) {
    const answers = vpnDiagnosticState.answers;

    return [
        "Diagnóstico VPN - Ayuda Habitat",
        `Resultado: ${resultTitle}`,
        `GlobalProtect muestra Conectado: ${answers.vpnConnected || "No informado"}`,
        `Navegación sin VPN: ${answers.browsesWithoutVpn || "No informado"}`,
        `Navegación con VPN: ${answers.browsesWithVpn || "No informado"}`,
        "Acción solicitada: revisar la restricción de navegación de la tablet y pedir autorización a Ciberseguridad cuando corresponda."
    ].join("\n");
}

function vpnDiagnosticResult(step) {
    const results = {
        resultNotConnected: {
            title: "Primero debes conectar GlobalProtect",
            type: "warning",
            text: "Este caso todavía no corresponde a una restricción de navegación, porque la VPN no aparece conectada.",
            steps: [
                "Abre GlobalProtect desde el listado de aplicaciones.",
                "Toca la opción para conectar.",
                "Completa la validación de identidad mediante MFA.",
                "Confirma que la aplicación muestre Conectado."
            ],
            guide: true,
            support: false
        },
        resultBaseNetwork: {
            title: "El problema no está limitado a la VPN",
            type: "warning",
            text: "Como tampoco puedes navegar con GlobalProtect desconectado, primero debe revisarse la conectividad base de la tablet.",
            steps: [
                "Comprueba que la tablet esté conectada a una red con acceso a Internet.",
                "Abre el diagnóstico de Wi-Fi si estás utilizando AFP HABITAT.",
                "Después de recuperar la navegación, vuelve a probar GlobalProtect."
            ],
            wifi: true,
            support: false
        },
        resultRestriction: {
            title: "La navegación de la tablet puede estar restringida",
            type: "warning",
            text: "Internet funciona sin VPN, pero deja de funcionar cuando GlobalProtect se conecta. La tablet puede tener una restricción de seguridad que impide navegar.",
            steps: [
                "No cambies la configuración de seguridad de la tablet.",
                "Solicita a Mesa de Servicios revisar la restricción de navegación de la tablet.",
                "Mesa de Servicios debe pedir a Ciberseguridad que habilite la navegación, cuando corresponda.",
                "Después del ajuste autorizado, vuelve a conectar GlobalProtect y comprueba la navegación."
            ],
            support: true
        },
        resultNavigationWorks: {
            title: "La VPN y la navegación funcionan correctamente",
            type: "success",
            text: "GlobalProtect está conectado y la tablet puede navegar. No se detecta el problema descrito en este momento.",
            steps: [
                "Mantén GlobalProtect conectado mientras uses recursos corporativos.",
                "Si el problema reaparece, repite el diagnóstico para registrar el comportamiento.",
                "Indica a soporte si la falla ocurre solo en determinados horarios o redes."
            ],
            support: false
        },
        resultAdditionalReview: {
            title: "La navegación es parcial y requiere revisar el destino afectado",
            type: "warning",
            text: "Como solo fallan algunos sitios, el caso puede depender del portal, permisos, filtrado o resolución de nombres, y no de una restricción total de Internet.",
            steps: [
                "Registra el nombre exacto del sitio o portal que no abre.",
                "Comprueba si otros sitios cargan con GlobalProtect conectado.",
                "Solicita a Mesa de Servicios revisar el destino afectado y los permisos correspondientes."
            ],
            support: true
        }
    };

    const result = results[step];

    if (!result) {
        return "";
    }

    const summary = vpnSupportSummary(result.title);

    return `
        <section class="diagnostic-result ${result.type === "warning" ? "warning" : ""}">
            <small>Resultado del diagnóstico VPN</small>
            <h2>${escapeHtml(result.title)}</h2>
            <p>${escapeHtml(result.text)}</p>

            <div class="result-steps">
                ${result.steps.map((item, index) => `
                    <div class="result-step">
                        <b>${index + 1}</b>
                        <span>${escapeHtml(item)}</span>
                    </div>
                `).join("")}
            </div>

            ${result.support ? `
                <div class="support-summary">
                    <small>Resumen para Mesa de Servicios / Ciberseguridad</small>
                    <pre id="vpnDiagnosticSummary">${escapeHtml(summary)}</pre>
                </div>
            ` : ""}

            <div class="diagnostic-actions">
                ${result.guide
                    ? '<a class="secondary-button" href="#/guia/conectar-vpn">Abrir guía de conexión VPN</a>'
                    : ""}
                ${result.wifi
                    ? '<a class="secondary-button" href="#/diagnostico/wifi">Abrir diagnóstico Wi-Fi</a>'
                    : ""}
                ${result.support
                    ? '<button id="copyVpnDiagnostic" class="secondary-button" type="button">Copiar resumen</button>'
                    : ""}
                ${result.support
                    ? '<a class="primary-button" href="#/soporte">Abrir Mesa de Servicios</a>'
                    : '<a class="primary-button" href="#/inicio">Finalizar</a>'}
                <button id="restartVpnDiagnostic" class="secondary-button" type="button">
                    Volver a empezar
                </button>
            </div>
        </section>
    `;
}

function renderDiagnosticVpn() {
    const step = vpnDiagnosticState.step;
    const question = vpnDiagnosticQuestion(step);
    const result = vpnDiagnosticResult(step);

    const content = question
        ? `
            ${vpnDiagnosticProgress(step)}
            <h2 class="diagnostic-question">${escapeHtml(question.title)}</h2>
            <p class="diagnostic-explanation">${escapeHtml(question.explanation)}</p>
            <div class="diagnostic-options">${question.options.join("")}</div>
        `
        : result;

    const markup = `
        ${topbar(backButton("#/inicio"), true)}
        <div id="routeShell" class="route-shell">
            <main class="diagnostic-stage vpn-diagnostic">
                <header class="diagnostic-header">
                    <div class="diagnostic-breadcrumbs">
                        <a href="#/inicio">Inicio</a>
                        <span>•</span>
                        <strong>Problemas frecuentes</strong>
                    </div>
                    <small>Ayuda paso a paso</small>
                    <h1>La VPN conecta, pero no puedo navegar por Internet</h1>
                    <p>Revisaremos si la falla pertenece a la red base o si aparece únicamente después de conectar GlobalProtect.</p>
                </header>

                <div class="diagnostic-body">
                    <section class="diagnostic-main">
                        ${content}
                    </section>

                    <aside class="diagnostic-sidebar">
                        <small>Revisaremos</small>
                        <h2>Conexión, navegación y política</h2>
                        <p>El flujo no modifica controles de seguridad. Solo identifica el patrón y prepara la derivación autorizada.</p>

                        <div class="diagnostic-sidebar-list">
                            <div class="diagnostic-sidebar-item"><b>1</b><span>¿GlobalProtect está conectado?</span></div>
                            <div class="diagnostic-sidebar-item"><b>2</b><span>¿Internet funciona sin VPN?</span></div>
                            <div class="diagnostic-sidebar-item"><b>3</b><span>¿La navegación falla solo con VPN?</span></div>
                            <div class="diagnostic-sidebar-item"><b>4</b><span>¿Debe revisar Ciberseguridad?</span></div>
                        </div>
                    </aside>
                </div>
            </main>
        </div>
        ${nav("inicio")}
    `;

    paint(markup, () => {
        document.querySelectorAll(".diagnostic-option").forEach(button => {
            button.addEventListener("click", () => {
                setVpnDiagnosticStep(
                    button.dataset.next,
                    button.dataset.key,
                    button.dataset.value
                );
            });
        });

        document.getElementById("restartVpnDiagnostic")?.addEventListener("click", () => {
            vpnDiagnosticState.step = "start";
            vpnDiagnosticState.answers = {};
            renderDiagnosticVpn();
        });

        document.getElementById("copyVpnDiagnostic")?.addEventListener("click", async () => {
            const summary = document.getElementById("vpnDiagnosticSummary")?.textContent || "";
            const button = document.getElementById("copyVpnDiagnostic");

            try {
                await navigator.clipboard.writeText(summary);
                button.textContent = "Diagnóstico copiado";
            } catch {
                const textArea = document.createElement("textarea");
                textArea.value = summary;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand("copy");
                textArea.remove();
                button.textContent = "Diagnóstico copiado";
            }
        });
    });
}



const portalDiagnosticState = {
    step: "start",
    answers: {}
};

function setPortalDiagnosticStep(step, answerKey, answerValue) {
    if (answerKey) {
        portalDiagnosticState.answers[answerKey] = answerValue;
    }

    portalDiagnosticState.step = step;
    renderDiagnosticPortal();
}

function portalDiagnosticProgress(step) {
    const levels = {
        start: 1,
        portal: 1,
        connectionContext: 2,
        vpnStatus: 3,
        portalAfterVpn: 4,
        otherPortals: 5,
        resultResolved: 6,
        resultNeedVpn: 6,
        resultPermissions: 6,
        resultSpecificPortal: 6,
        resultVpnSession: 6,
        resultContextReview: 6
    };

    const current = levels[step] || 1;

    return `
        <div class="diagnostic-progress" aria-label="Progreso del diagnóstico de portales">
            ${[1, 2, 3, 4, 5, 6].map(level =>
                `<span class="progress-segment ${level <= current ? "done" : ""}"></span>`
            ).join("")}
        </div>
    `;
}

function portalDiagnosticQuestion(step) {
    if (step === "start" || step === "portal") {
        return {
            title: "¿Qué portal estás intentando abrir?",
            explanation: "Selecciona el portal afectado para incorporarlo al resumen que recibirá Mesa de Servicios.",
            options: [
                diagnosticOption(
                    "A",
                    "SGC",
                    "Portal corporativo alojado en SharePoint.",
                    "connectionContext",
                    "portalName",
                    "SGC"
                ),
                diagnosticOption(
                    "B",
                    "Vista 360",
                    "Portal de consulta y gestión corporativa.",
                    "connectionContext",
                    "portalName",
                    "Vista 360"
                ),
                diagnosticOption(
                    "C",
                    "Portales de Traspasos",
                    "Traspaso Asistido o Traspaso Remoto.",
                    "connectionContext",
                    "portalName",
                    "Portales de Traspasos"
                ),
                diagnosticOption(
                    "D",
                    "Otro portal corporativo",
                    "PAC, Portal Global Soluciones u otro destino interno.",
                    "connectionContext",
                    "portalName",
                    "Otro portal corporativo"
                )
            ]
        };
    }

    if (step === "connectionContext") {
        return {
            title: "¿Desde dónde estás intentando acceder?",
            explanation: "La política de acceso puede cambiar según la red utilizada por la tablet.",
            options: [
                diagnosticOption(
                    "A",
                    "Sucursal AFP Habitat, conectado a AFP HABITAT",
                    "En esta red algunos portales pueden funcionar sin VPN, pero no necesariamente todos.",
                    "vpnStatus",
                    "connectionContext",
                    "Sucursal con red AFP HABITAT"
                ),
                diagnosticOption(
                    "B",
                    "Otra red o fuera de una sucursal",
                    "Por política de seguridad, el acceso a portales corporativos requiere VPN activa.",
                    "vpnStatus",
                    "connectionContext",
                    "Otra red o fuera de sucursal"
                ),
                diagnosticOption(
                    "C",
                    "No estoy seguro",
                    "Revisaremos directamente el estado de GlobalProtect.",
                    "vpnStatus",
                    "connectionContext",
                    "No informado"
                )
            ]
        };
    }

    if (step === "vpnStatus") {
        return {
            title: "¿GlobalProtect muestra el estado Conectado?",
            explanation: "La VPN activa entrega el acceso más completo a los portales corporativos desde la tablet.",
            options: [
                diagnosticOption(
                    "A",
                    "Sí, GlobalProtect está conectado",
                    "La sesión VPN aparece activa y continuaré revisando el portal.",
                    "portalAfterVpn",
                    "vpnConnected",
                    "Sí"
                ),
                diagnosticOption(
                    "B",
                    "No, GlobalProtect está desconectado",
                    "El portal se está intentando abrir sin la conexión VPN.",
                    "resultNeedVpn",
                    "vpnConnected",
                    "No"
                )
            ]
        };
    }

    if (step === "portalAfterVpn") {
        return {
            title: "Con la VPN conectada, ¿qué ocurre al abrir el portal?",
            explanation: "El mensaje mostrado permite distinguir conectividad de falta de permisos.",
            options: [
                diagnosticOption(
                    "A",
                    "El portal ahora abre correctamente",
                    "La conexión VPN resolvió el acceso.",
                    "resultResolved",
                    "portalSymptom",
                    "Abre con VPN"
                ),
                diagnosticOption(
                    "B",
                    "Muestra Acceso denegado, No autorizado o Sin permisos",
                    "La página responde, pero la cuenta no tiene acceso al contenido.",
                    "resultPermissions",
                    "portalSymptom",
                    "Acceso denegado o sin permisos"
                ),
                diagnosticOption(
                    "C",
                    "La página no carga o muestra error de conexión",
                    "El portal no responde aunque GlobalProtect aparece conectado.",
                    "otherPortals",
                    "portalSymptom",
                    "No carga o error de conexión"
                )
            ]
        };
    }

    if (step === "otherPortals") {
        return {
            title: "¿Puedes abrir otros portales corporativos con la VPN conectada?",
            explanation: "Esto permite saber si el problema afecta a un destino específico o a toda la sesión VPN.",
            options: [
                diagnosticOption(
                    "A",
                    "Sí, otros portales sí abren",
                    "La falla parece limitarse al portal seleccionado.",
                    "resultSpecificPortal",
                    "otherPortalsOpen",
                    "Sí"
                ),
                diagnosticOption(
                    "B",
                    "No, ningún portal corporativo abre",
                    "La sesión figura conectada, pero no entrega acceso a los destinos internos.",
                    "resultVpnSession",
                    "otherPortalsOpen",
                    "No"
                ),
                diagnosticOption(
                    "C",
                    "No pude comprobarlo",
                    "Faltan antecedentes para distinguir la causa.",
                    "resultContextReview",
                    "otherPortalsOpen",
                    "No comprobado"
                )
            ]
        };
    }

    return null;
}

function portalSupportSummary(resultTitle) {
    const answers = portalDiagnosticState.answers;

    return [
        "Diagnóstico de portal interno - Ayuda Habitat",
        `Resultado: ${resultTitle}`,
        `Portal afectado: ${answers.portalName || "No informado"}`,
        `Contexto de conexión: ${answers.connectionContext || "No informado"}`,
        `GlobalProtect conectado: ${answers.vpnConnected || "No informado"}`,
        `Síntoma del portal: ${answers.portalSymptom || "No informado"}`,
        `Otros portales abren: ${answers.otherPortalsOpen || "No informado"}`,
        "Acción solicitada: revisar conectividad VPN, disponibilidad del portal o roles/permisos asociados a la cuenta corporativa, según corresponda."
    ].join("\n");
}

function portalDiagnosticResult(step) {
    const context = portalDiagnosticState.answers.connectionContext || "";
    const inBranch = context === "Sucursal con red AFP HABITAT";

    const results = {
        resultResolved: {
            title: "El acceso quedó restablecido con la VPN",
            type: "success",
            text: "El portal abre correctamente después de conectar GlobalProtect.",
            steps: [
                "Mantén GlobalProtect conectado mientras utilices portales corporativos.",
                "Comprueba que la aplicación siga mostrando Conectado.",
                "Si el acceso vuelve a fallar, repite el diagnóstico."
            ],
            support: false
        },
        resultNeedVpn: {
            title: "Conecta la VPN antes de abrir el portal",
            type: "warning",
            text: inBranch
                ? "Estás conectado a AFP HABITAT en una sucursal. Esa red puede permitir algunos portales, pero no garantiza acceso a todos. Para disponer del acceso corporativo más completo, conecta GlobalProtect."
                : "Estás intentando acceder sin VPN desde una red distinta o fuera de una sucursal. Por política de seguridad, los portales corporativos requieren GlobalProtect conectado.",
            steps: [
                "Abre GlobalProtect desde el listado de aplicaciones.",
                "Toca la opción para conectar.",
                "Valida tu identidad mediante MFA.",
                "Cuando aparezca Conectado, vuelve a abrir el portal."
            ],
            guide: true,
            support: false
        },
        resultPermissions: {
            title: "La conexión funciona, pero la cuenta no tiene permiso",
            type: "warning",
            text: "El portal responde mediante la VPN, pero muestra un mensaje de autorización. Es probable que tu cuenta no tenga el permiso necesario.",
            steps: [
                "No cambies la configuración de la tablet ni las opciones de seguridad.",
                "Registra el nombre exacto del portal y el mensaje mostrado.",
                "Solicita a Mesa de Servicios revisar los permisos de tu cuenta.",
                "El área responsable debe autorizar el acceso."
            ],
            support: true
        },
        resultSpecificPortal: {
            title: "La VPN funciona; revisar el portal específico",
            type: "warning",
            text: "Como otros portales sí abren, la sesión VPN está entregando acceso. El problema puede estar en el portal o en la forma de acceder a él.",
            steps: [
                "Confirma el nombre exacto del portal afectado.",
                "Prueba nuevamente desde el acceso oficial del Ayuda Habitat.",
                "Solicita a Mesa de Servicios revisar la disponibilidad y configuración de ese portal.",
                "Si aparece un mensaje de permisos, también deben validarse los roles de la cuenta."
            ],
            support: true
        },
        resultVpnSession: {
            title: "GlobalProtect aparece conectado, pero no entrega acceso a portales",
            type: "warning",
            text: "GlobalProtect aparece conectado, pero ningún portal abre. Mesa de Servicios debe revisar la conexión y las reglas aplicadas a la tablet.",
            steps: [
                "Desconecta y vuelve a conectar GlobalProtect.",
                "Completa nuevamente la validación MFA.",
                "Comprueba si Internet y los portales corporativos responden.",
                "Si la falla continúa, entrega el resumen a Mesa de Servicios."
            ],
            vpnDiagnostic: true,
            support: true
        },
        resultContextReview: {
            title: "Faltan antecedentes para identificar la causa",
            type: "warning",
            text: "No fue posible confirmar si el problema afecta a un portal específico, a la VPN o a los permisos de la cuenta.",
            steps: [
                "Confirma que GlobalProtect muestre Conectado.",
                "Prueba al menos otro portal corporativo.",
                "Anota el mensaje exacto mostrado por el portal afectado.",
                "Entrega estos antecedentes a Mesa de Servicios."
            ],
            support: true
        }
    };

    const result = results[step];

    if (!result) {
        return "";
    }

    const summary = portalSupportSummary(result.title);

    return `
        <section class="diagnostic-result ${result.type === "warning" ? "warning" : ""}">
            <small>Resultado del diagnóstico de portales</small>
            <h2>${escapeHtml(result.title)}</h2>
            <p>${escapeHtml(result.text)}</p>

            <div class="result-steps">
                ${result.steps.map((item, index) => `
                    <div class="result-step">
                        <b>${index + 1}</b>
                        <span>${escapeHtml(item)}</span>
                    </div>
                `).join("")}
            </div>

            ${result.support ? `
                <div class="support-summary">
                    <small>Resumen para Mesa de Servicios</small>
                    <pre id="portalDiagnosticSummary">${escapeHtml(summary)}</pre>
                </div>
            ` : ""}

            <div class="diagnostic-actions">
                ${result.guide
                    ? '<a class="secondary-button" href="#/guia/conectar-vpn">Abrir guía de conexión VPN</a>'
                    : ""}
                ${result.vpnDiagnostic
                    ? '<a class="secondary-button" href="#/diagnostico/vpn">Abrir diagnóstico VPN</a>'
                    : ""}
                ${result.support
                    ? '<button id="copyPortalDiagnostic" class="secondary-button" type="button">Copiar resumen</button>'
                    : ""}
                ${result.support
                    ? '<a class="primary-button" href="#/soporte">Abrir Mesa de Servicios</a>'
                    : '<a class="primary-button" href="#/inicio">Finalizar</a>'}
                <button id="restartPortalDiagnostic" class="secondary-button" type="button">
                    Volver a empezar
                </button>
            </div>
        </section>
    `;
}

function renderDiagnosticPortal() {
    const step = portalDiagnosticState.step;
    const question = portalDiagnosticQuestion(step);
    const result = portalDiagnosticResult(step);

    const content = question
        ? `
            ${portalDiagnosticProgress(step)}
            <h2 class="diagnostic-question">${escapeHtml(question.title)}</h2>
            <p class="diagnostic-explanation">${escapeHtml(question.explanation)}</p>
            <div class="diagnostic-options">${question.options.join("")}</div>
        `
        : result;

    const markup = `
        ${topbar(backButton("#/inicio"), true)}
        <div id="routeShell" class="route-shell">
            <main class="diagnostic-stage portal-diagnostic">
                <header class="diagnostic-header">
                    <div class="diagnostic-breadcrumbs">
                        <a href="#/inicio">Inicio</a>
                        <span>•</span>
                        <strong>Problemas frecuentes</strong>
                    </div>
                    <small>Ayuda paso a paso</small>
                    <h1>No abre un portal interno</h1>
                    <p>Revisaremos la conexión VPN, el acceso desde la red AFP HABITAT y los permisos asociados a la cuenta corporativa.</p>
                </header>

                <div class="diagnostic-body">
                    <section class="diagnostic-main">
                        ${content}
                    </section>

                    <aside class="diagnostic-sidebar">
                        <small>Revisaremos</small>
                        <h2>Conexión y permisos</h2>
                        <p>El acceso depende de la red, de GlobalProtect y de los permisos de tu cuenta.</p>

                        <div class="diagnostic-sidebar-list">
                            <div class="diagnostic-sidebar-item"><b>1</b><span>¿Qué portal está afectado?</span></div>
                            <div class="diagnostic-sidebar-item"><b>2</b><span>¿Desde qué red accedes?</span></div>
                            <div class="diagnostic-sidebar-item"><b>3</b><span>¿GlobalProtect está conectado?</span></div>
                            <div class="diagnostic-sidebar-item"><b>4</b><span>¿Es conectividad o permisos?</span></div>
                        </div>
                    </aside>
                </div>
            </main>
        </div>
        ${nav("inicio")}
    `;

    paint(markup, () => {
        document.querySelectorAll(".diagnostic-option").forEach(button => {
            button.addEventListener("click", () => {
                setPortalDiagnosticStep(
                    button.dataset.next,
                    button.dataset.key,
                    button.dataset.value
                );
            });
        });

        document.getElementById("restartPortalDiagnostic")?.addEventListener("click", () => {
            portalDiagnosticState.step = "start";
            portalDiagnosticState.answers = {};
            renderDiagnosticPortal();
        });

        document.getElementById("copyPortalDiagnostic")?.addEventListener("click", async () => {
            const summary = document.getElementById("portalDiagnosticSummary")?.textContent || "";
            const button = document.getElementById("copyPortalDiagnostic");

            try {
                await navigator.clipboard.writeText(summary);
                button.textContent = "Diagnóstico copiado";
            } catch {
                const textArea = document.createElement("textarea");
                textArea.value = summary;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand("copy");
                textArea.remove();
                button.textContent = "Diagnóstico copiado";
            }
        });
    });
}



const printDiagnosticState = {
    step: "start",
    answers: {}
};

function setPrintDiagnosticStep(step, answerKey, answerValue) {
    if (answerKey) {
        printDiagnosticState.answers[answerKey] = answerValue;
    }

    printDiagnosticState.step = step;
    renderDiagnosticPrinting();
}

function printDiagnosticProgress(step) {
    const levels = {
        start: 1,
        plugin: 1,
        openService: 2,
        knowIp: 3,
        addByIp: 4,
        printSelection: 5,
        resultResolved: 6,
        resultPluginMissing: 6,
        resultNeedIp: 6,
        resultAddFailed: 6,
        resultSelection: 6,
        resultServiceReview: 6
    };

    const current = levels[step] || 1;

    return `
        <div class="diagnostic-progress" aria-label="Progreso del diagnóstico de impresión">
            ${[1, 2, 3, 4, 5, 6].map(level =>
                `<span class="progress-segment ${level <= current ? "done" : ""}"></span>`
            ).join("")}
        </div>
    `;
}

function printDiagnosticQuestion(step) {
    if (step === "start" || step === "plugin") {
        return {
            title: "¿Aparece el servicio de impresión Kyocera en la tablet?",
            explanation: "Este servicio permite que la tablet se comunique con la impresora.",
            options: [
                diagnosticOption(
                    "A",
                    "Sí, el servicio Kyocera aparece",
                    "Puedo abrirlo o seleccionarlo desde las opciones de impresión.",
                    "openService",
                    "pluginAvailable",
                    "Sí"
                ),
                diagnosticOption(
                    "B",
                    "No encuentro el servicio Kyocera",
                    "No encuentro Kyocera Print Service Plugin en la tablet.",
                    "resultPluginMissing",
                    "pluginAvailable",
                    "No"
                )
            ]
        };
    }

    if (step === "openService") {
        return {
            title: "Dentro del servicio, ¿puedes iniciar la búsqueda de impresoras?",
            explanation: "Usa el icono de lupa ubicado en la parte superior derecha y luego selecciona Agregar impresora.",
            options: [
                diagnosticOption(
                    "A",
                    "Sí, veo la lupa y la opción Agregar impresora",
                    "El servicio está abierto y listo para registrar una impresora.",
                    "knowIp",
                    "serviceOpened",
                    "Sí"
                ),
                diagnosticOption(
                    "B",
                    "El servicio abre, pero no muestra esas opciones",
                    "No aparece la búsqueda o la opción para agregar una impresora.",
                    "resultServiceReview",
                    "serviceOpened",
                    "Incompleto"
                )
            ]
        };
    }

    if (step === "knowIp") {
        return {
            title: "¿Tienes la dirección IP de la impresora?",
            explanation: "Para agregar la impresora necesitas su número IP. Pídelo al encargado de la sucursal o a Mesa de Servicios.",
            options: [
                diagnosticOption(
                    "A",
                    "Sí, tengo el número IP de la impresora",
                    "Continuaré con el registro manual dentro del servicio Kyocera.",
                    "addByIp",
                    "printerIpAvailable",
                    "Sí"
                ),
                diagnosticOption(
                    "B",
                    "No conozco la IP",
                    "Necesito que Mesa de Servicios o el responsable local me entregue la IP correcta.",
                    "resultNeedIp",
                    "printerIpAvailable",
                    "No"
                )
            ]
        };
    }

    if (step === "addByIp") {
        return {
            title: "Agrega la impresora mediante su IP",
            explanation: "En Agregar impresora, escribe el número IP que te entregaron y confirma.",
            options: [
                diagnosticOption(
                    "A",
                    "La impresora se agregó correctamente",
                    "El servicio Kyocera ya muestra la impresora registrada.",
                    "printSelection",
                    "printerAdded",
                    "Sí"
                ),
                diagnosticOption(
                    "B",
                    "No fue posible agregarla",
                    "El servicio rechaza la IP, no encuentra la impresora o muestra un error.",
                    "resultAddFailed",
                    "printerAdded",
                    "No"
                )
            ]
        };
    }

    if (step === "printSelection") {
        return {
            title: "Al imprimir, ¿puedes seleccionar la impresora agregada?",
            explanation: "Abre el documento, utiliza la opción Imprimir y selecciona la impresora Kyocera registrada.",
            options: [
                diagnosticOption(
                    "A",
                    "Sí, aparece y puedo seleccionarla",
                    "La tablet ya tiene disponible la impresora para enviar trabajos.",
                    "resultResolved",
                    "printerSelectable",
                    "Sí"
                ),
                diagnosticOption(
                    "B",
                    "No aparece en la lista de impresoras",
                    "La impresora fue agregada, pero no está disponible en el diálogo de impresión.",
                    "resultSelection",
                    "printerSelectable",
                    "No"
                )
            ]
        };
    }

    return null;
}

function printSupportSummary(resultTitle) {
    const answers = printDiagnosticState.answers;

    return [
        "Diagnóstico de impresión - Ayuda Habitat",
        `Resultado: ${resultTitle}`,
        `Kyocera Print Service Plugin disponible: ${answers.pluginAvailable || "No informado"}`,
        `Servicio abierto con opción Agregar impresora: ${answers.serviceOpened || "No informado"}`,
        `IP de la impresora disponible: ${answers.printerIpAvailable || "No informado"}`,
        `Impresora agregada por IP: ${answers.printerAdded || "No informado"}`,
        `Impresora seleccionable al imprimir: ${answers.printerSelectable || "No informado"}`,
        "Acción solicitada: revisar despliegue del plugin, dirección IP, conectividad hacia la impresora o disponibilidad del servicio de impresión."
    ].join("\n");
}

function printDiagnosticResult(step) {
    const results = {
        resultResolved: {
            title: "La impresora quedó configurada",
            type: "success",
            text: "Kyocera Print Service Plugin reconoce la impresora y ya puedes seleccionarla al momento de imprimir.",
            steps: [
                "Abre el archivo desde la aplicación correspondiente.",
                "Selecciona la opción Imprimir.",
                "Elige la impresora Kyocera agregada.",
                "Revisa orientación, tamaño de papel y cantidad de copias antes de confirmar."
            ],
            support: false
        },
        resultPluginMissing: {
            title: "Falta Kyocera Print Service Plugin",
            type: "warning",
            text: "La tablet necesita el servicio Kyocera para imprimir.",
            steps: [
                "No instales aplicaciones desde fuentes no autorizadas.",
                "Solicita a Mesa de Servicios instalar o habilitar el servicio Kyocera.",
                "Una vez instalado o habilitado, repite este diagnóstico."
            ],
            support: true
        },
        resultNeedIp: {
            title: "Necesitas la IP correcta de la impresora",
            type: "warning",
            text: "Necesitas el número IP de la impresora para agregarla.",
            steps: [
                "Solicita la IP al responsable de la sucursal o a Mesa de Servicios.",
                "No pruebes direcciones al azar.",
                "Cuando recibas la IP, vuelve a Agregar impresora dentro del servicio Kyocera."
            ],
            support: true
        },
        resultAddFailed: {
            title: "La impresora no responde al registro por IP",
            type: "warning",
            text: "La IP fue ingresada, pero el servicio no pudo registrar la impresora. Puede existir un error de dirección o falta de conectividad hacia el equipo.",
            steps: [
                "Confirma que la IP fue escrita exactamente como fue proporcionada.",
                "Verifica que la tablet esté conectada a la red indicada para la sucursal.",
                "Solicita validar que la impresora esté encendida y accesible.",
                "Entrega el resumen a Mesa de Servicios si el error continúa."
            ],
            support: true
        },
        resultSelection: {
            title: "La impresora está agregada, pero no aparece al imprimir",
            type: "warning",
            text: "El registro existe en Kyocera, pero la aplicación o el diálogo de impresión no está mostrando la impresora.",
            steps: [
                "Cierra y vuelve a abrir el documento.",
                "Abre nuevamente la opción Imprimir.",
                "Revisa el selector de impresoras y elige la Kyocera registrada.",
                "Si no aparece, solicita revisar el servicio de impresión y la aplicación utilizada."
            ],
            support: true
        },
        resultServiceReview: {
            title: "El servicio Kyocera requiere revisión",
            type: "warning",
            text: "El servicio Kyocera aparece, pero no muestra la búsqueda ni la opción Agregar impresora.",
            steps: [
                "Cierra y vuelve a abrir Kyocera Print Service Plugin.",
                "Revisa que el servicio esté disponible dentro de las opciones de impresión.",
                "No borres configuraciones corporativas.",
                "Solicita a Mesa de Servicios validar la instalación o habilitación del plugin."
            ],
            support: true
        }
    };

    const result = results[step];

    if (!result) {
        return "";
    }

    const summary = printSupportSummary(result.title);

    return `
        <section class="diagnostic-result ${result.type === "warning" ? "warning" : ""}">
            <small>Resultado del diagnóstico de impresión</small>
            <h2>${escapeHtml(result.title)}</h2>
            <p>${escapeHtml(result.text)}</p>

            <div class="result-steps">
                ${result.steps.map((item, index) => `
                    <div class="result-step">
                        <b>${index + 1}</b>
                        <span>${escapeHtml(item)}</span>
                    </div>
                `).join("")}
            </div>

            ${result.support ? `
                <div class="support-summary">
                    <small>Resumen para Mesa de Servicios</small>
                    <pre id="printDiagnosticSummary">${escapeHtml(summary)}</pre>
                </div>
            ` : ""}

            <div class="diagnostic-actions">
                ${result.support
                    ? '<button id="copyPrintDiagnostic" class="secondary-button" type="button">Copiar resumen</button>'
                    : ""}
                ${result.support
                    ? '<a class="primary-button" href="#/soporte">Abrir Mesa de Servicios</a>'
                    : '<a class="primary-button" href="#/inicio">Finalizar</a>'}
                <button id="restartPrintDiagnostic" class="secondary-button" type="button">
                    Volver a empezar
                </button>
            </div>
        </section>
    `;
}

function renderDiagnosticPrinting() {
    const step = printDiagnosticState.step;
    const question = printDiagnosticQuestion(step);
    const result = printDiagnosticResult(step);

    const content = question
        ? `
            ${printDiagnosticProgress(step)}
            <h2 class="diagnostic-question">${escapeHtml(question.title)}</h2>
            <p class="diagnostic-explanation">${escapeHtml(question.explanation)}</p>
            <div class="diagnostic-options">${question.options.join("")}</div>

            ${step === "addByIp" ? `
                <div class="diagnostic-result" style="margin-top:22px">
                    <small>Pasos dentro de Kyocera</small>
                    <h2 style="font-size:27px">Agregar impresora</h2>
                    <div class="result-steps">
                        <div class="result-step"><b>1</b><span>Toca la lupa en la esquina superior derecha.</span></div>
                        <div class="result-step"><b>2</b><span>Selecciona Agregar impresora.</span></div>
                        <div class="result-step"><b>3</b><span>Ingresa la dirección IP proporcionada.</span></div>
                        <div class="result-step"><b>4</b><span>Confirma y espera que la impresora quede registrada.</span></div>
                    </div>
                </div>
            ` : ""}
        `
        : result;

    const markup = `
        ${topbar(backButton("#/inicio"), true)}
        <div id="routeShell" class="route-shell">
            <main class="diagnostic-stage print-diagnostic">
                <header class="diagnostic-header">
                    <div class="diagnostic-breadcrumbs">
                        <a href="#/inicio">Inicio</a>
                        <span>•</span>
                        <strong>Problemas frecuentes</strong>
                    </div>
                    <small>Ayuda paso a paso</small>
                    <h1>No puedo imprimir</h1>
                    <p>Revisaremos Kyocera Print Service Plugin, el registro de la impresora por IP y su selección al imprimir.</p>
                </header>

                <div class="diagnostic-body">
                    <section class="diagnostic-main">
                        ${content}
                    </section>

                    <aside class="diagnostic-sidebar">
                        <small>Revisaremos</small>
                        <h2>Servicio, número IP e impresión</h2>
                        <p>Kyocera Print Service Plugin actúa como intermediario entre la tablet y la impresora.</p>

                        <div class="diagnostic-sidebar-list">
                            <div class="diagnostic-sidebar-item"><b>1</b><span>¿Aparece el servicio Kyocera?</span></div>
                            <div class="diagnostic-sidebar-item"><b>2</b><span>¿Puedes agregar una impresora?</span></div>
                            <div class="diagnostic-sidebar-item"><b>3</b><span>¿Tienes la IP correcta?</span></div>
                            <div class="diagnostic-sidebar-item"><b>4</b><span>¿Aparece al imprimir?</span></div>
                        </div>
                    </aside>
                </div>
            </main>
        </div>
        ${nav("inicio")}
    `;

    paint(markup, () => {
        document.querySelectorAll(".diagnostic-option").forEach(button => {
            button.addEventListener("click", () => {
                setPrintDiagnosticStep(
                    button.dataset.next,
                    button.dataset.key,
                    button.dataset.value
                );
            });
        });

        document.getElementById("restartPrintDiagnostic")?.addEventListener("click", () => {
            printDiagnosticState.step = "start";
            printDiagnosticState.answers = {};
            renderDiagnosticPrinting();
        });

        document.getElementById("copyPrintDiagnostic")?.addEventListener("click", async () => {
            const summary = document.getElementById("printDiagnosticSummary")?.textContent || "";
            const button = document.getElementById("copyPrintDiagnostic");

            try {
                await navigator.clipboard.writeText(summary);
                button.textContent = "Diagnóstico copiado";
            } catch {
                const textArea = document.createElement("textarea");
                textArea.value = summary;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand("copy");
                textArea.remove();
                button.textContent = "Diagnóstico copiado";
            }
        });
    });
}



function setDeviceStatusSource(text) {
    const source = document.getElementById("deviceStatusSource");

    if (source) {
        source.textContent = text;
    }
}

function callNativeDeviceAction(methodName, unavailableMessage) {
    const bridge = window.AndroidDeviceStatus;

    if (!bridge || typeof bridge[methodName] !== "function") {
        setDeviceStatusSource("Disponible en la aplicación");
        return false;
    }

    try {
        const opened = Boolean(bridge[methodName]());

        if (!opened) {
            setDeviceStatusSource(unavailableMessage);
        }

        return opened;
    }
    catch (error) {
        console.error(`Native action ${methodName} failed`, error);
        setDeviceStatusSource(unavailableMessage);
        return false;
    }
}

function bindDeviceStatusActions() {
    const wifi = document.getElementById("deviceWifiStatus");
    const vpn = document.getElementById("deviceVpnStatus");

    if (wifi && !wifi.dataset.actionBound) {
        wifi.dataset.actionBound = "true";
        wifi.addEventListener("click", () => {
            callNativeDeviceAction(
                "openWifiSettings",
                "No se pudo abrir Wi-Fi"
            );
        });
    }

    if (vpn && !vpn.dataset.actionBound) {
        vpn.dataset.actionBound = "true";
        vpn.addEventListener("click", () => {
            callNativeDeviceAction(
                "openGlobalProtect",
                "GlobalProtect no está disponible"
            );
        });
    }
}


function setNativeStatusVisual(elementId, valueId, state, text) {
    const element = document.getElementById(elementId);
    const value = document.getElementById(valueId);

    if (!element || !value) {
        return;
    }

    element.classList.remove(
        "status-ok",
        "status-warning",
        "status-off",
        "status-unknown"
    );

    element.classList.add(state);
    value.textContent = text;
}

function refreshNativeDeviceStatus() {
    const panel = document.getElementById("deviceStatusPanel");

    if (!panel) {
        return;
    }

    const source = document.getElementById("deviceStatusSource");

    if (!window.AndroidDeviceStatus ||
        typeof window.AndroidDeviceStatus.getDeviceStatusJson !== "function") {
        setNativeStatusVisual(
            "deviceWifiStatus",
            "deviceWifiValue",
            "status-unknown",
            "Disponible en la tablet"
        );
        setNativeStatusVisual(
            "deviceVpnStatus",
            "deviceVpnValue",
            "status-unknown",
            "Disponible en la tablet"
        );
        setNativeStatusVisual(
            "deviceFingerprintStatus",
            "deviceFingerprintValue",
            "status-unknown",
            "Disponible en la tablet"
        );

        if (source) {
            source.textContent = "Vista previa web";
        }

        return;
    }

    try {
        const status = JSON.parse(
            window.AndroidDeviceStatus.getDeviceStatusJson()
        );

        if (status.wifiConnected) {
            setNativeStatusVisual(
                "deviceWifiStatus",
                "deviceWifiValue",
                "status-ok",
                "Conectado"
            );
        }
        else if (status.wifiEnabled) {
            setNativeStatusVisual(
                "deviceWifiStatus",
                "deviceWifiValue",
                "status-warning",
                "Activado, sin conexión"
            );
        }
        else {
            setNativeStatusVisual(
                "deviceWifiStatus",
                "deviceWifiValue",
                "status-off",
                "Desactivado"
            );
        }

        setNativeStatusVisual(
            "deviceVpnStatus",
            "deviceVpnValue",
            status.vpnActive ? "status-ok" : "status-off",
            status.vpnActive ? "Activa" : "No activa"
        );

        if (status.fingerprintReaderDetected) {
            setNativeStatusVisual(
                "deviceFingerprintStatus",
                "deviceFingerprintValue",
                "status-ok",
                "Detectado"
            );
        }
        else if (status.usbDeviceCount > 0) {
            setNativeStatusVisual(
                "deviceFingerprintStatus",
                "deviceFingerprintValue",
                "status-warning",
                "Dispositivo conectado · sin reconocer"
            );
        }
        else {
            setNativeStatusVisual(
                "deviceFingerprintStatus",
                "deviceFingerprintValue",
                "status-off",
                "No detectado"
            );
        }

        if (source) {
            source.textContent = "Estado actualizado";
        }

    }
    catch (error) {
        setNativeStatusVisual(
            "deviceWifiStatus",
            "deviceWifiValue",
            "status-unknown",
            "No disponible"
        );
        setNativeStatusVisual(
            "deviceVpnStatus",
            "deviceVpnValue",
            "status-unknown",
            "No disponible"
        );
        setNativeStatusVisual(
            "deviceFingerprintStatus",
            "deviceFingerprintValue",
            "status-unknown",
            "No disponible"
        );

        if (source) {
            source.textContent = "No se pudo actualizar";
        }

        console.error("Device status bridge error", error);
    }
}

window.refreshNativeDeviceStatus = refreshNativeDeviceStatus;

if (!window.__centroAyudaDeviceStatusTimer) {
    window.__centroAyudaDeviceStatusTimer = window.setInterval(
        refreshNativeDeviceStatus,
        3000
    );
}

window.addEventListener("load", () => {
    window.setTimeout(refreshNativeDeviceStatus, 250);
});

window.addEventListener("hashchange", () => {
    window.setTimeout(refreshNativeDeviceStatus, 250);
});



const autentiaDiagnosticState = {
    step: "start",
    answers: {}
};

function setAutentiaDiagnosticStep(step, answerKey, answerValue) {
    if (answerKey) {
        autentiaDiagnosticState.answers[answerKey] = answerValue;
    }

    autentiaDiagnosticState.step = step;
    renderDiagnosticAutentia();
}

function autentiaDiagnosticProgress(step) {
    const levels = {
        start: 1,
        readerStatus: 1,
        userScope: 2,
        retry: 3,
        resultReaderNotDetected: 4,
        resultSingleUser: 4,
        resultMultipleUsers: 4,
        resultResolved: 4
    };

    const current = levels[step] || 1;

    return `
        <div class="diagnostic-progress" aria-label="Progreso del diagnóstico de Autentia">
            ${[1, 2, 3, 4].map(level =>
                `<span class="progress-segment ${level <= current ? "done" : ""}"></span>`
            ).join("")}
        </div>
    `;
}

function autentiaDiagnosticQuestion(step) {
    if (step === "start" || step === "readerStatus") {
        return {
            title: "¿La tablet muestra que el huellero está conectado?",
            explanation: "Primero confirmaremos que la tablet reconoce el huellero. Después revisaremos si Autentia identifica al usuario.",
            options: [
                diagnosticOption(
                    "A",
                    "Sí, la tablet reconoce el huellero",
                    "La tablet reconoce correctamente el huellero.",
                    "userScope",
                    "readerDetected",
                    "Sí"
                ),
                diagnosticOption(
                    "B",
                    "No, la tablet no reconoce el huellero",
                    "Primero debemos revisar la conexión del huellero.",
                    "resultReaderNotDetected",
                    "readerDetected",
                    "No"
                )
            ]
        };
    }

    if (step === "userScope") {
        return {
            title: "¿Autentia falla solo contigo o también con otras personas?",
            explanation: "Así sabremos si el problema corresponde a tu registro o si Autentia está fallando para todos.",
            options: [
                diagnosticOption(
                    "A",
                    "Falla solamente conmigo",
                    "El huellero funciona, pero Autentia no me reconoce.",
                    "retry",
                    "affectedScope",
                    "Un usuario"
                ),
                diagnosticOption(
                    "B",
                    "También falla con otras personas",
                    "Autentia no reconoce a varias personas en esta tablet.",
                    "retry",
                    "affectedScope",
                    "Varios usuarios"
                )
            ]
        };
    }

    if (step === "retry") {
        return {
            title: "¿Autentia te reconoce después de intentarlo nuevamente?",
            explanation: "Limpia suavemente el huellero, vuelve a apoyar el dedo e inténtalo una vez más. No cambies la configuración ni registres nuevamente la huella por tu cuenta.",
            options: [
                diagnosticOption(
                    "A",
                    "Sí, ahora me identifica",
                    "Autentia reconoció correctamente al usuario.",
                    "resultResolved",
                    "retryResult",
                    "Resuelto"
                ),
                diagnosticOption(
                    "B",
                    "No, Autentia sigue sin identificar",
                    "La tablet reconoce el huellero, pero Autentia sigue sin reconocer al usuario.",
                    autentiaDiagnosticState.answers.affectedScope === "Varios usuarios"
                        ? "resultMultipleUsers"
                        : "resultSingleUser",
                    "retryResult",
                    "Continúa"
                )
            ]
        };
    }

    return null;
}

function autentiaSupportSummary(resultTitle) {
    const answers = autentiaDiagnosticState.answers;

    return [
        "Diagnóstico Autentia - Ayuda Habitat",
        `Resultado: ${resultTitle}`,
        `Huellero detectado físicamente: ${answers.readerDetected || "No informado"}`,
        `Alcance de la falla: ${answers.affectedScope || "No informado"}`,
        `Resultado después de repetir: ${answers.retryResult || "No informado"}`,
        "Acción solicitada: revisar Autentia y la identificación biométrica asociada al usuario o a la tablet, según corresponda."
    ].join("\n");
}

function autentiaDiagnosticResult(step) {
    const results = {
        resultReaderNotDetected: {
            title: "La tablet no reconoce el huellero",
            type: "warning",
            text: "La tablet no reconoce el huellero. Primero debemos revisar su conexión antes de continuar con Autentia.",
            steps: [
                "Desconecta y vuelve a conectar el huellero.",
                "Espera unos segundos y revisa nuevamente el indicador del header.",
                "Si continúa como No detectado, solicita revisión de conexión USB o del lector."
            ],
            support: true
        },
        resultSingleUser: {
            title: "Autentia no reconoce a este usuario",
            type: "warning",
            text: "El huellero está conectado, pero Autentia no reconoce a esta persona. Mesa de Servicios debe revisar el registro de su huella.",
            steps: [
                "No borres ni registres nuevamente la huella por tu cuenta.",
                "Registra el usuario afectado y el mensaje exacto mostrado por Autentia.",
                "Solicita a Mesa de Servicios revisar el registro de la huella en Autentia.",
                "Repite la validación después del ajuste autorizado."
            ],
            support: true
        },
        resultMultipleUsers: {
            title: "Autentia puede estar presentando un problema general",
            type: "warning",
            text: "La tablet reconoce el huellero, pero Autentia no reconoce a varias personas. El problema puede estar en Autentia o en su funcionamiento dentro de la tablet.",
            steps: [
                "No cambies la configuración del lector ni del sistema.",
                "Registra que la falla afecta a varios usuarios.",
                "Solicita a Mesa de Servicios revisar Autentia en la tablet.",
                "Indica la hora aproximada y el mensaje mostrado para facilitar la revisión."
            ],
            support: true
        },
        resultResolved: {
            title: "Autentia completó la identificación",
            type: "success",
            text: "El lector estaba disponible y la identificación funcionó al repetir el intento.",
            steps: [
                "Continúa con el proceso habitual.",
                "Mantén el lector limpio y el dedo correctamente posicionado.",
                "Si la falla se repite con frecuencia, entrega el diagnóstico a Mesa de Servicios."
            ],
            support: false
        }
    };

    const result = results[step];

    if (!result) {
        return "";
    }

    const summary = autentiaSupportSummary(result.title);

    return `
        <section class="diagnostic-result ${result.type === "warning" ? "warning" : ""}">
            <small>Resultado del diagnóstico de Autentia</small>
            <h2>${escapeHtml(result.title)}</h2>
            <p>${escapeHtml(result.text)}</p>

            <div class="result-steps">
                ${result.steps.map((item, index) => `
                    <div class="result-step">
                        <b>${index + 1}</b>
                        <span>${escapeHtml(item)}</span>
                    </div>
                `).join("")}
            </div>

            ${result.support ? `
                <div class="support-summary">
                    <small>Resumen para Mesa de Servicios</small>
                    <pre id="autentiaDiagnosticSummary">${escapeHtml(summary)}</pre>
                </div>
            ` : ""}

            <div class="diagnostic-actions">
                ${result.support
                    ? '<button id="copyAutentiaDiagnostic" class="secondary-button" type="button">Copiar resumen</button>'
                    : ""}
                ${result.support
                    ? '<a class="primary-button" href="#/soporte">Abrir Mesa de Servicios</a>'
                    : '<a class="primary-button" href="#/inicio">Finalizar</a>'}
                <button id="restartAutentiaDiagnostic" class="secondary-button" type="button">
                    Volver a empezar
                </button>
            </div>
        </section>
    `;
}

function renderDiagnosticAutentia() {
    const step = autentiaDiagnosticState.step;
    const question = autentiaDiagnosticQuestion(step);
    const result = autentiaDiagnosticResult(step);

    const content = question
        ? `
            ${autentiaDiagnosticProgress(step)}
            <h2 class="diagnostic-question">${escapeHtml(question.title)}</h2>
            <p class="diagnostic-explanation">${escapeHtml(question.explanation)}</p>
            <div class="diagnostic-options">${question.options.join("")}</div>
        `
        : result;

    const markup = `
        ${topbar(backButton("#/inicio"), true)}
        <div id="routeShell" class="route-shell">
            <main class="diagnostic-stage autentia-diagnostic">
                <header class="diagnostic-header">
                    <div class="diagnostic-breadcrumbs">
                        <a href="#/inicio">Inicio</a>
                        <span>•</span>
                        <strong>Problemas frecuentes</strong>
                    </div>
                    <small>Ayuda paso a paso</small>
                    <h1>El huellero no me identifica</h1>
                    <p>Revisaremos si el lector está disponible y si la incidencia corresponde a la identificación realizada por Autentia.</p>
                </header>

                <div class="diagnostic-body">
                    <section class="diagnostic-main">
                        ${content}
                    </section>

                    <aside class="diagnostic-sidebar">
                        <small>Revisaremos</small>
                        <h2>Lector y Autentia</h2>
                        <p>La tablet puede reconocer el huellero aunque Autentia no reconozca al usuario.</p>

                        <div class="diagnostic-sidebar-list">
                            <div class="diagnostic-sidebar-item"><b>1</b><span>¿La tablet reconoce el huellero?</span></div>
                            <div class="diagnostic-sidebar-item"><b>2</b><span>¿Falla contigo o con todos?</span></div>
                            <div class="diagnostic-sidebar-item"><b>3</b><span>¿Autentia reconoce al reintentar?</span></div>
                            <div class="diagnostic-sidebar-item"><b>4</b><span>¿Necesitas ayuda de soporte?</span></div>
                        </div>
                    </aside>
                </div>
            </main>
        </div>
        ${nav("inicio")}
    `;

    paint(markup, () => {
        document.querySelectorAll(".diagnostic-option").forEach(button => {
            button.addEventListener("click", () => {
                setAutentiaDiagnosticStep(
                    button.dataset.next,
                    button.dataset.key,
                    button.dataset.value
                );
            });
        });

        document.getElementById("restartAutentiaDiagnostic")?.addEventListener("click", () => {
            autentiaDiagnosticState.step = "start";
            autentiaDiagnosticState.answers = {};
            renderDiagnosticAutentia();
        });

        document.getElementById("copyAutentiaDiagnostic")?.addEventListener("click", async () => {
            const summary = document.getElementById("autentiaDiagnosticSummary")?.textContent || "";
            const button = document.getElementById("copyAutentiaDiagnostic");

            try {
                await navigator.clipboard.writeText(summary);
                button.textContent = "Diagnóstico copiado";
            } catch {
                const textArea = document.createElement("textarea");
                textArea.value = summary;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand("copy");
                textArea.remove();
                button.textContent = "Diagnóstico copiado";
            }
        });
    });
}
function renderSupport() {
    const support = state.content.support;

    const markup = `
        ${topbar(backButton("#/inicio"), true)}
        <div id="routeShell" class="route-shell">
            <main class="support-stage">
                <section class="support-intro">
                    <small>Ayuda especializada</small>
                    <h1>Mesa de Servicios</h1>
                    <p>Elige el canal más adecuado cuando una guía o diagnóstico no resuelva el problema.</p>
                </section>

                <section class="support-channels">
                    <article class="support-channel">
                        <span class="support-channel-icon">☎</span>
                        <span>
                            <h2>Teléfono de contacto</h2>
                            <p>${escapeHtml(support.phone)}</p>
                        </span>
                        <span class="pill">Dato de contacto</span>
                    </article>

                    <article class="support-channel">
                        <span class="support-channel-icon">
                            <img src="images/icons/outlook.png" alt="">
                        </span>
                        <span>
                            <h2>Correo en Outlook</h2>
                            <p>${escapeHtml(support.email)}</p>
                        </span>
                        <a
                            class="primary-button"
                            href="mailto:${escapeHtml(support.email)}?subject=Solicitud%20de%20soporte%20-%20Tablet">
                            Abrir Outlook
                        </a>
                    </article>

                    <article class="support-channel">
                        <span class="support-channel-icon">
                            <img src="images/icons/jira.png" alt="">
                        </span>
                        <span>
                            <h2>Portal Jira</h2>
                            <p>Registra y revisa solicitudes de soporte.</p>
                        </span>
                        <a class="primary-button" href="${escapeHtml(support.portalUrl)}">
                            Abrir Jira
                        </a>
                    </article>
                </section>
            </main>
        </div>
        ${nav("soporte")}
    `;

    paint(markup);
}

function renderNotFound() {
    paint(`
        ${topbar(backButton("#/inicio"), true)}
        <div id="routeShell" class="route-shell">
            <main>
                <section class="section empty-state">Contenido no encontrado.</section>
            </main>
        </div>
        ${nav("inicio")}
    `);
}


function renderDiagnosticCredentials() {
    const markup = `
        ${topbar(backButton("#/soporte"), true)}
        <div id="routeShell" class="route-shell">
            <main class="credential-stage">
                <section class="credential-identity">
                    <div class="category-crumbs">
                        <a href="#/inicio">Inicio</a>
                        <span>•</span>
                        <a href="#/soporte">Soporte</a>
                        <span>•</span>
                        <strong>Credenciales</strong>
                    </div>

                    <div class="credential-symbol">K</div>
                    <small>Acceso y credenciales</small>
                    <h1>Mi clave o credencial no funciona</h1>
                    <p>
                        Aquí reunimos las acciones más útiles cuando tu clave expiró,
                        no recuerda la contraseña o la cuenta quedó bloqueada.
                    </p>

                    <div class="credential-meta">
                        <strong>2</strong>
                        <span>acciones directas para resolver el acceso</span>
                    </div>
                </section>

                <section class="credential-workspace">
                    <header class="credential-header">
                        <div>
                            <small>Acciones rápidas</small>
                            <h2>Cambio de clave o desbloqueo</h2>
                        </div>
                        <p>
                            Usa el autoservicio corporativo para actualizar la clave
                            o desbloquear tu cuenta.
                        </p>
                    </header>

                    <div class="credential-actions">
                        <article class="credential-card">
                            <span class="credential-card-badge">Clave</span>
                            <h3>Cambiar clave</h3>
                            <p>
                                Si tu clave venció, la olvidaste o necesitas renovarla,
                                utiliza este acceso.
                            </p>
                            <a
                                class="primary-button credential-action-button"
                                href="https://adselfservice.afphabitat.cl/authorization.do">
                                <span class="credential-action-icon">${credentialIcon("change")}</span>
                                <span>Abrir cambio de clave</span>
                            </a>
                        </article>

                        <article class="credential-card">
                            <span class="credential-card-badge">Cuenta</span>
                            <h3>Desbloquear cuenta</h3>
                            <p>
                                Si la cuenta quedó bloqueada por intentos fallidos,
                                entra al mismo autoservicio y sigue el desbloqueo.
                            </p>
                            <a
                                class="primary-button credential-action-button"
                                href="https://adselfservice.afphabitat.cl/authorization.do">
                                <span class="credential-action-icon">${credentialIcon("unlock")}</span>
                                <span>Abrir desbloqueo</span>
                            </a>
                        </article>
                    </div>

                    <div class="credential-tips">
                        <article class="credential-tip">
                            <strong>Clave corporativa</strong>
                            <span>Es la contraseña asociada a tu cuenta de red.</span>
                        </article>

                        <article class="credential-tip">
                            <strong>Cuenta bloqueada</strong>
                            <span>Ocurre cuando se supera el número de intentos permitidos.</span>
                        </article>

                        <article class="credential-tip">
                            <strong>Si no resulta</strong>
                            <span>Contacta a Mesa de Servicios para revisar permisos o estado de la cuenta.</span>
                        </article>
                    </div>
                </section>
            </main>
        </div>
        ${nav("soporte")}
    `;

    paint(markup);
}
function route() {
    const parts = (location.hash || "#/inicio")
        .replace(/^#\//, "")
        .split("/")
        .map(part => {
            try {
                return decodeURIComponent(part);
            } catch {
                return part;
            }
        });

    if (parts[0] === "inicio" || parts[0] === "") {
        renderHome();
    } else if (parts[0] === "categorias") {
        renderCategories();
    } else if (parts[0] === "categoria" && parts[1]) {
        renderCategory(parts[1]);
    } else if (parts[0] === "guia" && parts[1]) {
        renderGuide(parts[1]);
    } else if (parts[0] === "diagnostico" && parts[1] === "wifi") {
        renderDiagnosticWifi();
    } else if (parts[0] === "diagnostico" && parts[1] === "vpn") {
        renderDiagnosticVpn();
    } else if (parts[0] === "diagnostico" && parts[1] === "portal") {
        if (parts[2]) {
            renderPortalProblem(parts[2]);
        } else {
            renderDiagnosticPortal();
        }
    } else if (parts[0] === "diagnostico" && parts[1] === "impresion") {
        renderDiagnosticPrinting();
    } else if (parts[0] === "diagnostico" && parts[1] === "autentia") {
        renderDiagnosticAutentia();
    } else if (parts[0] === "diagnostico" && parts[1] === "credenciales") {
        renderDiagnosticCredentials();
    } else if (parts[0] === "soporte") {
        renderSupport();
    } else {
        renderNotFound();
    }

    window.scrollTo({ top: 0, behavior: "auto" });
}

async function initialize() {
    try {
        const response = await fetch("data/content.json", { cache: "no-store" });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        state.content = await response.json();
        state.categories = (state.content.categories || []).map(item => {
            if (item.id === "portales-empresa") {
                item.icon = "images/icons/portales-internos.svg";
            }

            return item;
        });

        state.guides = state.categories.flatMap(item => item.guides || []);

        window.addEventListener("hashchange", route);
        route();
    } catch (error) {
        console.error(error);
        app.innerHTML = `
            <main class="loading-screen">
                <h1>No se pudo cargar la vista previa</h1>
                <p>Revisa data/content.json.</p>
            </main>
        `;
    }
}

initialize();

/* BY NICOLAS CORTEZ */
