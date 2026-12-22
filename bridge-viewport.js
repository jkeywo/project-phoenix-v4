// The bridge panels reflow in either orientation.
document.documentElement.classList.add("any-orientation");

// Keep the engine's initial progress, WebGPU diagnostics and accessibility
// controls. Subsequent map loads can block the game thread, so paint in HTML.
const bridgeStyle = document.createElement("style");
bridgeStyle.textContent = `
    #art:not(.shell)::before {
        content:""; position:absolute; inset:0;
        background:linear-gradient(180deg,#041022b0,#03132566 45%,#010815db);
    }
    #art .title { top:38cqh; }
    #art h1 { font-size:min(9cqh,7.5cqw); letter-spacing:.045em; text-transform:uppercase; }
    #bridge-travel {
        position:fixed; inset:0; z-index:6; color:#effaff;
        background:linear-gradient(160deg,#03132b55,#010b1fee 90%),#041324 url("splash.jpg") center/cover;
        display:flex; flex-direction:column; justify-content:flex-end;
        padding:clamp(24px,8vmin,100px); box-sizing:border-box; font:600 16px system-ui;
    }
    #bridge-travel[hidden],#bridge-travel [hidden] { display:none; }
    #bridge-travel strong { color:#78edf2; text-transform:uppercase; letter-spacing:.16em; font-size:.8em; }
    #bridge-travel span { margin:.35em 0 .65em; font-size:clamp(22px,5vmin,44px); }
    #bridge-travel button { color:#051527; background:#84eff5; font:inherit; border:0;
        border-radius:4px; padding:.8em 1em; margin:0 .75em .5em 0; cursor:pointer; }
`;
document.head.append(bridgeStyle);
const travel = document.createElement("section");
travel.id = "bridge-travel";
travel.hidden = true;
travel.setAttribute("role", "status");
travel.innerHTML = `<strong>All Stations Engage</strong><span></span>
    <div hidden><button>Retry</button><button>Main menu</button></div>`;
document.body.append(travel);
const travelActions = travel.querySelector("div");
travelActions.firstElementChild.onclick = () => location.reload();
travelActions.lastElementChild.onclick = () => location.assign(new URL("./", location.href));
let travelTimer, travelGeneration = 0;
window.bridgeTravel = map => {
    const generation = ++travelGeneration;
    clearTimeout(travelTimer);
    if (map === null) {
        requestAnimationFrame(() => requestAnimationFrame(() => {
            if (generation === travelGeneration) travel.hidden = true;
        }));
        return;
    }
    const cover = document.getElementById("cover");
    if (cover && !cover.hidden) return;
    travel.querySelector("span").textContent = map === "station" ? "Connecting to station…"
        : map.endsWith("/Lobby") ? "Opening lobby…"
        : map.endsWith("/MainMenu") ? "Returning to main menu…" : "Preparing mission…";
    travelActions.hidden = true;
    travel.hidden = false;
    travelTimer = setTimeout(() => { travelActions.hidden = false; }, 30000);
};
if (matchMedia("(any-pointer: coarse)").matches) {
    const viewport = document.querySelector('meta[name="viewport"]');
    if (viewport) viewport.content = "width=device-width,initial-scale=1,viewport-fit=contain";
    const style = document.createElement("style");
    style.textContent = "html #hint { top: auto; bottom: 16px; }";
    document.head.append(style);
}

// Fullscreen the document so the toggle and browser controls stay with the canvas.
if (document.fullscreenEnabled) {
    const style = document.createElement("style");
    style.textContent = `
        #bridge-fullscreen {
            position: fixed; z-index: 10;
            top: calc(4px + env(safe-area-inset-top));
            right: calc(4px + env(safe-area-inset-right));
            width: 36px; height: 36px; padding: 0;
            display: grid; place-items: center; touch-action: manipulation;
            border: 1px solid #a9cbea70; border-radius: 7px;
            background: #0b182de6; color: #e3f4ff;
        }
        #bridge-fullscreen:hover, #bridge-fullscreen:focus-visible {
            color: #76ecff; border-color: currentColor;
        }
        #bridge-fullscreen:active { background: #265478; }
    `;
    document.head.append(style);
    const button = document.createElement("button");
    button.id = "bridge-fullscreen";
    button.type = "button";
    button.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>
    </svg>`;
    function syncFullscreen() {
        const active = !!document.fullscreenElement;
        button.title = active ? "Exit fullscreen" : "Enter fullscreen";
        button.setAttribute("aria-label", button.title);
        button.querySelector("path").setAttribute("d", active
            ? "M3 9H9V3 M15 3V9H21 M21 15H15V21 M9 21V15H3"
            : "M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15");
    }
    document.addEventListener("fullscreenchange", syncFullscreen);
    button.addEventListener("click", async () => {
        try {
            if (document.fullscreenElement) await document.exitFullscreen();
            else await document.documentElement.requestFullscreen();
        } catch (error) {
            console.warn("Fullscreen unavailable", error);
        }
    });
    syncFullscreen();
    document.body.append(button);
}
