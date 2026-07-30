# Arquitectura de Ayuda Habitat

## Contexto

Ayuda Habitat es una aplicación Android corporativa para tablets, orientada a soporte operativo y autoservicio.

Debe continuar funcionando sin conexión para las guías locales y abrir portales corporativos mediante el navegador del dispositivo.

## Componentes

### Aplicación Android

Responsabilidades:

- ciclo de vida;
- WebView endurecido;
- diagnóstico Wi-Fi;
- detección VPN;
- detección de dispositivos USB;
- apertura segura de enlaces externos.

### Interfaz local

Ubicación:

```text
app/src/main/assets/
```

Tecnologías:

- HTML;
- CSS;
- JavaScript;
- JSON local.

### Puente nativo

El objeto `AndroidDeviceStatus` expone únicamente información necesaria para mostrar estados del dispositivo.

No debe exponer ejecución arbitraria, acceso al sistema de archivos ni credenciales.

## Decisiones

### WebViewAssetLoader

Se utiliza para cargar assets mediante:

```text
https://appassets.androidplatform.net/assets/index.html
```

Se evita `file://` para reducir superficie de ataque.

### Portales externos

Los portales no se cargan dentro del WebView endurecido.

Se abren mediante intents del sistema y una lista explícita de hosts autorizados.

### Enfoque offline-first

Las guías y recursos visuales se distribuyen dentro de la APK.

Las funciones que dependen de Internet se limitan a portales y canales externos.

## Riesgos pendientes

- firma corporativa;
- almacenamiento seguro de la llave de firma;
- pruebas de actualización debug a release;
- distribución y políticas Intune;
- revisión final de accesibilidad;
- definición de telemetría, actualmente inexistente;
- decisión final sobre la sección Office.