# Quasar mobile app

Frontend móvil con Quasar CLI + Vite conectado a la API móvil de Nuxt.

## Requisitos

- Node >= 22.22.0
- Android Studio si quieres generar APK o usar emulador

## Instalación

```bash
npm install
cp .env.example .env
npm run dev
```

## URL de la API

- Navegador local: `http://localhost:3000/api/mobile`
- Emulador Android: `http://10.0.2.2:3000/api/mobile`

## Añadir Capacitor

Ejecuta este paso una sola vez para que Quasar genere `src-capacitor/`:

```bash
npm run add:capacitor
```

## Android

```bash
npm run dev:android
```

## Build

```bash
npm run build:android
```

## Qué incluye

- Login y registro
- Menú lateral con QLayout/QDrawer
- Listado del recurso principal
- Crear, editar y eliminar con QDialog
- Notify para mensajes de éxito y error
- Auth por token Bearer contra la API de Nuxt
