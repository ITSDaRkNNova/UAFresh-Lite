(function () {
    'use strict';

    // Назва, ID та SVG-іконка плагіна
    var PLUGIN_ID = 'piratpatirot';
    var PLUGIN_NAME = 'PiratPatirot';

    var PIRATE_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
        // Схрещені кістки на фоні
        '<path d="M4.2 19.8L7.5 16.5M16.5 7.5L19.8 4.2M4.2 4.2L7.5 7.5M16.5 16.5L19.8 19.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
        // Череп + щелепа
        '<path d="M12 2.5C7.9 2.5 5 5.4 5 9.2c0 2.3 1.1 4.3 2.8 5.5v2.3c0 .6.4 1 1 1h6.4c.6 0 1-.4 1-1v-2.3c1.7-1.2 2.8-3.2 2.8-5.5 0-3.8-2.9-6.7-7-6.7z" opacity="0.2"/>' +
        '<path d="M12 2.5C7.9 2.5 5 5.4 5 9.2c0 2.2 1 4.1 2.6 5.4V17c0 .8.7 1.5 1.5 1.5h5.8c.8 0 1.5-.7 1.5-1.5v-2.4c1.6-1.3 2.6-3.2 2.6-5.4 0-3.8-2.9-6.7-7-6.7zm0 1.8c3 0 5.2 2.1 5.2 4.9 0 1.7-.8 3.2-2.1 4.1l-.5.4V17h-5.2v-3.3l-.5-.4c-1.3-.9-2.1-2.4-2.1-4.1 0-2.8 2.2-4.9 5.2-4.9z"/>' +
        // Бандана
        '<path d="M5.4 7.8c2-.9 4.2-1.3 6.6-1.3s4.6.4 6.6 1.3l.6-1.6C17 5.2 14.6 4.6 12 4.6s-5 .6-7.2 1.6l.6 1.6z"/>' +
        // Пов'язка на ліве око
        '<line x1="6.2" y1="8.8" x2="17.8" y2="12.2" stroke="currentColor" stroke-width="1.2"/>' +
        '<circle cx="9.2" cy="10.4" r="1.8"/>' +
        // Права очниця
        '<circle cx="14.8" cy="10.4" r="1.6" fill="none" stroke="currentColor" stroke-width="1.3"/>' +
        // Ніс та зуби
        '<path d="M12 12.2l-1 1.6h2l-1-1.6z"/>' +
        '<line x1="10.3" y1="15.2" x2="10.3" y2="17.2" stroke="currentColor" stroke-width="1.1"/>' +
        '<line x1="12" y1="15.2" x2="12" y2="17.2" stroke="currentColor" stroke-width="1.1"/>' +
        '<line x1="13.7" y1="15.2" x2="13.7" y2="17.2" stroke="currentColor" stroke-width="1.1"/>' +
        '</svg>';

    // Список кінотеатрів і базові дзеркала
    var SOURCES = [
        { id: 'uakino', name: 'UAKino', mirror: 'https://uakino.me' },
        { id: 'uaserials', name: 'UASerials', mirror: 'https://uaserials.pro' },
        { id: 'uaflix', name: 'UAFlix', mirror: 'https://uaflix.net' },
        { id: 'eneyida', name: 'Eneyida', mirror: 'https://eneyida.tv' },
        { id: 'kinotron', name: 'Kinotron', mirror: 'https://kinotron.top' },
        { id: 'klonua', name: 'KlonUA', mirror: 'https://klonua.com' },
        { id: 'moviestape', name: 'MoviesTape', mirror: 'https://moviestape.lat' },
        { id: 'filmix', name: 'Filmix (UA)', mirror: 'https://filmix.my' }
    ];

    // Ініціалізація стандартних значень у сховищі Lampa
    function initStorage() {
        SOURCES.forEach(function (src) {
            if (!Lampa.Storage.get(PLUGIN_ID + '_mirror_' + src.id)) {
                Lampa.Storage.set(PLUGIN_ID + '_mirror_' + src.id, src.mirror);
            }
        });
    }

    // 1. ДОДАЄМО НАЛАШТУВАННЯ (Дзеркала, Логін, Пароль)
    function registerSettings() {
        Lampa.SettingsApi.addComponent({
            component: PLUGIN_ID,
            name: PLUGIN_NAME,
            icon: PIRATE_SVG
        });

        SOURCES.forEach(function (src) {
            // Заголовок для кожного сайту
            Lampa.SettingsApi.addParam({
                component: PLUGIN_ID,
                param: {
                    name: PLUGIN_ID + '_title_' + src.id,
                    type: 'title'
                },
                field: {
                    name: src.name
                }
            });

            // Заміна дзеркала
            Lampa.SettingsApi.addParam({
                component: PLUGIN_ID,
                param: {
                    name: PLUGIN_ID + '_mirror_' + src.id,
                    type: 'input',
                    values: '',
                    default: src.mirror
                },
                field: {
                    name: 'Дзеркало (' + src.name + ')',
                    description: 'Вкажіть актуальний домен, наприклад https://uaserials.com'
                }
            });

            // Логін
            Lampa.SettingsApi.addParam({
                component: PLUGIN_ID,
                param: {
                    name: PLUGIN_ID + '_login_' + src.id,
                    type: 'input',
                    values: '',
                    default: ''
                },
                field: {
                    name: 'Логін',
                    description: 'Логін для авторизації на ' + src.name
                }
            });

            // Пароль
            Lampa.SettingsApi.addParam({
                component: PLUGIN_ID,
                param: {
                    name: PLUGIN_ID + '_pass_' + src.id,
                    type: 'input',
                    values: '',
                    default: ''
                },
                field: {
                    name: 'Пароль',
                    description: 'Пароль для авторизації на ' + src.name
                }
            });
        });
    }

    // 2. КОМПОНЕНТ З ФІЛЬТРАМИ (Кінотеатр, Сезон, Озвучка)
    function registerComponent() {
        Lampa.Component.add(PLUGIN_ID, function (object) {
            var network = new Lampa.Reguest();
            var scroll = new Lampa.Scroll({ mask: true, over: true });
            var files = new Lampa.Explorer(object);
            var filter = new Lampa.Filter(object);

            var currentSource = SOURCES[0].id;
            var currentSeason = '1 сезон';
            var currentVoice = 'Не обрано';

            var movie = object.movie;

            // Тестові дані (сюди підставиш результат парсингу)
            var mockData = {
                seasons: ['1 сезон', '2 сезон'],
                voices: ['DniproFilm', 'Цікава Ідея', 'НеЗупиняйПродакшн', 'Оригінал'],
                episodes: [
                    { title: 'Серія 1', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' },
                    { title: 'Серія 2', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4' }
                ]
            };

            this.create = function () {
                var _this = this;
                this.activity.loader(true);

                // Налаштовуємо фільтри
                filter.onSearch = function (value) {
                    Lampa.Activity.replace({
                        search: value,
                        clarification: true
                    });
                };

                filter.onSelect = function (type, a, b) {
                    if (type === 'filter') {
                        if (a.stype === 'source') {
                            currentSource = a.value;
                            _this.loadSource(currentSource);
                        } else if (a.stype === 'season') {
                            currentSeason = a.value;
                            _this.renderEpisodes();
                        } else if (a.stype === 'voice') {
                            currentVoice = a.value;
                            _this.renderEpisodes();
                        }
                    }
                };

                this.updateFilterUI();
                this.loadSource(currentSource);

                return this.render();
            };

            // Оновлення кнопок фільтрів
            this.updateFilterUI = function () {
                var sourceObj = SOURCES.find(function (s) { return s.id === currentSource; });
                var filterItems = [
                    {
                        title: 'Джерело',
                        subtitle: sourceObj.name,
                        stype: 'source',
                        items: SOURCES.map(function (s) {
                            return {
                                title: s.name,
                                value: s.id,
                                selected: s.id === currentSource
                            };
                        })
                    },
                    {
                        title: 'Сезон',
                        subtitle: currentSeason,
                        stype: 'season',
                        items: mockData.seasons.map(function (s) {
                            return {
                                title: s,
                                value: s,
                                selected: s === currentSeason
                            };
                        })
                    },
                    {
                        title: 'Озвучка',
                        subtitle: currentVoice,
                        stype: 'voice',
                        items: mockData.voices.map(function (v) {
                            return {
                                title: v,
                                value: v,
                                selected: v === currentVoice
                            };
                        })
                    }
                ];

                filter.set('filter', filterItems);
                filter.chosen('filter', [
                    'Джерело: ' + sourceObj.name,
                    'Озвучка: ' + currentVoice
                ]);
            };

            // Завантаження даних із вибраного кінотеатру
            this.loadSource = function (sourceId) {
                var _this = this;
                this.activity.loader(true);

                var mirror = Lampa.Storage.get(PLUGIN_ID + '_mirror_' + sourceId);
                var login = Lampa.Storage.get(PLUGIN_ID + '_login_' + sourceId);
                var pass = Lampa.Storage.get(PLUGIN_ID + '_pass_' + sourceId);

                console.log('[PiratPatirot] Запит до:', mirror, '| Логін:', login, '| Фільм:', movie.title);

                // Тут буде реальний запит через network.silent(url, ...)
                setTimeout(function () {
                    currentVoice = mockData.voices[0];
                    currentSeason = mockData.seasons[0];
                    _this.updateFilterUI();
                    _this.renderEpisodes();
                    _this.activity.loader(false);
                }, 400);
            };

            // Малюємо список серій / фільму
            this.renderEpisodes = function () {
                scroll.clear();
                var container = $('<div class="online-prestige-folder"></div>');

                mockData.episodes.forEach(function (ep) {
                    var item = $(
                        '<div class="online-prestige selector" style="padding: 1.2em; margin-bottom: 0.5em; background: rgba(255,255,255,0.08); border-radius: 0.5em;">' +
                            '<div class="online-prestige__title" style="font-size: 1.2em; font-weight: bold;">' + movie.title + ' — ' + ep.title + '</div>' +
                            '<div class="online-prestige__info" style="font-size: 0.9em; opacity: 0.7; margin-top: 0.3em;">' +
                                currentSeason + ' • Студія: ' + currentVoice + ' • Джерело: ' + currentSource.toUpperCase() +
                            '</div>' +
                        '</div>'
                    );

                    item.on('hover:enter', function () {
                        Lampa.Player.play({
                            title: movie.title + ' (' + ep.title + ')',
                            url: ep.url
                        });
                    });

                    container.append(item);
                });

                scroll.append(container);
                this.activity.toggle();
            };

            this.start = function () {
                Lampa.Controller.add('content', {
                    toggle: function () {
                        Lampa.Controller.collectionSet(scroll.render(), files.render());
                        Lampa.Controller.collectionFocus(false, scroll.render());
                    },
                    up: function () {
                        if (Navigator.canmove('up')) Navigator.move('up');
                        else Lampa.Controller.toggle('head');
                    },
                    down: function () {
                        Navigator.move('down');
                    },
                    right: function () {
                        Navigator.move('right');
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

            this.render = function () {
                files.appendFiles(scroll.render());
                files.appendHead(filter.render());
                return files.render();
            };

            this.destroy = function () {
                network.clear();
                files.destroy();
                scroll.destroy();
            };
        });
    }

    // 3. ДОДАЄМО КНОПКУ «PiratPatirot» В ДЖЕРЕЛА (на сторінці фільму)
    function registerButton() {
        Lampa.Listener.follow('full', function (e) {
            if (e.type === 'complite') {
                var btn = $(
                    '<div class="full-start__button selector view--' + PLUGIN_ID + '" data-subtitle="' + PLUGIN_NAME + '">' +
                        '<div style="width: 1.5em; height: 1.5em; display: flex; align-items: center; justify-content: center;">' + PIRATE_SVG + '</div>' +
                        '<span>' + PLUGIN_NAME + '</span>' +
                    '</div>'
                );

                btn.on('hover:enter', function () {
                    Lampa.Activity.push({
                        url: '',
                        title: PLUGIN_NAME,
                        component: PLUGIN_ID,
                        movie: e.data.movie,
                        page: 1
                    });
                });

                // Вставляємо кнопку в блок кнопок перегляду ("Джерела")
                e.object.activity.render().find('.view--torrent').after(btn);
            }
        });
    }

    function startPlugin() {
        if (window['plugin_' + PLUGIN_ID + '_ready']) return;
        window['plugin_' + PLUGIN_ID + '_ready'] = true;

        initStorage();
        registerSettings();
        registerComponent();
        registerButton();
    }

    if (window.appready) {
        startPlugin();
    } else {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') startPlugin();
        });
    }
})();
