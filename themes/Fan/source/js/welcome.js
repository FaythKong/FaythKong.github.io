(function () {
    var screen = document.getElementById('welcome-screen');
    if (!screen) return;

    var navigatingHome = false;
    function showWelcome(onComplete, visibleDuration) {
        screen.hidden = false;
        screen.classList.remove('welcome-screen-fade-out');
        window.setTimeout(function () {
            screen.classList.add('welcome-screen-fade-out');
            window.setTimeout(function () {
                screen.hidden = true;
                if (onComplete) onComplete();
            }, 850);
        }, visibleDuration || 1000);
    }

    var initialWelcomeStarted = false;
    function startInitialWelcome() {
        if (initialWelcomeStarted) return;
        initialWelcomeStarted = true;
        showWelcome(null, 2000);
    }

    if (document.readyState === 'complete') {
        startInitialWelcome();
    } else {
        window.addEventListener('load', startInitialWelcome, { once: true });
        window.setTimeout(startInitialWelcome, 5000);
    }

    document.addEventListener('click', function (event) {
        var homeLink = event.target.closest && event.target.closest('.home-menu-item');
        if (!homeLink || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        if (navigatingHome) return;
        navigatingHome = true;
        showWelcome(function () { window.location.href = homeLink.href; });
    });
}());
