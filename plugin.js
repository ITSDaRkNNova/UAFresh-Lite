(function () {
    'use strict';

    function startPlugin() {
        var pluginId = 'pirat_patriot';
        var pluginTitle = 'PiratPatriot';

        // Список сайтів
        var sites = [
            { id: 'uakino', name: 'UAKino', url: 'https://uakino.me' },
            { id: 'uaserials', name: 'UASerials', url: 'https://uaserials.my' },
            { id: 'uaflix', name: 'UAFlix', url: 'https://uaflix.net' },
            { id: 'uafilm', name: 'UAFilm', url: 'https://uafilm.pro' },
            { id: 'eneyida', name: 'Eneyida', url: 'https://eneyida.tv' },
            { id: 'kinotron', name: 'Kinotron', url: 'https://kinotron.tv' },
            { id: 'moviestape', name: 'MoviesTape', url: 'https://moviestape.lat' },
            { id: 'klonua', name: 'KlonUa', url: 'https://klonua.com' },
            { id: 'filmix', name: 'Filmix', url: 'https://filmix.biz' }
        ];

        // ==========================================
        // ЧАСТИНА 1: ЕКРАН ПРОГРАВАННЯ (КОМПОНЕНТ)
        // ==========================================
        function component(object) {
            var scroll = new Lampa.Scroll({ mask: true, over: true });
            var html = $('<div class="online-prestige"></div>');

            this.create = function () {
                this.activity.loader(true);
                var movie = object.movie;

                var header = $('<div style="padding: 1.5em; font-size: 1.4em; font-weight: bold;">' + pluginTitle + ' — пошук: ' + (movie.title || movie.name) + '</div>');
                scroll.append(header);

                var activeCount = 0;

                sites.forEach(function (site) {
                    var isEnabled = Lampa.Storage.get(pluginId + '_enable_' + site.id, true);
                    var mirror = Lampa.Storage.get(pluginId + '_mirror_' + site.id, site.url);
                    var login = Lampa.Storage.get(pluginId + '_login_' + site.id, '');

                    if (isEnabled) {
                        activeCount++;
                        var statusText = login ? 'Акаунт: ' + login : 'Без авторизації';
                        if (site.id === 'filmix' && Lampa.Storage.get(pluginId + '_filmix_ua_filter', true)) {
                            statusText += ' • Фільтр: тільки UA озвучка';
                        }

                        var item = $(
                            '<div class="online-prestige__item selector" style="padding: 1.2em; margin: 0.5em 1.5em; background: rgba(255,255,255,0.08); border-radius: 0.6em;">' +
                                '<div style="font-size: 1.2em; font-weight: bold;">' + site.name + ' <span style="font-size: 0.8em; opacity: 0.6;">(' + mirror + ')</span></div>' +
                                '<div style="font-size: 0.9em; opacity: 0.7; margin-top: 0.3em;">' + statusText + '</div>' +
                            '</div>'
                        );

                        item.on('hover:enter', function () {
                            Lampa.Noty.show(pluginTitle + ': запит на ' + site.name + '... (потрібен парсер)');
                        });

                        scroll.append(item);
                    }
                });

                if (activeCount === 0) {
                    scroll.append($('<div style="padding: 1.5em; opacity: 0.7;">Усі джерела вимкнено в налаштуваннях ' + pluginTitle + '.</div>'));
                }

                html.append(scroll.render());
                this.activity.loader(false);
                this.activity.toggle();
            };

            this.start = function () {
                Lampa.Controller.add('content', {
                    toggle: function () {
                        Lampa.Controller.collectionSet(scroll.render());
                        Lampa.Controller.collectionFocus(false, scroll.render());
                    },
                    left: function () {
                        if (Navigator.canmove('left')) Navigator.move('left');
                        else Lampa.Controller.toggle('menu');
                    },
                    back: function () {
                        Lampa.Activity.backward();
                    }
                });
                Lampa.Controller.toggle('content');
            };

            this.pause = function () {};
            this.stop = function () {};
            this.render = function () { return html; };
            this.destroy = function () {
                scroll.destroy();
                html.remove();
            };
        }

        // Реєструємо екран плагіна
        Lampa.Component.add(pluginId, component);


        // ==========================================
        // ЧАСТИНА 2: ДОДАВАННЯ В МЕНЮ «ДЖЕРЕЛО»
        // ==========================================
        Lampa.Manifest.sources = {
            name: pluginTitle,
            component: pluginId
        };


        // ==========================================
        // ЧАСТИНА 3: МЕНЮ НАЛАШТУВАНЬ
        // ==========================================
        Lampa.SettingsApi.addComponent({
            component: pluginId,
            name: pluginTitle,
            icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>'
        });

        sites.forEach(function (site) {
            Lampa.SettingsApi.addParam({
                component: pluginId,
                param: {
                    name: pluginId + '_enable_' + site.id,
                    type: 'trigger',
                    default: true
                },
                field: {
                    name: site.name,
                    description: 'Шукати на ' + site.url.replace('https://', '')
                }
            });
        });

        Lampa.SettingsApi.addParam({
            component: pluginId,
            param: {
                name: pluginId + '_filmix_ua_filter',
                type: 'trigger',
                default: true
            },
            field: {
                name: 'Filmix: тільки українська озвучка',
                description: 'Фільтрувати результати, залишаючи лише українські студії'
            }
        });

        sites.forEach(function (site) {
            Lampa.SettingsApi.addParam({
                component: pluginId,
                param: { type: 'title' },
                field: { name: site.name + ' — акаунт' }
            });

            Lampa.SettingsApi.addParam({
                component: pluginId,
                param: {
                    name: pluginId + '_auth_' + site.id,
                    type: 'button'
                },
                field: {
                    name: 'Вхід в ' + site.name,
                    description: 'Натисніть, щоб ввести логін та пароль або токен'
                },
                onChange: function () {
                    var current = Lampa.Storage.get(pluginId + '_login_' + site.id, '');
                    Lampa.Input.edit({
                        title: 'Логін / Токен для ' + site.name,
                        value: current,
                        free: true,
                        nosave: true
                    }, function (val) {
                        if (val) {
                            Lampa.Storage.set(pluginId + '_login_' + site.id, val);
                            Lampa.Noty.show('Дані для ' + site.name + ' збережено!');
                        }
                    });
                }
            });
        });

        Lampa.SettingsApi.addParam({
            component: pluginId,
            param: { type: 'title' },
            field: { name: 'Дзеркала сайтів' }
        });

        sites.forEach(function (site) {
            var storageKey = pluginId + '_mirror_' + site.id;

            Lampa.SettingsApi.addParam({
                component: pluginId,
                param: {
                    name: storageKey + '_btn',
                    type: 'button'
                },
                field: {
                    name: 'Адреса ' + site.name,
                    description: 'Дзеркало, якщо основна адреса не відкривається. За замовчуванням: ' + site.url
                },
                onChange: function () {
                    var currentUrl = Lampa.Storage.get(storageKey, site.url);
                    Lampa.Input.edit({
                        title: 'Адреса ' + site.name,
                        value: currentUrl,
                        free: true,
                        nosave: true
                    }, function (newUrl) {
                        if (newUrl) {
                            Lampa.Storage.set(storageKey, newUrl);
                            Lampa.Noty.show('Нову адресу ' + site.name + ' збережено: ' + newUrl);
                        }
                    });
                }
            });
        });
    }

    if (window.appready) {
        startPlugin();
    } else {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') startPlugin();
        });
    }
})();
