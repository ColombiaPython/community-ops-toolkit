function marcarInteresListaDeEspera() {
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Respuestas de formulario 1");
  const datos = hoja.getDataRange().getValues();
  const subjectFiltro = "Django Girls Colombia - Lista de Espera";

  // 1. Definir la etiqueta (usando la misma estructura que el script anterior)
  const etiquetaNombre = "DG Virtual Colombia 2026";
  let etiqueta = GmailApp.getUserLabelByName(etiquetaNombre);
  
  if (!etiqueta) {
    etiqueta = GmailApp.createLabel(etiquetaNombre);
  }

  // Buscar hilos de los últimos 2 días (debe ser mayor que el intervalo del activador)
  const threads = GmailApp.search(`subject:"${subjectFiltro}" newer_than:2d`);

  threads.forEach(thread => {
    const mensajes = thread.getMessages();
    let huboRespuesta = false;

    mensajes.forEach(msg => {
      // Solo procesamos si el mensaje está en Recibidos (es una respuesta del usuario)
      if (!msg.isInInbox()) return;

      const remitente = msg.getFrom().toLowerCase();
      const cuerpo = msg.getPlainBody().toLowerCase().trim();

      if (cuerpo.length > 0) {
        for (let i = 1; i < datos.length; i++) {
          const fila = datos[i];
          const correoFila = (fila.find(c => c && c.toString().includes("@")) || "").toLowerCase();
          const currentValue = datos[i][32]; // Columna AI (Índice 34)

          if (correoFila && remitente.includes(correoFila) && (!currentValue || currentValue === '')) {
            hoja.getRange(i + 1, 33).setValue("Mostró Interés"); // Columna AJ
            hoja.getRange(i + 1, 36).setValue("Actualizado desde script"); // Columna AL
            huboRespuesta = true;
            break;
          }
        }
      }
    });

    // 2. Si detectamos una respuesta válida, etiquetamos y archivamos el hilo
    if (huboRespuesta) {
      thread.addLabel(etiqueta);
      thread.moveToArchive();
    }
  });
}