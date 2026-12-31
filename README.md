# Arenda Control Open

[![Open checks](https://github.com/baroleynikov-mir/arenda-control-open/actions/workflows/test.yml/badge.svg)](https://github.com/baroleynikov-mir/arenda-control-open/actions/workflows/test.yml)
[MIT](LICENSE) · [Changes](CHANGELOG.md) · [Roadmap](ROADMAP.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

**[Try the demo in English](https://baroleynikov-mir.github.io/arenda-control-open/?lang=en) · [Открыть демо на русском](https://baroleynikov-mir.github.io/arenda-control-open/?lang=ru)**

A small landlord receives a payment, but the ledger still shows a debt. Arenda compares payment IDs, balances and meter readings to show where the records disagree. Explore six months of fictional rent in your browser. No sign-in or bank credentials.

<p><img src="desktop.png" alt="June dashboard with 129,000 RUB received out of 147,000" width="72%"> <img src="mobile.png" alt="Russian phone layout with four rental units" width="22%"></p>

## 0.2.0 · Mobile and offline

Open the HTTPS demo, allow the first load to finish, then choose **Install**. Your browser may show an installation prompt or instructions. On iOS use Safari → Share → Add to Home Screen. Reopen offline before relying on the cache. Use **Theme** for dark mode. **PDF** opens the system print dialog. Select Save as PDF where supported. Reports include all units even with a filter enabled.

**My portfolio** shows up to six monthly totals. Tap a bar to change months. Applied payments are capped per lease. Two 1,000 ₽ leases paid 1,200 ₽ and 600 ₽ show 80% collected, 400 ₽ outstanding and 200 ₽ credit. Overdue means a positive balance after the due day in the selected month. Asterisks mark missing inputs. These are amounts allocated to billing periods, not cash flow by transfer date or profit.

**Установка.** Откройте демо по HTTPS, дождитесь загрузки и нажмите «Установить». В Safari выберите «Поделиться» → «На экран Домой». Проверьте запуск без сети. Сохраните JSON перед сменой браузера или очисткой его данных. Через PDF можно распечатать полный отчёт за выбранный период.

**Свой портфель.** Нажмите столбец для выбора месяца. Зачтённые суммы ограничены начислением отдельно по каждому договору. Просрочка считается после срока оплаты за выбранный месяц. Звёздочка означает неполные данные. Это начисления и оплаты по периодам, без расчёта прибыли. Интерьеры демо созданы с помощью ИИ.


## Try it in a minute

1. Select **June**. Four units owe 147,000 ₽ in total. The payments add up to 129,000 ₽. Expand the unit rows to find the remaining 18,000 ₽.
2. Select **Check month**. A copy of the demo records contains a duplicate payment, an incorrect outstanding balance and a missing reading. **Fix example and recheck** runs the same engine on corrected inputs.
3. Switch to **Calculator** to split electricity, water and gas between two units. Print a statement or save it as PDF. In **My portfolio**, create a fictional lease and record a partial payment.

The dashboard is a simulation. It never writes to the portfolio. The portfolio stores versions in IndexedDB and offers JSON export and restore. Files are unencrypted. Use fictional data on the public site. No live bank feeds, cloud sync, automatic portfolio audit or currency conversion. Amounts use RUB.

**[Download ZIP](https://github.com/baroleynikov-mir/arenda-control-open/archive/refs/heads/main.zip)** and extract the whole folder. Open `index.html` for the demo. For consistent storage across languages, serve the folder on a stable local origin as described in [Contributing](CONTRIBUTING.md).

## Help test the first release

Can you find the two unpaid balances without opening the calculator? [Tell us where you got stuck](https://github.com/baroleynikov-mir/arenda-control-open/issues/new?title=Demo+feedback&body=Device%20and%20language%3A%0ATask%3A%0AExpected%3A%0AObserved%3A%0AFictional%20data%20only.). English and Russian are welcome. All issues are public. Use invented examples only.

Попробуйте найти две недоплаты за июнь и проверить месяц. [Напишите, где возникли сложности](https://github.com/baroleynikov-mir/arenda-control-open/issues/new?title=Demo+RU&body=Устройство%3A%0AЗадача%3A%0AОжидалось%3A%0AПолучилось%3A). Отзывы публичны. Не прикладывайте документы и данные арендаторов.

## Начало работы

Скачайте ZIP и распакуйте всю папку. Откройте **index.html** для демо, **calc.html** для разового расчёта или **owner.html** для работы с договорами. Установка Node.js нужна только для разработки.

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

Use Node.js 24, Python 3 and run the following from the repository root.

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
