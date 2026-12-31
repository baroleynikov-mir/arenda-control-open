# Arenda Control Open

An offline, single-month rent and shared utility calculator with a Russian interface. It runs locally in a modern browser with no server, accounts, dependencies or network requests. MIT licensed.

## Быстрый старт

1. Скачайте проект через **Code → Download ZIP** и распакуйте архив.
2. Откройте **index.html** рядом с **calculator.js**. Устанавливать Node.js для работы приложения не нужно.
3. Укажите месяц, помещение и одну из двух сторон расчёта. Введите аренду, две суммы оплат, показания за один и тот же период и тарифы.
4. Сохраните расчёт через «Распечатать или сохранить PDF» до закрытия страницы. История не хранится.

## Пример на вымышленных данных

Для блока Б из общего расхода электричества 200 кВт·ч вычитаем 80 кВт·ч блока А. Остаток стоит 120 × 6 = 720 ₽. На воде из 10 м³ вычитаем 2 и 1 м³ двух внутренних приборов. Получаем 175 ₽. Газ стоит 160 ₽. Вместе с остатком аренды 5 000 ₽ к оплате **6 055 ₽**.

## Границы расчёта

Один ввод на каждый ресурс и два потребителя. Выбранная сторона одинакова для всех ресурсов. Для воды второй внутренний прибор опционален — поставьте оба его показания в ноль, если он отсутствует. Вводите показания до тысячных, деньги до копеек и тариф до шести знаков после запятой. Цена общего объёма и внутренней доли округляется до копеек, остаток равен разнице сумм. Переплата за аренду не погашает ЖКУ автоматически.

Разность может включать потери и общие нужды. Применяйте этот способ только при соответствующих условиях договора. Замена прибора, отдельные потери, налоги, архив платежей и юридически значимые документы в эту версию не входят.

## Development

Run **node test.cjs** with Node.js 22 or newer. The test suite checks allocation, decimal parsing, invalid readings, credit isolation and 101 rounding splits. The reusable function rentStatement returns integer amounts in kopecks and consumption in thousandths as BigInt. See test.cjs for sample calls. Please use synthetic inputs in issues and include a regression test with calculation changes.
