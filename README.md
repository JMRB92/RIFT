# RIFT 1.0 — mantenimiento

Juego cooperativo de cartas. Versión estable: correcciones de errores y compatibilidad, sin nuevas funcionalidades previstas. Se conserva el formato de partidas y el historial de desarrollo.

# RIFT Alfa 17 — desarrollo
Derivado del ZIP Alfa 16, manifiesto original verificado. Baseline 40/40; regresión 40/40; suite ampliada 142/142. Nuevas pruebas: 90 estados sintéticos de reacción (3 universos × 5 tamaños × 6 fases), 9 pruebas de selección IA, 3 de recarga. No son partidas completas ni simulaciones masivas. IA enumera poderes y difícil pondera misiones y cargas; no hay búsqueda profunda. Recarga mediante rutas de procedencia reiniciadas por carta o turno; falta validar ciclos complejos. MATRIX.csv inventario de 25 pares aún pendientes de ejecución encadenada. Los informes 8 y 9 duplican 7. Históricos 3015 resultados y 101 pruebas no recuperados. No publicar. Ejecutar node --test engine.test.mjs. Se conservan informes originales y logs de baseline.

## Alfa 18
ZIP Alfa 17 verificado (25 archivos), regresión inicial 142/142. Se añade matriz de 75 casos (15 cadenas directas de reclutamiento y 60 pares en turnos consecutivos), 15 transiciones de amenaza/dado y 3 ciclos triples. Primera ejecución 223/235: 12 errores del fixture de intercambio (seleccionaba al jugador activo); corregido el fixture. IA difícil: anticipación de una acción adicional entre cinco candidatos, con RNG fijo para evaluación, no búsqueda exhaustiva. Recargas: aristas usadas por turno y reinicio de aristas salientes al recargar por carta; política provisional. No se recuperaron las simulaciones históricas. Sin simulaciones masivas nuevas. No publicación.

## Alfa 19
Base ZIP Alfa 18: 30 hashes correctos, 235/235 regresión inicial. Final: 328/328 (93 nuevas: 75 habilidad/poder, 6 desafíos reales, 9 caducidad terminal, 3 ciclos de cinco). Matriz cruzada usa cinco jugadores y poder antes de habilidad; no certifica orden inverso ni todas las ventanas. Limpieza terminal de modificadores y registros de recarga; detección de caminos en grafo de recarga. IA difícil aproxima esperanza con seis muestras equiponderadas y una acción posterior; no modela azar independiente ni información oculta. Sin simulaciones masivas. Resultados históricos Alfa 10 no recuperados. No publicación.

## Alfa 20
Base Alfa 19: 328/328. IA difícil: evaluación inicial de seis muestras equiponderadas para todos los candidatos válidos, antes de anticipar. Nuevas pruebas: 75 orden inverso, 6 intercambio solo, 90 ventanas controladas, 3 legalidad IA en dado, 3 recarga múltiple. La prueba IA no acredita superioridad estratégica ni calibración; las ventanas se preparan artificialmente, no son todas transiciones reales. No se cierran las dos tareas maestras. Sin simulaciones masivas; histórico de 3015 no recuperado.

## Alfa 21
Base ZIP Alfa 20: 39 hashes correctos, 505/505 regresión inicial. 450 pares ordenados de poderes en seis ventanas alcanzadas mediante acciones reales, con cinco jugadores y tres universos; objetivos de bloqueo inexistentes o jefes se rechazan. Tres pruebas de reinicio de recarga por carta: se eliminan aristas entrantes y salientes del receptor, al consumir un recurso nuevo. Primera ejecución 228/453 por amenaza inicial mal configurada (victoria reducía amenaza a 6); corregida amenaza del enemigo inicial a 1. Segunda 453/453; suite completa 958/958. Se mantienen las tareas de habilidades y poderes abiertas: falta verificar específicamente autorrecarga de carta en solitario, caducidad al descansar tras pares, y política de recarga con caminos residuales. IA estratégica se evalúa en fase local, no bloquea por sí misma. No se inicia trabajo de jefes ni simulaciones masivas. Histórico 3015 no recuperado.

## Alfa 22
Base Alfa 21 verificada, 958/958 regresión inicial. Grafo de aristas activas como autoridad para ciclos; se invalidan rutas históricas al consumir carta. 12 pruebas nuevas de cierre y 6 de jefes (escenarios controlados con transiciones reales). Suite final 976/976. Cierre funcional de habilidades y poderes conforme al alcance finito acordado, no certificación exhaustiva de todas las partidas. Jefes y clasificación pendientes; IA estratégica separada. No simulaciones masivas ni publicación.

## Alfa 23
ZIP Alfa 22: 50 hashes correctos; baseline 976/976. Se añade identificador opcional de desafío a la acción para rechazar solicitudes obsoletas; compatibilidad con llamadas locales sin ID (no protege de replay entre desafíos si se omite). 55 pruebas nuevas: 15 cadenas de tres jefes (1–5 jugadores), 3 bloqueo, 12 poderes, 6 finales en desafío, 3 victoria último jefe, 3 prioridad derrota, 3 agotamiento movimiento, 10 clasificación. Clasificación numérica existente de 8 niveles, sin nombres definitivos; máximo del catálogo provisional 70 millones, nivel 8 inalcanzable actualmente. Auditoría estructural inicial de 300 cartas, no balance ni identidad narrativa. Sin simulaciones masivas ni publicación.

