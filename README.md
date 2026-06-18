# CallPi

CallPi is an app for making an AI Receptionist for small businesses in Eastern Europe. This repository contains the **frontend** (Expo / React Native + Firebase).

AI асистент за резервации — приложение за собственици на барбершопи, маникюр и
салони за красота. С няколко клика създаваш AI асистент, който вдига телефона,
записва клиенти и попълва резервациите ти автоматично.

Cross-platform (Web · Android · iOS) с **Expo / React Native** + **Firebase**.

## Стартиране

```bash
npm install
npm start          # отвори в Expo Go / браузър
npm run web        # директно в браузър
npm run android    # Android емулатор/устройство
npm run ios        # iOS (само на macOS)
```

## Firebase настройка (задължително)

1. Създай Firebase проект — **същия**, който ползва voice-assistant backend-а
   (колекции `businesses`, `reservations`, `phone_routes`).
2. Включи **Authentication → Email/Password**.
3. Създай **Firestore Database** (Production или Test mode).
4. Деплойни rules + web app (Firebase Hosting):
   ```bash
   npm run deploy
   ```
   Сайтът ще е на **https://callpi.web.app** (и https://callpi.firebaseapp.com).
   Отвори линка на телефона си в браузъра.

   Само rules: `npm run deploy:rules`  
   Само hosting: `npm run deploy:hosting`

5. В **Authentication → Settings → Authorized domains** трябва да има
   `callpi.web.app` и `callpi.firebaseapp.com` (обикновено се добавят автоматично).
6. Вземи web config и попълни `src/firebase/config.ts` (или `app.json` →
   `expo.extra.firebase`) — вече е попълнен за проект `callpi`.
7. Резервациите се зареждат с `where("ownerUid", "==", uid)` — **не** е нужен
   composite index.

## Структура

```
app/                 expo-router маршрути
  (auth)/            welcome · login · register
  (app)/             reservations · assistant · business (таб навигация)
  onboarding.tsx     визард за създаване на асистент
src/
  components/        UI компоненти (Button, Card, Input, Logo…)
  context/           AuthContext (auth + business профил)
  services/          Firestore слой (businesses, reservations)
  firebase/          Firebase init
  theme/             бяло + светло синьо дизайн система
  types.ts           домейн модели (огледало на Firestore)
```

## Как работи потокът

1. Собственикът се регистрира → онбординг визард (тип бизнес → услуги →
   асистент) → `businesses/{uid}` се записва с `assistantEnabled: true`.
2. Екранът **Асистент** дава виртуалния номер + GSM код за пренасочване на
   обажданията (`**21*<номер>#`).
3. Клиент звъни → обаждането стига до voice backend-а → асистентът записва
   `reservations/{id}` с `ownerUid`.
4. Резервациите се появяват live в приложението; собственикът ги потвърждава,
   завършва или отказва.

## Съвместна работа (Git)

```bash
git clone https://github.com/callpiaibyatanasov/callpi.git
cd callpi
npm install
```

Преди да пипаш код: `git pull`. Работи на branch → Pull Request → merge в `main`.

## Публикуване

- **Android (Google Play) / iOS (App Store):** `npx eas build` + `eas submit`.
- **Web:** `npx expo export --platform web` → деплой на `dist/`.

> Иконите в `assets/` са генерирани placeholder-и в бранд цветовете — замени ги
> с финалното лого преди публикуване.
