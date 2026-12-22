// Print the same coordinates and GL snapshot that were visible on screen.
// Paper can change the container width before ResizeObserver runs.
export function observeBoardSize(board, updateBounds) {
    const host = board.containerObj, svg = board.renderer.svgRoot;
    const print = matchMedia('print');
    function fit() {
        const w = board.canvasWidth, h = board.canvasHeight;
        svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        // WebKit resolves percentage sizes inside a printed foreignObject
        // against the paper layout. Keep its dimensions in SVG coordinates.
        svg.style.setProperty('--board-w', w + 'px');
        svg.style.setProperty('--board-h', h + 'px');
    }
    fit();
    const observer = new ResizeObserver(() => {
        const w = host.clientWidth, h = host.clientHeight;
        if (print.matches || !w || !h || (board.canvasWidth === w && board.canvasHeight === h)) return;
        board.renderer.resize(w, h);
        updateBounds();
        fit();
    });
    observer.observe(host);
    return observer;
}
