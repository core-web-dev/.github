# Как показать шесть вариантов лампы без 3D-движка на странице

[Сравнить отделку на сайте CoreWeb](https://coreweb.studio/ru/services/3d-animation?utm_source=github&utm_medium=referral&utm_campaign=coreweb_referrals_2026&utm_content=cw_lens) · [Try the demo in English](https://coreweb.studio/services/3d-animation?utm_source=github&utm_medium=referral&utm_campaign=coreweb_referrals_2026&utm_content=cw_lens)

| Основание | Терракота | Хвоя | Сливочный |
| --- | --- | --- | --- |
| Орех | ![Терракота и орех](oxide-walnut.webp) | ![Хвоя и орех](pine-walnut.webp) | ![Сливочный и орех](cream-walnut.webp) |
| Светлый камень | ![Терракота и камень](oxide-stone.webp) | ![Хвоя и камень](pine-stone.webp) | ![Сливочный и камень](cream-stone.webp) |

Для вымышленной лампы мы выбрали один ракурс и два изменяемых свойства. В каждом кадре совпадают положение плафона, освещение и размер основания. Покупатель может рассмотреть, например, как один и тот же зелёный плафон выглядит с тёмным деревом и со светлым камнем. Оттенки условные.

## Как устроен пример

В [lamp.frag](lamp.frag) корпус, дуга, крепления и основание заданы функциями расстояния. Для каждого пикселя программа проводит лучи из камеры, находит поверхность и рассчитывает свет, тени и отражения. Рисунок материалов строится по координатам самой модели. Сторонних текстур нет.

[render.mjs](render.mjs) запускает шейдер в Chromium через Playwright и сохраняет кадры WebP размером 960 × 960. Это подготовительный этап. В каталоге достаточно обычного изображения и двух групп переключателей. Посетитель видит первый вариант без JavaScript. Для смены материала браузер получает кадр по выбранной паре значений. WebGL нужен только при создании изображений.

Для шести сочетаний и фиксированной камеры подход удобен. Если появятся 30 цветов, 12 оснований и 24 ракурса, понадобится 8 640 кадров. Тогда стоит сравнить стоимость подготовки и загрузки с интерактивной моделью. В этом примере нет изменения цены, остатков на складе или добавления в корзину.

## Как получить кадры

Скопируйте lamp.frag и render.mjs в новую папку проекта с Node.js 24, Playwright и установленным Chromium с WebGL 2. Мы проверяли с Playwright 1.65.2. Запускайте команды в отдельной рабочей папке. Повторный запуск заменит одноимённые файлы в текущем каталоге.

```sh
node render.mjs --preview
node render.mjs
```

Первая команда создаёт пробный кадр 512 × 512. Вторая записывает шесть изображений. Из-за различий видеодрайверов и кодировщиков WebP точные байты могут отличаться.

## English summary

The same camera and light show three shade colours with two base materials. The lamp is an original studio model, built from distance functions in a WebGL 2 shader. Run the two commands above in a separate working directory with Node.js 24, Playwright and its Chromium browser installed. Existing output files will be overwritten.

The renderer produces six WebP frames ahead of time. The product page can switch between those frames without a 3D engine. This works well for a small number of options at a fixed angle. The demo has no pricing, inventory or checkout logic.
