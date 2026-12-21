# Места под фото и видео — сайт «Махнули» (редизайн 12.2026)

Часть слотов уже заполнена. Чтобы заменить медиа:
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

## Что уже стоит (декабрь 2026)

Подписи-заглушки остаются в `data-cap`: они видны, только пока у ключа в `config.js → media` пустой путь. Видео-слоты без ролика не трогали.

| Ключ | Файл | Статус |
|---|---|---|
| heroNhatrang | images/hero-1600.webp, на телефоне images/hero-m-1200.webp | Фото прошлого сайта: остров Хон Там. [Phanmin / Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Khu_ngh%E1%BB%89_d%C6%B0%E1%BB%A1ng_tr%C3%AAn_%C4%91%E1%BA%A3o_H%C3%B2n_T%E1%BA%B1m.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.ru). Кадрирование — наше. |
| cardNhatrang | images/card-nhatrang.webp (+ .jpg) | Тот же кадр Хон Тама, вертикальный кроп 3:4. Лицензия та же. |
| destVietnam | images/nhatrang-aerial-800.webp | Фото «Нячанг с высоты» с прошлого сайта. |
| heroBali, cardBali, destBali | images/hero-bali.webp (+ .jpg, мобильный hero-bali-m), images/card-bali.webp, images/dest-bali.webp | **временно.** [Tegalalang Rice Terraces](https://commons.wikimedia.org/wiki/File:Tegalalang_Rice_Terraces.jpg), Freddy eduardo, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.ru). Обрезано и сжато. |
| heroThailand, cardThailand, destThailand | images/hero-thailand.webp (+ .jpg, мобильный hero-thailand-m), images/card-thailand.webp, images/dest-thailand.webp | **временно.** [Maya Bay, Koh Phi Phi, Krabi, Thailand](https://commons.wikimedia.org/wiki/File:Maya_Bay,_Koh_Phi_Phi,_Krabi,_Thailand.jpg), Vyacheslav Argenberg, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ru). Обрезано и сжато. |
| heroSochi | images/hero-sochi.webp (+ .jpg, мобильный hero-sochi-m) | [Mountains in Krasnaya Polyana.JPG](https://commons.wikimedia.org/wiki/File:Mountains_in_Krasnaya_Polyana.JPG), SKas, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.ru). Сильно заснеженные горы Красной Поляны, вид на Каменный Столб с верхней станции Розы Хутор. Обрезано и сжато. |
| cardSochi | images/card-sochi.webp (+ .jpg) | Тот же кадр, что heroSochi: [Mountains in Krasnaya Polyana.JPG](https://commons.wikimedia.org/wiki/File:Mountains_in_Krasnaya_Polyana.JPG), SKas, CC BY-SA 4.0. Вертикальный кроп 3:4. |

Видео героя и vcardNhatrang по-прежнему заглушки. vcardPolyana — короткий ролик без звука `videos/polyana-tour-loop.mp4` и постер `images/polyana-tour-poster.jpg`. Полный ролик со звуком `videos/polyana-tour-full.mp4` открывается кнопкой «Смотреть видео тура» и не грузится, пока её не нажали. Путь полного ролика — `config.js → skiTour.video`.

## Оставшиеся старые картинки

images/map-k-*.webp/.jpg — скриншоты нашей карты мест (наши). images/og-hero.jpg — превью для соцсетей (Phanmin / Wikimedia Commons, CC BY-SA 4.0, подпись в подвале). images/bali-800.webp, thailand-800.webp, dalat-800.webp, halong-800.webp, angkor-800.webp — файлы прошлой версии, в новом макете не подключены.

## Добавлено 16.12.2026 (ветка media-2026-12-16, превью)

Исходники: съёмка 16.12.2026 на пляже, общий альбом iCloud. Только кадры, где Никита и Ира вместе. Файлы без звука, H.264, до 3 МБ.

| Ключ | Файл | Что в кадре |
|---|---|---|
| heroNhatrang | videos/hero-nhatrang.mp4 (ПК, 1280×720), videos/hero-nhatrang-m.mp4 (телефон, 720×1280), images/hero-nhatrang-poster.webp | Никита и Ира танцуют на пляже у моря (IMG_3632, 7,5–15,5 с) |
| cardNhatrang | images/nt-card-together.webp | Никита и Ира под пальмой, Ира целует Никиту в щёку (IMG_3691) |
| vcardNhatrang | videos/vcard-nhatrang.mp4 + images/vcard-nhatrang-poster.webp | На пляж приезжает скутер с двумя людьми, они машут руками (IMG_3597) |
| aboutUs | images/about-us.webp | Никита и Ира сидят на пляже под пальмой (IMG_3693) |
| videos[0..2] | videos/nt-sea.mp4, nt-sitting.mp4, nt-lap.mp4 + постеры images/nt-*-poster.webp | Никита и Ира стоят у моря в обнимку; пикник вдвоём под пальмами; Никита лежит у Иры на коленях (IMG_3626, IMG_3698, IMG_3686) |

Оригиналы лежат вне репозитория: /workspace/nikita-work/media/icloud-album-2026-12-16/.

## Изменено 16.12.2026 (ветка media-rework-2026-12-16)

- heroNhatrang — снова фото images/hero-1600.webp / hero-m-1200.webp (как до 16.12).
- aboutUs — видео videos/hero-nhatrang.mp4 + images/hero-nhatrang-poster.webp (Никита и Ира на пляже, IMG_3632, 7,5–15,5 с). Файлы images/about-us.webp и videos/hero-nhatrang-m.mp4 удалены.
- videos[] — пусто; три места показываются заглушками «Скоро здесь будет новое видео». Ролики nt-sea, nt-sitting, nt-lap удалены. Новый ролик добавляется строкой в config.js → videos, оставшиеся места остаются заглушками.
- vcardBali (новая карточка) — videos/vcard-bali.mp4 + images/vcard-bali-poster.webp: вид на Келингкинг, Нуса Пенида, без людей (bali-later/20251107_163353_IMG_9256.MOV, 11,5–19,5 с), 720×1280, без звука.
- vcardThailand — фото катамарана `images/thailand-tour-card.webp`, кадр с афиши семейного тура (без ценника). Полный ролик `videos/thailand-tour-video.mp4` открывается кнопкой «Смотреть видео тура». Постер ролика: `images/thailand-tour-poster.jpg`. Путь ролика — `config.js → thailandTour.video`. Афиша «не только из Нячанга»: `images/thailand-poster-world.webp`.
