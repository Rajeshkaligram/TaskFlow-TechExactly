# TaskFlow

Offline-first task app (React Native). Make tasks on the phone, they sync to Firebase when you're back online.

## Architecture

Went with local-first. SQLite is the source of truth on the device. Create / edit / delete always hits SQLite first (`syncStatus: pending`). If NetInfo says you're online, a background sync pushes those rows to Firestore (`users/{uid}/tasks`) and pulls remote changes. Local pending edits win until they sync. Soft-delete locally, real delete on the cloud after sync.

App boots → opens the local DB and sets up notifications. Then Firebase auth decides where you go: no session = login/signup, logged in = task list.

Redux just holds auth + the task list for the UI. Reminders are Notifee — schedule on save, cancel on delete/complete. Light/dark theme is in settings.

## Libraries

- React Native
- React Navigation (screens)
- Redux Toolkit (auth + tasks in memory)
- react-native-quick-sqlite (offline storage)
- Firebase JS SDK (auth + Firestore)
- @react-native-community/netinfo (online/offline)
- @notifee/react-native (notifications)
- react-native-config (dev / staging / prod)
- date-fns, uuid

## How to run

Copy the example env files and stick your Firebase web config in:

```
cp .env.development.example .env.development
cp .env.staging.example .env.staging
cp .env.production.example .env.production
```

Then:

```
npm install
cd ios && bundle exec pod install && cd ..
```

Dev:

```
npm run start:dev
npm run ios:dev
# or
npm run android:dev
```

Staging:

```
npm run start:staging
npm run ios:staging
# or
npm run android:staging
```

Prod:

```
npm run start:prod
npm run ios:prod
# or
npm run android:prod
```

`npm start` / `npm run ios` / `npm run android` also work — they just default to development.

Don't forget to put `firestore.rules` in Firebase Console so users can only touch their own tasks.

## Known limitations

Tasks work offline. Login / signup still need internet.

Email + password only. No Google, Apple, or forgot-password.

Sync is pretty simple — pending local edits win, then newest `updatedAt`. There's no conflict UI.

Past reminders get skipped. You need notification permission.

Using the Firebase JS (web) SDK, not `@react-native-firebase`.