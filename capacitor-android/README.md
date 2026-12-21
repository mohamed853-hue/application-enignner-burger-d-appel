# Engineer Burger — Android Capacitor

Le projet Capacitor réutilise l'interface React et ajoute les fonctions Android natives en Java. L'ancien projet MAUI reste présent dans `android/` pendant la migration.

## Compilation locale

Prérequis : Node.js 24, JDK 21 et Android SDK 37.2.

Depuis la racine du dépôt :

```powershell
npm ci
npm run lint
npm test
npm run cap:sync
Set-Location capacitor-android
.\gradlew.bat assembleDebug
```

L'APK Debug est générée dans `app\build\outputs\apk\debug\app-debug.apk`.

GitHub Actions exécute les mêmes vérifications et publie l'APK comme artefact de workflow. Elle ne remplace pas le lien de téléchargement stable avant les essais sur un téléphone.

## Fonctions Android

Le plugin `EngineerBurger` relie React à Android pour les autorisations, les SIM, les appels, les journaux, le partage de rapports et le widget. Le SMS automatique reste désactivé par défaut ; l'application ne planifie son Worker qu'après activation explicite et accord des autorisations nécessaires.

Le build seul ne valide pas le rôle Téléphone par défaut, le double-SIM, les appels entrants, l'envoi SMS en arrière-plan ni l'épinglage du widget. Ces comportements doivent être testés sur le téléphone cible avant toute publication.

Avant de remplacer l'ancienne APK MAUI, exportez une sauvegarde CSV depuis celle-ci. Les données SQLite de MAUI ne sont pas importées automatiquement dans cette nouvelle application. Si Android refuse l'installation comme mise à jour à cause d'une signature différente, désinstaller l'ancienne APK effacera ses données locales.
