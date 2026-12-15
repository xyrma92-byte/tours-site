# Места под фото и видео — сайт «Махнули» (редизайн 12.2026)

Сейчас на сайте во всех этих местах аккуратные заглушки с подписью. Чтобы поставить медиа:
1. Положите файл в images/ (фото) или videos/ (видео) с предложенным именем.
2. В config.js в блоке media впишите путь у нужного ключа, например heroBali: "images/hero-bali.webp".
3. Для видео: { src: "videos/имя.mp4", poster: "images/имя-poster.webp" }; для фона первого экрана можно добавить mobile: "videos/имя-m.mp4" (вертикальная версия для телефона).
4. Поднимите ?v= в index.html (или пересоберите), чтобы браузеры не держали старый кэш.

Большие видео не кладём в GitHub-репозиторий: файл больше ~10 МБ — сжимаем или храним вне репозитория.

| Ключ в config.js | Где на сайте / что снять | Тип | Имя файла (предлагаемое) | Размер и формат |
|---|---|---|---|---|
| heroNhatrang | Фон первого экрана: Нячанг — видео ≤15 с без звука или фото, горизонтальное 1920×1080 (для телефона 1080×1920) | видео | videos/hero-nhatrang.mp4 + images/hero-nhatrang-poster.webp | MP4 H.264 без звука, до 3–4 МБ + постер WebP |
| heroBali | Фон первого экрана: Бали — фото или видео, горизонтальное 1920×1080 (для телефона 1080×1920) | фото | images/hero-bali.webp | WebP (или JPG), до 300 КБ |
| heroThailand | Фон первого экрана: Таиланд — фото или видео, горизонтальное 1920×1080 (для телефона 1080×1920) | фото | images/hero-thailand.webp | WebP (или JPG), до 300 КБ |
| heroSochi | Фон первого экрана: Красная Поляна — видео Никиты ≤15 с без звука, горизонтальное 1920×1080 (для телефона 1080×1920) | видео | videos/hero-sochi.mp4 + images/hero-sochi-poster.webp | MP4 H.264 без звука, до 3–4 МБ + постер WebP |
| cardNhatrang | Фото: Нячанг, 3:4 | фото | images/card-nhatrang.webp | WebP (или JPG), до 300 КБ |
| cardBali | Фото: Бали, 3:4 | фото | images/card-bali.webp | WebP (или JPG), до 300 КБ |
| cardThailand | Фото: Таиланд, 3:4 | фото | images/card-thailand.webp | WebP (или JPG), до 300 КБ |
| cardSochi | Фото: Красная Поляна, 3:4 | фото | images/card-sochi.webp | WebP (или JPG), до 300 КБ |
| vcardNhatrang | Видео: Нячанг, вертикальное 9:16, ≤15 с, mp4 720p + постер | видео | videos/vcard-nhatrang.mp4 + images/vcard-nhatrang-poster.webp | MP4 H.264 без звука, до 3–4 МБ + постер WebP |
| vcardPolyana | Видео: Красная Поляна, вертикальное 9:16, ≤15 с, mp4 720p + постер (кадры март 2025 / фев–март 2026) | видео | videos/vcard-polyana.mp4 + images/vcard-polyana-poster.webp | MP4 H.264 без звука, до 3–4 МБ + постер WebP |
| packExpress | Фото: пакет «Экспресс-гайд», вертикальное 1200×1600 | фото | images/pack-express.webp | WebP (или JPG), до 300 КБ |
| packGuide | Фото: пакет «Соберём тур», вертикальное 1200×1600 | фото | images/pack-guide.webp | WebP (или JPG), до 300 КБ |
| packPartial | Фото: пакет «С нами частично», вертикальное 1200×1600 | фото | images/pack-partial.webp | WebP (или JPG), до 300 КБ |
| packFull | Фото: пакет «С нами полностью», вертикальное 1200×1600 | фото | images/pack-full.webp | WebP (или JPG), до 300 КБ |
| packVip | Фото: пакет «VIP», вертикальное 1200×1600 | фото | images/pack-vip.webp | WebP (или JPG), до 300 КБ |
| destVietnam | Фото: Вьетнам / Нячанг с высоты, горизонтальное 1200×900 | фото | images/dest-vietnam.webp | WebP (или JPG), до 300 КБ |
| destDalat | Фото: Далат, 4:5, 800×1000 | фото | images/dest-dalat.webp | WebP (или JPG), до 300 КБ |
| destHalong | Фото: Халонг, 4:5, 800×1000 | фото | images/dest-halong.webp | WebP (или JPG), до 300 КБ |
| destThailand | Фото: Таиланд, 4:5, 800×1000 | фото | images/dest-thailand.webp | WebP (или JPG), до 300 КБ |
| destBali | Фото: Бали, 4:5, 800×1000 | фото | images/dest-bali.webp | WebP (или JPG), до 300 КБ |
| destCambodia | Фото: Камбоджа, 4:5, 800×1000 | фото | images/dest-cambodia.webp | WebP (или JPG), до 300 КБ |
| aboutUs | Фото: Никита и Ира, вертикальное 4:5, 1200×1500 (без детей в кадре) | фото | images/about-us.webp | WebP (или JPG), до 300 КБ |

## Видео «Нячанг с нами» (раздел videos)

Три карточки-заглушки (Острова / Байки и горы / Рынки и еда) показываются, пока в config.js включено videosPlaceholder: true.
Когда ролики готовы: заполните список videos в config.js (как было раньше — src/poster/title) и поставьте videosPlaceholder: false.
Формат: вертикальное 9:16, 720×1280, ≤15 с, MP4 H.264 без звука, до 4 МБ, постер WebP 720×1280.

## Фото «Никита и Ира»

Ключ aboutUs. Вертикальное 4:5, 1200×1500, WebP до 300 КБ. Детей в кадре не показываем.

## Оставшиеся старые картинки

images/map-k-*.webp/.jpg — скриншоты нашей карты мест (наши). images/og-hero.jpg — превью для соцсетей (Phanmin / Wikimedia Commons, CC BY-SA 4.0, подпись в подвале). Остальные Wikimedia-фото с сайта убраны.
