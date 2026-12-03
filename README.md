# Entrevalles CRM · app de vendedores

App Android (React + Capacitor) para que cada vendedor vea y atienda sus leads del CRM de Entrevalles.

- Habla solo con el webhook de n8n `entrevalles-app` (flujo "Entrevalles - API app vendedores"), que reenvía al script del CRM (v5) y guarda en `Entrevalles_DATABASE`.
- Cada vendedor entra con su teléfono de EQUIPO y su PIN (EQUIPO, columna I).

## APK
Cada push a `main` compila el APK firmado en GitHub Actions y lo publica en **Releases** (`Entrevalles-CRM-v1.0.N.apk`).
El número de versión sube solo, así que el APK nuevo se instala encima del anterior sin perder la sesión.

Secretos del repo (ya configurados): `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
Variable opcional: `API_URL` (si el webhook vive en otro n8n). Por defecto: `https://n8n.aicanijo.com/webhook/entrevalles-app`.

**No pierdas la llave de firma**: si cambia, los teléfonos tienen que desinstalar la app para instalar la nueva.

## Desarrollo local
```bash
npm install
npm run dev        # en el navegador, ancho de celular
npm run build
```
