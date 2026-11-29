/**
 * 常驻音乐播放器的展开/收起，收起状态记录在本地，刷新或切换页面后保持。
 */
(function () {
    var STORAGE_KEY = 'fan-music-collapsed';
    var POSITION_KEY = 'fan-music-top';
    var player = document.getElementById('music-player');
    if (!player) {
        return;
    }
    var bar = player.querySelector('.music-player-bar');
    if (!bar) {
        return;
    }

    function setCollapsed(collapsed) {
        player.classList.toggle('collapsed', collapsed);
        bar.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        try {
            localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0');
        } catch (e) {
            // localStorage 不可用时忽略
        }
    }

    function clampTop(top) {
        var reservedHeight = player.classList.contains('collapsed') ? 118 : player.offsetHeight;
        var minTop = Math.min(64, Math.max(0, window.innerHeight - player.offsetHeight));
        var maxTop = Math.max(minTop, window.innerHeight - 40 - reservedHeight);
        return Math.max(minTop, Math.min(top, maxTop));
    }

    try {
        var savedTop = localStorage.getItem(POSITION_KEY);
        player.style.top = (savedTop !== null && !isNaN(parseFloat(savedTop)))
            ? clampTop(parseFloat(savedTop)) + 'px'
            : Math.max(0, Math.round((window.innerHeight - player.offsetHeight) / 2)) + 'px';
    } catch (e) {
        player.style.top = Math.max(0, Math.round((window.innerHeight - player.offsetHeight) / 2)) + 'px';
    }

    try {
        if (localStorage.getItem(STORAGE_KEY) === '1') {
            player.classList.add('collapsed');
            bar.setAttribute('aria-expanded', 'false');
        }
    } catch (e) {
        // localStorage 不可用时忽略
    }
    player.style.top = clampTop(player.getBoundingClientRect().top) + 'px';

    var pointerStart = null;
    var suppressClickUntil = 0;
    bar.addEventListener('pointerdown', function (event) {
        if (event.button !== 0) return;
        pointerStart = { y: event.clientY, top: player.getBoundingClientRect().top, moved: false };
        bar.setPointerCapture(event.pointerId);
    });
    bar.addEventListener('pointermove', function (event) {
        if (!pointerStart) return;
        if (Math.abs(event.clientY - pointerStart.y) > 3) pointerStart.moved = true;
        if (!pointerStart.moved) return;
        var top = clampTop(pointerStart.top + event.clientY - pointerStart.y);
        player.style.top = top + 'px';
        try { localStorage.setItem(POSITION_KEY, String(top)); } catch (e) {}
    });
    bar.addEventListener('pointerup', function () {
        if (!pointerStart) return;
        var moved = pointerStart.moved;
        var wasCollapsed = player.classList.contains('collapsed');
        pointerStart = null;
        if (moved || wasCollapsed) suppressClickUntil = Date.now() + 400;
        if (!moved && wasCollapsed) setCollapsed(false);
    });
    bar.addEventListener('pointercancel', function () { pointerStart = null; });
    bar.addEventListener('click', function (event) {
        if (event.detail === 0) return;
        if (Date.now() < suppressClickUntil) {
            event.preventDefault();
            return;
        }
        if (!player.classList.contains('collapsed')) setCollapsed(true);
    });
    bar.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            setCollapsed(!player.classList.contains('collapsed'));
        }
    });
    window.addEventListener('resize', function () {
        player.style.top = clampTop(player.getBoundingClientRect().top) + 'px';
    });
}());
