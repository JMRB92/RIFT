# RIFT 1.1 — validación de entrega

RIFT 1.1 muestra una ventana por enfrentamiento, explica las condiciones de la misión y describe los efectos de reclutar, usar habilidades, perder aliados y descansar. El motor comunica la cara real del dado a la interfaz. El modo manual es el predeterminado y la IA espera a que se cierre la ventana.

La sala online publica el informe junto con la revisión de la partida. Los informes usan cartas visibles y recuentos de mano. El descarte privado se publica como recuento y cada cliente cierra sus ventanas de forma independiente.

## Pruebas ejecutadas

- 1.210 pruebas de Node.js superadas, incluidas las seis caras del dado, el comodín y los siete tipos de habilidad. La distribución y la comprobación de sintaxis también finalizaron correctamente.
- Chromium a 390 y 1.280 píxeles en Elemental, Multiverse y Beasts. Se comprobaron ventanas de reclutamiento y combate, partidas completas y entrenamiento. También se comprobaron los tres ritmos, la espera de la IA, la carga de una partida anterior con `rift-save-25` y la actualización de la caché PWA con arranque sin conexión.
- Firebase Emulator con autenticación y Firestore. Se comprobaron los permisos de manos y la sincronización de revisiones. Dos contextos Chromium completaron una partida con ventanas manuales, informes iguales, manos privadas y el mismo resultado final. Esta prueba usó el emulador.
- Se conservaron las reglas, el catálogo de 300 cartas, sus ilustraciones, el icono oficial, el almacenamiento local y el modelo gratuito.

La versión 1.1 entra en mantenimiento. La aplicación está disponible en [GitHub Pages](https://jmrb92.github.io/RIFT/).
