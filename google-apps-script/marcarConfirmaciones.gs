function marcarConfirmaciones() {
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Respuestas de formulario 1");
  const datos = hoja.getDataRange().getValues();
  const subjectFiltro = "Django Girls Colombia - ¡Has sido aceptada!";
  
  // 1. Definir el nombre de la etiqueta (asegúrate de que ya exista en Gmail)
  const etiquetaNombre = "DG Virtual Colombia 2026"; 
  let etiqueta = GmailApp.getUserLabelByName(etiquetaNombre);
  
  // Si la etiqueta no existe, el script la crea automáticamente
  if (!etiqueta) {
    etiqueta = GmailApp.createLabel(etiquetaNombre);
  }

  const threads = GmailApp.search(`subject:"${subjectFiltro}" newer_than:2d`);
  
  threads.forEach(thread => {
    const mensajes = thread.getMessages();
    let yaConfirmado = false;

    mensajes.forEach(msg => {
      // Solo procesamos si el mensaje está en Recibidos (es una respuesta del usuario).
      // Sin este filtro, el correo que TÚ enviaste también se revisa: si su texto
      // contiene "confirm" (ej. "responde para confirmar tu cupo"), marcaría como
      // confirmada a una persona que nunca respondió.
      if (!msg.isInInbox()) return;

      const remitente = msg.getFrom().toLowerCase();
      const cuerpo = msg.getPlainBody().toLowerCase().trim();

      if (cuerpo.includes("confirm")) {
        for (let i = 1; i < datos.length; i++) {
          const fila = datos[i];
          const correoFila = (fila.find(c => c && c.toString().includes("@")) || "").toLowerCase();
          const currentValue = fila[32]; // Columna AF (Índice 32)
          
          if (correoFila && remitente.includes(correoFila) && (!currentValue || currentValue === '')) {
            hoja.getRange(i + 1, 33).setValue("Confirmó"); // Columna AG
            hoja.getRange(i + 1, 36).setValue("Actualizado desde script"); // Columna AJ
            yaConfirmado = true;
            break;
          }
        }
      }
    });

    // 2. Si el hilo fue confirmado, le ponemos la etiqueta y lo quitamos de Recibidos (Inbox)
    if (yaConfirmado) {
      thread.addLabel(etiqueta); // Agrega la etiqueta específica
      thread.moveToArchive();    // Lo quita de la bandeja principal
    }
  });
}