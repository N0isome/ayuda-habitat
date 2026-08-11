# Ayuda Habitat

Aplicación Android corporativa, offline-first, diseñada para tablets Lenovo utilizadas por equipos de AFP Habitat.

## Estado actual

La base estable corresponde a la versión `0.5.1.1`.

La aplicación incluye:
-No MAM se refiere a a incrustacion de recursos para la firma de intune 
- diagnóstico nativo de Wi-Fi;
- detección de VPN;
- detección de huellero USB;
- guías de conectividad;
- acceso a portales corporativos;
- resolución de problemas frecuentes;
- acceso a Mesa de Ayuda.

La interfaz se encuentra todavía en proceso de refinamiento. Por esa razón, el proyecto no se etiqueta aún como `1.0.0`.

## Arquitectura

- Android nativo en Java.
- Interfaz offline en HTML, CSS y JavaScript.
- `WebViewAssetLoader` para servir assets locales.
- Puente JavaScript controlado mediante `AndroidDeviceStatus`.
- Enlaces corporativos abiertos externamente.
- Navegación remota bloqueada dentro del WebView.
- `minSdk 26`.
- `targetSdk 36`.

## Requisitos

- Android Studio compatible con AGP 9.3.x.
- JDK compatible con la versión de Android Gradle Plugin configurada.
- Android SDK instalado.
- PowerShell 7 para los scripts operativos.

## Compilación

Desde PowerShell:

```powershell
.\gradlew.bat clean lintDebug assembleDebug
```

APK de depuración:

```text
app\build\outputs\apk\debug\app-debug.apk
```

## Seguridad

El repositorio no debe contener:

- credenciales;
- contraseñas;
- keystores;
- certificados privados;
- `local.properties`;
- APK o AAB;
- respaldos y previews locales.

Consulta `SECURITY.md` y `docs/ARCHITECTURE.md`.

## Estado de publicación

Repositorio previsto como privado.

La firma corporativa de producción y la distribución mediante Intune quedan fuera de esta base de depuración.
