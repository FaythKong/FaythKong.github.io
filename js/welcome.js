(function () {
    var screen = document.getElementById('welcome-screen');
    if (!screen) return;

    var welcomeActive = true;
    var dismissing = false;
    var dismissFallback = null;

    function showWelcome() {
        welcomeActive = true;
        dismissing = false;
        if (dismissFallback) {
            window.clearTimeout(dismissFallback);
            dismissFallback = null;
        }
        screen.hidden = false;
        screen.classList.remove('welcome-screen-fade-out');
    }

    function dismissWelcome() {
        if (!welcomeActive || dismissing) return;
        dismissing = true;
        screen.classList.add('welcome-screen-fade-out');

        function finishDismissal() {
            screen.removeEventListener('transitionend', onTransitionEnd);
            if (dismissFallback) {
                window.clearTimeout(dismissFallback);
                dismissFallback = null;
            }
            screen.hidden = true;
            screen.classList.remove('welcome-screen-fade-out');
            welcomeActive = false;
            dismissing = false;
        }

        function onTransitionEnd(event) {
            if (event.target === screen && event.propertyName === 'opacity') {
                finishDismissal();
            }
        }

        screen.addEventListener('transitionend', onTransitionEnd);
        dismissFallback = window.setTimeout(finishDismissal, 1000);
    }

    // The initial welcome screen stays visible until the visitor interacts.
    showWelcome();
    document.addEventListener('pointerdown', dismissWelcome);
    document.addEventListener('keydown', dismissWelcome);

    document.addEventListener('click', function (event) {
        var homeLink = event.target.closest && event.target.closest('.home-menu-item');
        if (!homeLink || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
        // PJAX navigates underneath the overlay so the music iframe keeps playing.
        showWelcome();
    });
}());
