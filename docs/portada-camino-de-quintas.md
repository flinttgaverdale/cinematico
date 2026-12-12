# Portada: el camino de quintas

La portada convierte el trazo de un sendero en una rueda de doce quintas.
La ilustración y el rótulo son vectores locales: no hay fuentes ni imágenes
remotas. El título accesible sigue siendo «Senda Harmonic» y «Entrar al estudio»
conserva su acción y el último espacio visitado. Esta rueda es decorativa;
la rueda interactiva de Inspiración no cambia.

El SVG se incluye en el caché del shell v101 y en la copia de recursos del
proyecto Android. Esta modificación no cambia el motor, la firma ni el APK
publicado.

Comprobación manual: abrir la portada con una ventana móvil y otra de
escritorio, comprobar que el botón queda visible, entrar, cambiar de espacio,
volver a la portada y entrar de nuevo. Tras la primera carga de la web,
repetir en modo sin conexión. CI cubre además la precarga y la recuperación
ante una actualización incompleta.
