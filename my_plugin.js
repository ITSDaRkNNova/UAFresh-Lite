(function () {
  'use strict';

  // Захист від повторного запуску
  if (window.my_plugin_ready) return;
  window.my_plugin_ready = true;

  // Екран плагіна
  function Component(object) {
    var scroll = new Lampa.Scroll({ mask: true, over: true });
    var html = $('<div></div>');
    var body = $('<div class="category-full"></div>');
    var last;

    this.create = function () {
      ['Перший пункт', 'Другий пункт', 'Третій пункт'].forEach(function (title) {
        var item = $('<div class="simple-button selector"></div>').text(title);

        item.on('hover:focus', function () {
          last = item[0];
          scroll.update(item, true);
        });
        item.on('hover:enter', function () {
          Lampa.Noty.show('Обрано: ' + title);
        });

        body.append(item);
      });

      scroll.append(body);
      html.append(scroll.render());
      return this.render();
    };

    // Керування з пульта та клавіатури
    this.start = function () {
      Lampa.Controller.add('content', {
        toggle: function () {
          Lampa.Controller.collectionSet(scroll.render());
          Lampa.Controller.collectionFocus(last || false, scroll.render());
        },
        left: function () {
          if (Navigator.canmove('left')) Navigator.move('left');
          else Lampa.Controller.toggle('menu');
        },
        right: function () { Navigator.move('right'); },
        up: function () {
          if (Navigator.canmove('up')) Navigator.move('up');
          else Lampa.Controller.toggle('head');
        },
        down: function () { Navigator.move('down'); },
        back: function () { Lampa.Activity.backward(); }
      });
      Lampa.Controller.toggle('content');
    };

    this.render = function () { return html; };
    this.pause = function () {};
    this.stop = function () {};
    this.destroy = function () {
      scroll.destroy();
      html.remove();
    };
  }

  // Реєстрація екрана та кнопка в меню
  function init() {
    Lampa.Component.add('my_plugin', Component);

    var button = $(
      '<li class="menu__item selector">' +
        '<div class="menu__ico">★</div>' +
        '<div class="menu__text">Мій плагін</div>' +
      '</li>'
    );

    button.on('hover:enter', function () {
      Lampa.Activity.push({
        url: '',
        title: 'Мій плагін',
        component: 'my_plugin',
        page: 1
      });
    });

    $('.menu .menu__list').eq(0).append(button);
  }

  // Чекаємо, поки Lampa завантажиться
  if (window.appready) init();
  else {
    Lampa.Listener.follow('app', function (e) {
      if (e.type === 'ready') init();
    });
  }
})();
