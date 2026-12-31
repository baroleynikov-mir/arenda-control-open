# Arenda Control Open

Offline rent and utility tools for small property owners. Split shared meter readings, manage leases with effective dates, record partial payments and restore previous versions. Russian interface, MIT license, no account or server required.

[Download ZIP](https://github.com/baroleynikov-mir/arenda-control-open/archive/refs/heads/main.zip) · [Portfolio source](owner.html) · [Reconciliation engine](month.cjs)

## Начало работы

Скачайте ZIP и распакуйте всю папку. Откройте **index.html** в браузере для разового расчёта или **owner.html** для работы с договорами. Установка Node.js нужна только для разработки.

| Задача | Как это работает |
|---|---|
| Вести договоры | Добавьте помещение, арендатора, срок и день оплаты. Платёж за полный месяц рассчитывается по ставке, действующей в этом месяце. |
| Начислить ЖКУ | Один вариант на договор — без ЖКУ, фиксированная доплата, отдельный счётчик или доля счёта поставщика. |
| Проверить остатки | Введите платежи с уникальными номерами. Переплаты остаются на своём договоре. Закрытый месяц можно открыть для исправления. |
| Восстановить данные | В разделе «Копии» доступны последние 30 версий и перенос через JSON. Восстановление создаёт новую запись. |

Портфель хранится в IndexedDB конкретного браузера. Если хранилище недоступно, записи существуют только до закрытия страницы. Регулярно скачивайте JSON и храните отдельно. Файлы не зашифрованы. Не добавляйте их в GitHub. Данные калькулятора не переносятся в портфель автоматически.

В портфеле деньги и тарифы вводятся до копеек, показания до тысячных, доля до 0,01%. Неполные месяцы и замена счётчика требуют отдельного расчёта. Уменьшение показаний отклоняется. Это экспериментальная версия для проверки на вымышленных примерах.

## Разовый расчёт по общему вводу
1. Укажите месяц, помещение и одну из двух сторон расчёта. Введите аренду, две суммы оплат, показания за один и тот же период и тарифы.
2. Сохраните расчёт через «Распечатать или сохранить PDF» до закрытия страницы. История не хранится.

## Пример на вымышленных данных

Для блока Б из общего расхода электричества 200 кВт·ч вычитаем 80 кВт·ч блока А. Остаток стоит 120 × 6 = 720 ₽. На воде из 10 м³ вычитаем 2 и 1 м³ двух внутренних приборов. Получаем 175 ₽. Газ стоит 160 ₽. Вместе с остатком аренды 5 000 ₽ к оплате **6 055 ₽**.

## Границы расчёта

Один ввод на каждый ресурс и два потребителя. Выбранная сторона одинакова для всех ресурсов. Для воды второй внутренний прибор опционален — поставьте оба его показания в ноль, если он отсутствует. Вводите показания до тысячных, деньги до копеек и тариф до шести знаков после запятой. Цена общего объёма и внутренней доли округляется до копеек, остаток равен разнице сумм. Переплата за аренду не погашает ЖКУ автоматически.

Разность может включать потери и общие нужды. Применяйте этот способ только при соответствующих условиях договора. Замена прибора, отдельные потери, налоги, архив платежей и юридически значимые документы в эту версию не входят.

## Development

Use Node.js 24 and run the following from the repository root.

| Command | Scope |
|---|---|
| `node test.cjs` | Shared meter allocation, input checks and rounding |
| `npm ci && npm test` | Portfolio rules, reconciliation, boundary and property tests |
| `CASES=100000 node properties.cjs` | Extended generated scenarios |
| `npx playwright install --with-deps chromium webkit firefox` then `npm run browser` | Mobile and desktop browser tests |
| `npm run mutation` | Stryker mutation testing of month.cjs with a 90% threshold |
| `node report.cjs` | Three intentional discrepancies on synthetic data |
| `node windmill.cjs > check-month.sh` | Generate a standalone demo for a Windmill Bash worker with Node.js |

The optional audit library accepts prepared monthly records. See `example()` in [month.cjs](month.cjs) for the schema. Each bank allocation has one stable ID. A split payment must be allocated before reconciliation. This module has no bank connection. Use fictional examples in issues and add a regression test with changes to calculation rules.
