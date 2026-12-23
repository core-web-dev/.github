# Интерактивная анимация продукта

[Открыть демо CoreWeb](https://coreweb.studio/ru/cases/product-motion?utm_source=github&utm_medium=referral&utm_campaign=coreweb_referrals_2026&utm_content=cw_lens) · [English demo](https://coreweb.studio/cases/product-motion?utm_source=github&utm_medium=referral&utm_campaign=coreweb_referrals_2026&utm_content=cw_lens)

Два примера для обсуждения с командой в одном PDF. [Объектив и светильник](CoreWeb-3D-ru.pdf) · [Lens and lamp examples in English](CoreWeb-3D-en.pdf)

[Как принять 3D-анимацию товара](acceptance.md) · [English acceptance checklist](acceptance.md#english-checklist)

[Подготовить задание для студии](https://coreweb.studio/ru/services/3d-animation?utm_source=github&utm_medium=referral&utm_campaign=coreweb_referrals_2026&utm_content=cw_lens#scope) · [Build a 3D animation brief](https://coreweb.studio/services/3d-animation?utm_source=github&utm_medium=referral&utm_campaign=coreweb_referrals_2026&utm_content=cw_lens#scope)

## Сравнить отделку светильника

[Три цвета и два основания](lamp/README.md). В примере есть шейдер, программа подготовки кадров и все шесть вариантов. На странице товара достаточно менять изображение при выборе цвета и материала.

## Разобрать объектив

В проекте на Vue 3 поместите `OpticsDemo.vue` рядом со своей страницей. Компонент строит векторную проекцию семи деталей. У него нет внешних моделей, текстур и сетевых запросов.

```vue
<script setup lang="ts">
import OpticsDemo from './OpticsDemo.vue'
</script>

<template>
  <OpticsDemo :ru="true" />
</template>
```

Перемещайте ползунок стрелками. Кнопка запускает один цикл и позволяет остановить движение. Серверный HTML содержит статичный кадр. Пример рассчитан на один экземпляр на странице.

## Показать поворот сложной модели на телефоне

Второй подход пригодится для заранее отрисованных сцен. В этой папке есть два самостоятельных модуля для работы с собственными кадрами. Демо объектива работает без них.

- `phoneOrbit.ts` показывает 72 ракурса с шагом в 5°. Передайте canvas, путь к папке с завершающим слешем и функцию индикации загрузки. Нужны листы `orbit/portrait-0.webp` … `portrait-11.webp` и `orbit/wide-0.webp` … `wide-11.webp`. Каждый лист содержит шесть видов одинакового размера в трёх столбцах и двух строках. Вызовите `show(0)` для первого кадра, `spin()` для оборота, `reset()` при уходе со страницы.
- `scrubFrames.ts` переводит вертикальный жест в позицию на шкале из 1200 кадров и читает пакеты по 48 кадров из потока WebP. Базовый пакет содержит каждый четвёртый кадр начиная с первого, дополнительный содержит остальные. Числа задают шкалу конкретного прототипа. Для собственных материалов сохраните кратность длины шкалы размеру пакета.

Проверки на Node.js 24 запускаются командой `node --test motion.test.mjs`. Они проверяют расчёты и чтение потока. Для проверки внешнего вида откройте демо выше.