## Alfa 24 finalización
Reconstrucción desde ZIP Alfa 23 (56 hashes), porque los archivos disponibles de Alfa 24 eran documentación sin código. Baseline 1031/1031. Diseño integrado: 300 nombres y relatos breves generados por plantillas, 18 facciones, misiones diferenciadas en 9 enemigos por universo, recompensas 1,5/2 M y jefes 5 M. Máximo teórico 86,5 M (13 enemigos de 2 M y 7 de 1,5 M, 10 jefes); no prueba de victoria real. Primera regresión 1028/1031: tres expectativas de recompensa fija obsoletas; original preservado en history, expectativas calculadas a partir de cartas. Final 1337/1337: 300 auditorías individuales, 3 unicidad, 3 límites de recompensa. Misiones con test positivo/negativo sintético, no equilibrio ni jugabilidad completa. Narrativa generada por plantillas, pendiente revisión editorial; no se certifican nuevas tareas maestras. Sin simulaciones masivas ni publicación.

## Alfa 25
Prototipo web local gratuito: menú, configuración, elección de héroes, tablero con acciones, enciclopedia, tutorial, temas CSS, guardado y recuperación, historial en sesión y acciones IA manuales. 15 pruebas nuevas de integración del motor y serialización. Chromium bloquea navegación HTTP y HTTPS interceptada por política administrativa; no se certifica interfaz ni almacenamiento real. Catálogo y balance no modificados. Historial de partidas aún depende de la copia cargada; no hay privacidad de manos frente a observadores locales. Sin publicación.

## Alfa 26
75 firmas de Alfa 25 verificadas. 1370 pruebas Node superadas (18 nuevas). Persistencia con validación de esquema, historial recuperado al abrir, ocultación de mano al cambiar turno y automatización optativa de IA, textos de misión en castellano y cuatro logotipos SVG originales válidos. Se cierran únicamente 34 y 35 (entrega de archivos vectoriales integrados; visualización real pendiente). 21/71. El navegador local está bloqueado por política administrativa; Playwright propio no instalado. Workflow de validación preparado pero no ejecutado en GitHub. No se ha completado la revisión narrativa ni el balance; la privacidad local es visual, no seguridad frente a inspección de almacenamiento. Sin publicación ni simulaciones masivas.

## Alfa 27
Progreso local integrado: XP, niveles, logros, colección de cartas vistas y estadísticas por universo. Mano de IA no visible. 1374 pruebas Node superadas (tests27.log). Las cuatro funcionalidades avanzadas siguen abiertas hasta validar la interfaz y persistencia real en navegador. No se modifican los criterios maestros ni se publica. No se ejecutó CI remoto.

## Alfa 28
1379 pruebas superadas. Fichas legibles, selección directa de cartas y columnas, validación de configuración, bloqueo de acciones con mano oculta, estilos de tableros, animaciones reducidas y PWA inicial. Sin nuevos cierres maestros: navegador bloqueado y PWA no probada offline. 21/71.

Alfa 29: catálogo activo actualizado mediante identities29.mjs; catalog29.json exportado. Se preserva catalog24.json histórico. Pruebas agrupadas en tests29.log. Sin publicación ni simulaciones masivas.

Alfa 30: catálogo editorial completo, historias individuales de enemigos, aceptación por carta y restricción de poderes de IA automática. 1688 pruebas superadas; 25/71 tareas. Sin publicación ni validación navegador.

Alfa 31: ejecutar `node simulate31.mjs simulations31.json` para reproducir el lote de 90 partidas (profundidad 0 para las tres políticas). Resultados originales en simulations31.json/log. 1694 pruebas superadas. No se recuperaron las 3015 simulaciones históricas; no se sustituyen por este lote. Sin publicación.

## Alfa 32
Ajuste experimental de misiones Multiverse y Beasts; equilibrio no certificado (lote de simulación interrumpido por límite de ejecución). Campañas de tres etapas, desafío diario y exportación/importación local integrados, pendientes de aceptación en navegador. 1699 pruebas Node superadas (5 nuevas). Sin nuevos cierres maestros; 26/71. Sin publicación.

## Alfa 33
Editor local de aliados y paquetes JSON de colección, listado de cartas descubiertas. No se integran cartas personalizadas en el motor oficial. 1704 pruebas superadas; tres simulaciones de control, insuficientes para certificar balance. Sin cierres maestros adicionales.

## Alfa 33 — revisión acumulativa
Partidas personalizadas integradas: sustitución de hasta 54 aliados por universo, sin progreso oficial. 1719 pruebas superadas; navegador pendiente. Sin nuevos cierres maestros.

### Alfa 33, revisión 3
Preparación directa de etapas de campaña, filtro de historial, edición y eliminación de cartas personalizadas y restricción de actores IA en sugerencias. Nueve pruebas nuevas; aceptación en navegador pendiente. No se cierran tareas maestras adicionales. Se conserva el inventario de 71 tareas.
