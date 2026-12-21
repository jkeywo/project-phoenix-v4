// The bridge panels reflow in either orientation.
document.documentElement.classList.add("any-orientation");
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
