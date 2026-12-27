(function () {
    'use strict';

    function startPlugin() {
        // Показуємо повідомлення на екрані Lampa
        Lampa.Noty.show('Ура! Мій перший власний плагін працює!');
    }

    // Чекаємо, поки Lampa повністю завантажиться
    if (window.appready) {
        startPlugin();
    } else {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') startPlugin();
        });
    }
})();
