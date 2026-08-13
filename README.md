# TaskFlow

Offline-first task app (React Native). Make tasks on the phone, they sync to Firebase when you're back online.

## How it works

App boots → opens a local SQLite DB and sets up notifications. Then Firebase auth decides where you go: no session = login/signup, logged in = task list.

Every create / edit / delete hits SQLite first (`syncStatus: pending`). If NetInfo says you're online, a background sync pushes pending rows to Firestore (`users/{uid}/tasks`) and pulls remote changes. Local pending edits win until they sync. Soft-delete locally, real delete on the cloud after sync.

Reminders use Notifee — schedule on save, cancel on delete/complete. Redux holds auth + task list for the UI. Light/dark theme lives in settings.

Envs: `.env.development` / `.env.staging` / `.env.production` (copy from the `*.example` files, stick your Firebase web config in).

## Run

```bash
npm install
npm start
npm run ios
```

