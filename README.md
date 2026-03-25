# 🥗 ARQ-Salud-Metabólica-MX

**Arquitectura Preventiva y Entorno Urbano**

Este es un MVP (Producto Mínimo Viable) de una aplicación móvil desarrollada con **Expo** y **React Native**. Su objetivo principal es la prevención de riesgos metabólicos mediante el análisis del entorno urbano y la educación del usuario, utilizando el **Índice de Riesgo Metabólico (IARM)**.

---

## 🚀 Cómo ejecutar el proyecto desde cero

Sigue estos pasos para configurar y correr la aplicación en tu entorno local:

### 1. Requisitos previos
*   **Node.js** (Versión 18 o superior recomendada).
*   **npm** o **yarn**.
*   **Expo Go**: Descárgalo en tu celular (iOS o Android) desde la App Store o Play Store.

### 2. Clonar el repositorio
Si aún no tienes el código, clónalo:
```bash
git clone https://github.com/Eddyfals0/ARQ-Salud-Metab-lica-MX.git
cd ARQ-Salud-Metab-lica-MX
```

### 3. Instalación de dependencias
Entra a la carpeta del proyecto e instala los módulos necesarios:
```bash
# Entrar a la carpeta de la app móvil
cd mobile-app

# Instalar dependencias
npm install
```

### 4. Ejecución del proyecto
Inicia el servidor de desarrollo de Expo:
```bash
npx expo start
```

### 5. Visualización
*   **En celular (Recomendado):** Escanea el código QR que aparece en la terminal con la cámara (iOS) o desde la app **Expo Go** (Android).
*   **Con Túnel (Si tienes problemas de red):** Si el QR no carga por estar en redes diferentes o restrictivas (como el Wi-Fi de la uni), usa:
    ```bash
    npx expo start --tunnel
    ```

---

## 🛠️ Tecnologías utilizadas
*   **React Native / Expo**: Framework principal.
*   **TypeScript**: Tipado estático para mayor robustez.
*   **React Native Maps**: Visualización de zonas de riesgo en mapas.
*   **Expo Location**: Obtención de coordenadas GPS.

---

## 🧬 Concepto Principal: IARM
La aplicación utiliza variables territoriales para calcular el riesgo metabólico de una zona:
*   Densidad poblacional
*   Acceso a áreas verdes
*   Equipamiento deportivo
*   Caminabilidad
*   Entorno alimentario

---

## 👥 Equipo
Desarrollado por el **Equipo Capibaras** para la materia de **Computabilidad**.
