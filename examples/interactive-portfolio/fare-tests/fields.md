# How to read the test cases

[English walkthrough](README.md) · [На русском](RU.md) · [Описание полей по-русски](#ru)

## EN

A row in [expected.csv](expected.csv) is a test case for fictional balloon fares. It contains expected values. The last column records whether the local Chromium run matched them. Each amount is in whole rubles.

- **Inputs.** `locale` is ru or en. `route` is lake, town or winter. `adults` ranges from 1 to 8, `children` from 0 to 7. These are control limits. They don’t describe vehicle capacity.
- **Order.** `mode` is go (for me), gift (open date) or have (customer has a voucher). `choice` is group (shared seats) or solo (private basket). With a voucher the fare is the price **before** applying it.
- **Prices.** `seats` and `private` are base totals for this party. `result` is the chosen total including `addon`. A blank means “On request”. Never convert that blank to zero.
- **Options.** `addon` is 0, 4200 for video, 2600 for flowers or 6800 for both. The last three apply only to go + solo for at most four passengers.
- **Hint.** `recommendation` names the cheaper base option, seats or basket. `delta` is the saving shown. When an option has no fixed quote or extras are selected the comparison disappears. The pair none and 0 means no hint. It says nothing about whether the totals match.
- **Check.** `ok` is 1 when the selected controls, both base prices, total in two places, hint and visibility of the extra options matched. This flag doesn’t check the message text, payment or a real booking.

Each route has 8 × 8 × 3 × 2 = 384 base configurations. Ten passenger mixes fit a private basket. Three more combinations of extras per eligible mix add 30. That makes 414 per route, 1,242 per language and 2,484 checks. [base.csv](base.csv) keeps only the 30 distinct pairs of base prices. Its last two fields give the absolute difference and the cheaper option.

| Route | Adult / child / whole basket (₽) |
| --- | --- |
| lake | 9,800 / 6,600 / 28,600 |
| town | 10,700 / 7,400 / 31,500 |
| winter | 12,800 / 8,900 / 37,900 |

Shared seats = adults × adult fare + children × child fare, up to six passengers. A private basket has one flat rate for up to four. Above either limit the corresponding quote is blank.

## RU

Строка в [expected.csv](expected.csv) описывает одну проверку условных тарифов. В таблице приведены ожидаемые значения. Последний столбец показывает, совпали ли они с результатом на локальной сборке в Chromium. Цены указаны в рублях.

- **Входные данные.** `locale` задаёт язык ru или en. `route` задаёт программу lake («Над озером»), town («У старого города») или winter («Зимний фестиваль»). В полях можно выбрать от 1 до 8 взрослых (`adults`) и от 0 до 7 детей (`children`). Вместимость у корзин другая.
- **Заказ.** `mode` принимает значения go («Полететь»), gift («Подарить») или have («Есть сертификат»). Поле `choice` обозначает места в группе (group) или свою корзину (solo). При выборе сертификата цена указана **до его применения**.
- **Цена.** `seats` и `private` показывают базовые цены для выбранного состава. Поле `result` содержит сумму выбранного варианта с доплатой `addon`. Пустая ячейка означает «По запросу». Не подставляйте вместо неё ноль.
- **Доплаты.** В `addon` записано 0 без доплат, 4200 за видео, 2600 за букет или 6800 за оба дополнения. Последние три варианта доступны при сочетании go и solo для группы до четырёх человек.
- **Подсказка.** `recommendation` показывает, что дешевле, места (seats) или корзина (basket). В `delta` указана экономия из подсказки. При доплате или отсутствии одной из цен сравнение пропадает. Сочетание none и 0 означает отсутствие подсказки. Цены при этом могут различаться.
- **Сверка.** `ok` равно 1, если совпали выбранные параметры, обе базовые цены, сумма в двух местах, подсказка и видимость дополнительных услуг. Эта отметка не проверяет текст сообщения, оплату или реальную бронь.

На каждую программу приходится 8 × 8 × 3 × 2 = 384 базовых сочетания. Для своей корзины подходят десять составов группы. В каждом проверили ещё три сочетания доплат. Получилось 414 проверок на программу, 1 242 на язык и 2 484 на оба языка. В [base.csv](base.csv) оставлены только 30 разных пар базовых цен. В последних двух полях указаны разница по модулю и более выгодный вариант.

| Тариф, ₽ | Цена для взрослого, ребёнка и всей корзины |
| --- | --- |
| Над озером | 9 800 / 6 600 / 28 600 |
| У старого города | 10 700 / 7 400 / 31 500 |
| Зимний фестиваль | 12 800 / 8 900 / 37 900 |

Для группы до шести пассажиров умножьте число взрослых и детей на соответствующие тарифы и сложите результаты. Для своей корзины действует единая цена до четырёх человек. Если пассажиров больше, поле соответствующей цены останется пустым.
