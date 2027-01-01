(function () {
    'use strict';

    var PLUGIN_ID = 'piratpatirot';
    var PLUGIN_NAME = 'PiratPatirot';

    var PIRATE_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M4.2 19.8L7.5 16.5M16.5 7.5L19.8 4.2M4.2 4.2L7.5 7.5M16.5 16.5L19.8 19.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M12 2.5C7.9 2.5 5 5.4 5 9.2c0 2.3 1.1 4.3 2.8 5.5v2.3c0 .6.4 1 1 1h6.4c.6 0 1-.4 1-1v-2.3c1.7-1.2 2.8-3.2 2.8-5.5 0-3.8-2.9-6.7-7-6.7z" opacity="0.2"/>' +
        '<path d="M12 2.5C7.9 2.5 5 5.4 5 9.2c0 2.2 1 4.1 2.6 5.4V17c0 .8.7 1.5 1.5 1.5h5.8c.8 0 1.5-.7 1.5-1.5v-2.4c1.6-1.3 2.6-3.2 2.6-5.4 0-3.8-2.9-6.7-7-6.7zm0 1.8c3 0 5.2 2.1 5.2 4.9 0 1.7-.8 3.2-2.1 4.1l-.5.4V17h-5.2v-3.3l-.5-.4c-1.3-.9-2.1-2.4-2.1-4.1 0-2.8 2.2-4.9 5.2-4.9z"/>' +
        '<path d="M5.4 7.8c2-.9 4.2-1.3 6.6-1.3s4.6.4 6.6 1.3l.6-1.6C17 5.2 14.6 4.6 12 4.6s-5 .6-7.2 1.6l.6 1.6z"/>' +
        '<line x1="6.2" y1="8.8" x2="17.8" y2="12.2" stroke="currentColor" stroke-width="1.2"/>' +
        '<circle cx="9.2" cy="10.4" r="1.8"/>' +
        '<circle cx="14.8" cy="10.4" r="1.6" fill="none" stroke="currentColor" stroke-width="1.3"/>' +
        '<path d="M12 12.2l-1 1.6h2l-1-1.6z"/>' +
        '<line x1="10.3" y1="15.2" x2="10.3" y2="17.2" stroke="currentColor" stroke-width="1.1"/>' +
        '<line x1="12" y1="15.2" x2="12" y2="17.2" stroke="currentColor" stroke-width="1.1"/>' +
        '<line x1="13.7" y1="15.2" x2="13.7" y2="17.2" stroke="currentColor" stroke-width="1.1"/>' +
        '</svg>';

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

    function notify(msg) {
        try {
            if (window.Lampa && Lampa.Noty) Lampa.Noty.show(PLUGIN_NAME + ': ' + msg);
        } catch (e) {}
    }

    function getSource(id) {
        for (var i = 0; i < SOURCES.length; i++) {
            if (SOURCES[i].id === id) return SOURCES[i];
        }
        return SOURCES[0];
    }

    function getMovieKey(movie) {
        if (!movie) return 'unknown';
        return String(movie.id || movie.imdb_id || movie.title || movie.name || 'unknown');
    }

    function detectKind(movie) {
        if (!movie) return 'movie';
        if (movie.first_air_date || movie.number_of_seasons || movie.name) {
            var genres = movie.genres || [];
            for (var i = 0; i < genres.length; i++) {
                if ((genres[i].name || '').toLowerCase().indexOf('анімац') !== -1 || genres[i].id === 16) {
                    return 'cartoon';
                }
            }
            return 'series';
        }
        return 'movie';
    }

    // Очікуваний формат відповіді БД сайту (або проксі):
    // {
    //   meta: { kind: "series"|"cartoon"|"movie", year: 2025, rating: "8.4", note: "Повний сезон" },
    //   availability: {
    //     uakino: { available: true, url: "/film/...", seasons: [1, 2], voices: { "1": ["DniproFilm"], "2": ["Цікава Ідея"] } },
    //     uaserials: { available: true, url: "/...", seasons: [1], voices: { "1": ["НеЗупиняйПродакшн"] } }
    //   },
    //   episodes: [
    //     { source: "uakino", season: 1, voice: "DniproFilm", episode: 1, title: "Серія 1", quality: "1080p", url: "https://..." }
    //   ]
    // }
    function buildFallbackDb(movie) {
        var kind = detectKind(movie);
        var title = (movie && (movie.title || movie.name)) || 'Тайтл';
        var demoVideo = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

        return {
            meta: {
                kind: kind,
                year: (movie && (movie.release_date || movie.first_air_date || '')).slice(0, 4) || '—',
                rating: movie && movie.vote_average ? Number(movie.vote_average).toFixed(1) : '—',
                note: 'Демо-запис БД (вкажіть URL бази в налаштуваннях)'
            },
            availability: {
                uakino: {
                    available: true,
                    seasons: kind === 'movie' ? [0] : [1, 2],
                    voices: kind === 'movie'
                        ? { '0': ['Цікава Ідея', '1+1'] }
                        : { '1': ['DniproFilm', 'Цікава Ідея'], '2': ['НеЗупиняйПродакшн'] }
                },
                uaserials: {
                    available: kind !== 'movie',
                    seasons: [1],
                    voices: { '1': ['НеЗупиняйПродакшн', 'Оригінал'] }
                },
                eneyida: {
                    available: kind === 'cartoon' || kind === 'series',
                    seasons: [1],
                    voices: { '1': ['УкрДубль'] }
                }
            },
            episodes: kind === 'movie'
                ? [
                    { source: 'uakino', season: 0, voice: 'Цікава Ідея', episode: 1, title: title + ' (Повна версія)', quality: 'FHD', url: demoVideo },
                    { source: 'uakino', season: 0, voice: '1+1', episode: 1, title: title + ' (ТБ-версія)', quality: 'HD', url: demoVideo }
                ]
                : [
                    { source: 'uakino', season: 1, voice: 'DniproFilm', episode: 1, title: 'Серія 1', quality: '1080p', url: demoVideo },
                    { source: 'uakino', season: 1, voice: 'DniproFilm', episode: 2, title: 'Серія 2', quality: '1080p', url: demoVideo },
                    { source: 'uakino', season: 1, voice: 'Цікава Ідея', episode: 1, title: 'Серія 1', quality: '1080p', url: demoVideo },
                    { source: 'uakino', season: 2, voice: 'НеЗупиняйПродакшн', episode: 1, title: 'Серія 1', quality: '1080p', url: demoVideo },
                    { source: 'uaserials', season: 1, voice: 'НеЗупиняйПродакшн', episode: 1, title: 'Серія 1', quality: '1080p', url: demoVideo },
                    { source: 'eneyida', season: 1, voice: 'УкрДубль', episode: 1, title: 'Серія 1', quality: 'WEB-DL', url: demoVideo }
                ]
        };
    }

    function initStorage() {
        if (!window.Lampa || !Lampa.Storage) return;
        SOURCES.forEach(function (src) {
            var key = PLUGIN_ID + '_mirror_' + src.id;
            if (!Lampa.Storage.get(key)) Lampa.Storage.set(key, src.mirror);
        });
        if (!Lampa.Storage.get(PLUGIN_ID + '_db_url')) {
            Lampa.Storage.set(PLUGIN_ID + '_db_url', '');
        }
    }

    function registerSettings() {
        if (!window.Lampa || !Lampa.SettingsApi) return;

        Lampa.SettingsApi.addComponent({
            component: PLUGIN_ID,
            name: PLUGIN_NAME,
            icon: PIRATE_SVG
        });

        Lampa.SettingsApi.addParam({
            component: PLUGIN_ID,
            param: { name: PLUGIN_ID + '_db_url', type: 'input', values: '', default: '' },
            field: {
                name: 'База даних / API сайту',
                description: 'URL JSON-ендпоінта з наявністю, сезонами, студіями та серіями'
            }
        });

        SOURCES.forEach(function (src) {
            Lampa.SettingsApi.addParam({
                component: PLUGIN_ID,
                param: { name: PLUGIN_ID + '_title_' + src.id, type: 'title' },
                field: { name: src.name }
            });
            Lampa.SettingsApi.addParam({
                component: PLUGIN_ID,
                param: { name: PLUGIN_ID + '_mirror_' + src.id, type: 'input', values: '', default: src.mirror },
                field: { name: 'Дзеркало (' + src.name + ')', description: 'Наприклад https://uaserials.com' }
            });
            Lampa.SettingsApi.addParam({
                component: PLUGIN_ID,
                param: { name: PLUGIN_ID + '_login_' + src.id, type: 'input', values: '', default: '' },
                field: { name: 'Логін', description: 'Логін для ' + src.name }
            });
            Lampa.SettingsApi.addParam({
                component: PLUGIN_ID,
                param: { name: PLUGIN_ID + '_pass_' + src.id, type: 'input', values: '', default: '' },
                field: { name: 'Пароль', description: 'Пароль для ' + src.name }
            });
        });
    }

    function registerComponent() {
        if (!window.Lampa || !Lampa.Component) return;

        Lampa.Component.add(PLUGIN_ID, function (object) {
            var network = new Lampa.Reguest();
            var scroll = new Lampa.Scroll({ mask: true, over: true });
            var files = new Lampa.Explorer(object);
            var filter = new Lampa.Filter(object);

            var movie = (object && object.movie) ? object.movie : { title: 'Тайтл' };
            var movieKey = getMovieKey(movie);
            var stateKey = PLUGIN_ID + '_state_' + movieKey;

            var db = null;
            var currentSource = null;
            var currentSeason = null;
            var currentVoice = null;
            var lastEpisodeNum = null;

            function saveState() {
                Lampa.Storage.set(stateKey, {
                    source: currentSource,
                    season: currentSeason,
                    voice: currentVoice,
                    episode: lastEpisodeNum
                });
            }

            function getAvailableSources() {
                var avail = (db && db.availability) || {};
                var list = SOURCES.filter(function (s) {
                    return avail[s.id] && avail[s.id].available;
                });
                return list.length ? list : SOURCES;
            }

            function getSeasonsForSource(sourceId) {
                var info = db && db.availability && db.availability[sourceId];
                if (info && Array.isArray(info.seasons) && info.seasons.length) return info.seasons;
                return [1];
            }

            function getVoicesForSeason(sourceId, season) {
                var info = db && db.availability && db.availability[sourceId];
                var voicesMap = info && info.voices;
                if (voicesMap && Array.isArray(voicesMap[String(season)]) && voicesMap[String(season)].length) {
                    return voicesMap[String(season)];
                }
                var found = [];
                (db && db.episodes || []).forEach(function (ep) {
                    if (ep.source === sourceId && String(ep.season) === String(season) && found.indexOf(ep.voice) === -1) {
                        found.push(ep.voice);
                    }
                });
                return found.length ? found : ['Оригінал'];
            }

            function reconcileSelection(preferSource) {
                var saved = Lampa.Storage.get(stateKey) || {};
                var availableSources = getAvailableSources();
                var sourceIds = availableSources.map(function (s) { return s.id; });

                var targetSource = preferSource || saved.source;
                if (!targetSource || sourceIds.indexOf(targetSource) === -1) {
                    targetSource = availableSources[0].id;
                    if (preferSource && preferSource !== targetSource) {
                        notify(getSource(preferSource).name + ' не має цього тайтла — перемкнуто на ' + getSource(targetSource).name);
                    }
                }
                currentSource = targetSource;

                var seasons = getSeasonsForSource(currentSource);
                var targetSeason = (saved.source === currentSource && saved.season !== undefined) ? saved.season : seasons[0];
                if (seasons.indexOf(targetSeason) === -1) targetSeason = seasons[0];
                currentSeason = targetSeason;

                var voices = getVoicesForSeason(currentSource, currentSeason);
                var targetVoice = (saved.source === currentSource && String(saved.season) === String(currentSeason) && saved.voice) ? saved.voice : voices[0];
                if (voices.indexOf(targetVoice) === -1) targetVoice = voices[0];
                currentVoice = targetVoice;

                lastEpisodeNum = saved.episode || null;
                saveState();
            }

            this.create = function () {
                var _this = this;
                this.activity.loader(true);

                filter.onSelect = function (type, a) {
                    if (type !== 'filter' || !a) return;

                    if (a.stype === 'source') {
                        reconcileSelection(a.value);
                    } else if (a.stype === 'season') {
                        currentSeason = a.value;
                        var voices = getVoicesForSeason(currentSource, currentSeason);
                        if (voices.indexOf(currentVoice) === -1) currentVoice = voices[0];
                        saveState();
                    } else if (a.stype === 'voice') {
                        currentVoice = a.value;
                        saveState();
                    }

                    _this.updateFilterUI();
                    _this.renderEpisodes();
                };

                this.loadDatabase(function (loadedDb) {
                    db = loadedDb;
                    reconcileSelection(null);
                    _this.updateFilterUI();
                    _this.renderEpisodes();
                    _this.activity.loader(false);
                });

                return this.render();
            };

            this.loadDatabase = function (done) {
                var dbUrl = (Lampa.Storage.get(PLUGIN_ID + '_db_url') || '').trim();
                if (!dbUrl) {
                    done(buildFallbackDb(movie));
                    return;
                }

                var sep = dbUrl.indexOf('?') === -1 ? '?' : '&';
                var query = dbUrl + sep +
                    'title=' + encodeURIComponent(movie.title || movie.name || '') +
                    '&tmdb_id=' + encodeURIComponent(movie.id || '') +
                    '&imdb_id=' + encodeURIComponent(movie.imdb_id || '') +
                    '&kind=' + encodeURIComponent(detectKind(movie));

                network.silent(
                    query,
                    function (data) {
                        if (data && (data.episodes || data.availability)) {
                            done(data);
                        } else {
                            notify('БД повернула порожній формат — використано демо-дані');
                            done(buildFallbackDb(movie));
                        }
                    },
                    function () {
                        notify('Не вдалося завантажити БД — перевірте URL або CORS');
                        done(buildFallbackDb(movie));
                    }
                );
            };

            this.updateFilterUI = function () {
                var availableSources = getAvailableSources();
                var seasons = getSeasonsForSource(currentSource);
                var voices = getVoicesForSeason(currentSource, currentSeason);

                var filterItems = [
                    {
                        title: 'Кінотеатр',
                        subtitle: getSource(currentSource).name,
                        stype: 'source',
                        items: availableSources.map(function (s) {
                            return { title: s.name, value: s.id, selected: s.id === currentSource };
                        })
                    },
                    {
                        title: 'Сезон',
                        subtitle: currentSeason === 0 ? 'Фільм' : (currentSeason + ' сезон'),
                        stype: 'season',
                        items: seasons.map(function (sn) {
                            return {
                                title: sn === 0 ? 'Повна версія' : (sn + ' сезон'),
                                value: sn,
                                selected: String(sn) === String(currentSeason)
                            };
                        })
                    },
                    {
                        title: 'Студія озвучки',
                        subtitle: currentVoice,
                        stype: 'voice',
                        items: voices.map(function (v) {
                            return { title: v, value: v, selected: v === currentVoice };
                        })
                    }
                ];

                filter.set('filter', filterItems);
                filter.chosen('filter', [
                    getSource(currentSource).name,
                    currentSeason === 0 ? 'Фільм' : ('Сезон ' + currentSeason),
                    currentVoice
                ]);
            };

            this.renderEpisodes = function () {
                scroll.clear();
                var container = $('<div class="online-prestige-folder"></div>');
                var titleBase = movie.title || movie.name || 'Тайтл';
                var meta = (db && db.meta) || {};
                var mirror = Lampa.Storage.get(PLUGIN_ID + '_mirror_' + currentSource) || getSource(currentSource).mirror;

                var header = $(
                    '<div style="padding: 0.8em 1.2em; margin-bottom: 0.8em; background: rgba(255,255,255,0.04); border-radius: 0.5em; font-size: 0.9em; opacity: 0.85;">' +
                        'Тип: <b>' + (meta.kind || detectKind(movie)) + '</b> • ' +
                        'Рік: <b>' + (meta.year || '—') + '</b> • ' +
                        'Рейтинг: <b>' + (meta.rating || '—') + '</b> • ' +
                        'Дзеркало: <b>' + mirror + '</b>' +
                        (meta.note ? '<div style="margin-top:0.25em; opacity:0.75;">' + meta.note + '</div>' : '') +
                    '</div>'
                );
                container.append(header);

                var list = (db && db.episodes || []).filter(function (ep) {
                    return ep.source === currentSource &&
                        String(ep.season) === String(currentSeason) &&
                        ep.voice === currentVoice;
                });

                if (!list.length) {
                    container.append('<div style="padding:1.2em; opacity:0.7;">Для цієї комбінації в базі немає серій.</div>');
                } else {
                    list.forEach(function (ep) {
                        var isLast = lastEpisodeNum !== null && String(ep.episode) === String(lastEpisodeNum);
                        var item = $(
                            '<div class="online-prestige selector" style="padding: 1.2em; margin-bottom: 0.5em; background: rgba(255,255,255,' + (isLast ? '0.16' : '0.08') + '); border-radius: 0.5em;">' +
                                '<div class="online-prestige__title" style="font-size: 1.2em; font-weight: bold;">' +
                                    titleBase + ' — ' + (ep.title || ('Серія ' + ep.episode)) +
                                    (isLast ? ' <span style="opacity:0.75; font-size:0.85em;">(остання)</span>' : '') +
                                '</div>' +
                                '<div class="online-prestige__info" style="font-size: 0.9em; opacity: 0.7; margin-top: 0.3em;">' +
                                    getSource(currentSource).name + ' • ' +
                                    (currentSeason === 0 ? 'Фільм' : ('Сезон ' + currentSeason)) + ' • ' +
                                    'Студія: ' + currentVoice +
                                    (ep.quality ? ' • ' + ep.quality : '') +
                                '</div>' +
                            '</div>'
                        );

                        item.on('hover:enter', function () {
                            lastEpisodeNum = ep.episode;
                            saveState();
                            Lampa.Player.play({
                                title: titleBase + ' (' + (ep.title || ('Серія ' + ep.episode)) + ')',
                                url: ep.url
                            });
                        });

                        container.append(item);
                    });
                }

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

    function registerButton() {
        if (!window.Lampa || !Lampa.Listener) return;

        Lampa.Listener.follow('full', function (e) {
            try {
                if (e.type !== 'complite' || !e.object || !e.object.activity) return;

                var root = e.object.activity.render();
                if (!root || root.find('.view--' + PLUGIN_ID).length) return;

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
                        movie: e.data ? e.data.movie : null,
                        page: 1
                    });
                });

                var anchor = root.find('.view--torrent, .buttons--container .full-start__button').last();
                if (anchor.length) anchor.after(btn);
            } catch (err) {
                notify('помилка кнопки: ' + (err && err.message ? err.message : err));
            }
        });
    }

    function startPlugin() {
        try {
            if (window['plugin_' + PLUGIN_ID + '_ready']) return;
            window['plugin_' + PLUGIN_ID + '_ready'] = true;

            initStorage();
            registerSettings();
            registerComponent();
            registerButton();
        } catch (err) {
            notify('помилка старту: ' + (err && err.message ? err.message : err));
        }
    }

    if (window.appready) {
        startPlugin();
    } else if (window.Lampa && Lampa.Listener) {
        Lampa.Listener.follow('app', function (e) {
            if (e.type === 'ready') startPlugin();
        });
    }
})();
