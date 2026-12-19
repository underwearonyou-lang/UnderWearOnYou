# UnderWearOnYou — магазин

Готовый мобильный каталог на React + Vite + Supabase.

## Что уже настроено

- Каталог читает активные товары из `public.products`.
- Категории: Все товары, Женское, Мужское, Комплекты.
- Выбор размера, корзина и подсчёт суммы.
- Кнопка заказа копирует состав заказа и открывает Instagram Direct.
- В `.env.local` уже внесены Project URL и переданный publishable key.

## 1. Проверка локально

Установите Node.js LTS с https://nodejs.org/ .
Распакуйте архив, откройте папку проекта в терминале и выполните:

```bash
npm install
npm run dev
```

Откройте адрес, который покажет Vite (обычно http://localhost:5173).

## 2. Проверка Supabase

В таблице `public.products` уже должен быть товар `Парный комплект Black & Pink`.
Убедитесь, что:
- `active` = true;
- `image_url` содержит публичный URL изображения;
- RLS включён;
- существует SELECT policy, разрешающая читать активные товары (например, `using (active = true)`).

Не добавляйте `service_role` или `sb_secret_...` в клиентский проект.

## 3. Публикация через GitHub и Vercel

1. Создайте новый пустой репозиторий на https://github.com/ .
2. Загрузите содержимое этой папки в репозиторий. Не загружайте `.env.local`; он исключён через `.gitignore`.
3. На https://vercel.com/ выберите Add New → Project и импортируйте репозиторий.
4. Framework Preset: Vite. Build Command: `npm run build`. Output Directory: `dist`.
5. В Environment Variables добавьте:
   - `VITE_SUPABASE_URL` = `https://atzrtljktmshhiostsze.supabase.co`
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = ваш `sb_publishable_...` ключ
6. Нажмите Deploy. После деплоя Vercel выдаст публичный адрес сайта.

Если меняете Environment Variables после деплоя, запустите Redeploy.

## 4. Добавление товаров

Добавляйте строки в `public.products` через Supabase SQL Editor или Table Editor.
Поля: `name`, `description`, `price`, `category`, `sizes`, `image_url`, `product_url`, `active`.
Категория должна быть одной из: `Женское`, `Мужское`, `Комплекты`.
Размеры — массив text[], например `ARRAY['S','M','L']`.

## Важно про заказы

Сайт не отправляет сообщение автоматически в Instagram (Instagram не предоставляет обычному сайту такой возможности).
При оформлении он копирует текст заказа в буфер обмена и открывает Instagram; покупателю нужно вставить текст в Direct вручную.
Корзина хранится в браузере и не создаёт запись в таблице заказов.
