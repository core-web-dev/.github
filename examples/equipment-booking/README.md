# Хватит ли света на третью съёмку?

В студии три одинаковых осветителя. Первый фотограф забронировал два с 10:00 до 11:00. Второму нужен один до полудня. Третий хочет взять один прибор с 10:00 до 12:00. Можно ли подтвердить его бронь?

| Начало второй съёмки | Ответ для третьего фотографа |
| --- | --- |
| 11:00 | Да. Два прибора освободятся к началу второй съёмки. |
| 10:45 | Нет. С 10:45 до 11:00 заняты все три. |

Если сдвинуть третью съёмку на 11:00, свободны уже два прибора. Обсудите с администратором, сколько времени занимает перенос света между залами. Здесь мы разрешаем передать прибор в минуту окончания предыдущей брони.

## Как проверить своё расписание

1. Сохраните [файл с примерами](availability.test.mjs). В нём только вымышленные брони.
2. Запустите в папке с файлом команду `node --test availability.test.mjs` на Node.js 24. Устанавливать пакеты не нужно.
3. Скопируйте первый тест и подставьте своё расписание. В каждой строке брони укажите начало и конец в минутах от полуночи, затем количество приборов. Например, 10:45 — это 645 минут. В последнем аргументе проверки укажите ожидаемый остаток.

Учитывайте только те заявки, которые занимают оборудование. Пример охватывает один день и один тип техники. Для реального сервиса отдельно решите, когда снимаются неоплаченные резервы и как исключить одновременное подтверждение последнего прибора двумя менеджерами. Этот локальный расчёт не записывает брони в базу.

[Разбор работы студии CoreWeb](https://coreweb.studio/ru/cases/equipment-booking?utm_source=github&utm_medium=referral&utm_campaign=coreweb_referrals_2026&utm_content=cw_booking) · [Сайт с онлайн-записью](https://coreweb.studio/ru/solutions/service-business?utm_source=github&utm_medium=referral&utm_campaign=coreweb_referrals_2026&utm_content=cw_booking)

## Can a third photographer book a light?

There are three lights. One shoot uses two from 10 to 11. Another uses one until noon. If the second shoot starts at 11, one light is free for the full two hours. Start it at 10:45 and all three are in use for 15 minutes. A booking covering the whole morning now fails.

Run `node --test availability.test.mjs` with Node.js 24. The six tests use synthetic examples for one day, with immediate handover. They check availability only. Concurrent writes and physical setup time are outside the example.

[Read the case study](https://coreweb.studio/cases/equipment-booking?utm_source=github&utm_medium=referral&utm_campaign=coreweb_referrals_2026&utm_content=cw_booking) · [Booking websites](https://coreweb.studio/solutions/service-business?utm_source=github&utm_medium=referral&utm_campaign=coreweb_referrals_2026&utm_content=cw_booking)
