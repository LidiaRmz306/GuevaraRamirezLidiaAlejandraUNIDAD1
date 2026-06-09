export class ChatMessage {
  public id: string;
  public sender: 'user' | 'agent';
  public text: string;
  public timestamp: Date;

  constructor(sender: 'user' | 'agent', text: string) {
    this.id = Math.random().toString(36).substring(2, 9);
    this.sender = sender;
    this.text = text;
    this.timestamp = new Date();
  }
}

export class ChatManager {
  private messages: ChatMessage[] = [];
  private listeners: Array<(messages: ChatMessage[]) => void> = [];

  constructor() {
    // Initial welcome message
    this.messages.push(new ChatMessage('agent', '¡Hola! Bienvenido al chat de soporte de PetConnect. ¿En qué te puedo colaborar hoy? Puedes consultarme sobre adopción, vacunas, servicios o la tienda.'));
  }

  public subscribe(listener: (messages: ChatMessage[]) => void): () => void {
    this.listeners.push(listener);
    listener([...this.messages]);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener([...this.messages]);
    }
  }

  public getMessages(): ChatMessage[] {
    return this.messages;
  }

  /**
   * Add message from user and simulate agent response
   */
  public sendMessage(text: string): void {
    if (!text.trim()) return;

    // Add user message
    this.messages.push(new ChatMessage('user', text));
    this.notify();

    // Simulate typing and response
    setTimeout(() => {
      const response = this.generateBotResponse(text);
      this.messages.push(new ChatMessage('agent', response));
      this.notify();
    }, 1000);
  }

  /**
   * Simple keyword-based chatbot responses
   */
  private generateBotResponse(text: string): string {
    const query = text.toLowerCase().trim();

    if (query.includes('adopt') || query.includes('perr') || query.includes('gat') || query.includes('mascota')) {
      return '¡Qué bueno que quieras adoptar! Para ver todas nuestras mascotas listas para un nuevo hogar, ve a la sección "Adoptar". El proceso requiere llenar una solicitud de adopción, validación de tu domicilio y una entrevista rápida de compatibilidad.';
    }

    if (query.includes('tienda') || query.includes('alimento') || query.includes('compr') || query.includes('juguete') || query.includes('precio')) {
      return 'Nuestra tienda PetConnect cuenta con alimentos balanceados premium, juguetes y accesorios. Puedes ver todo en la sección "Tienda". Si compras en línea hoy, el envío a domicilio es gratuito para pedidos mayores a $499.';
    }

    if (query.includes('veterinaria') || query.includes('servicio') || query.includes('vacuna') || query.includes('baño') || query.includes('estetic') || query.includes('vet')) {
      return 'Ofrecemos clínica veterinaria integral (consultas, vacunas, desparasitación) y estética para perros y gatos. Visita la sección "Servicios" para agendar una cita o llámanos directamente al 800-PET-CARE.';
    }

    if (query.includes('ayuda') || query.includes('requisito') || query.includes('horario')) {
      return 'El Centro de Ayuda (sección "Ayuda") detalla nuestros horarios de atención (Lunes a Sábado de 8:00 AM a 8:00 PM y Domingos de 9:00 AM a 5:00 PM). También explica políticas de adopción y garantías en tienda.';
    }

    if (query.includes('registro') || query.includes('crear cuenta') || query.includes('iniciar sesion') || query.includes('cuenta')) {
      return 'Puedes registrarte gratis haciendo clic en "Registrar" en el menú de navegación. Al crear tu cuenta, podrás dar seguimiento a tus solicitudes de adopción, compras e historial clínico de tus mascotas.';
    }

    if (query.includes('hola') || query.includes('buenos dias') || query.includes('buenas tardes')) {
      return '¡Hola! ¿Cómo estás? Dime cómo puedo guiarte por nuestro portal PetConnect el día de hoy.';
    }

    if (query.includes('gracias') || query.includes('adios') || query.includes('chau')) {
      return '¡De nada! Fue un gusto ayudarte. Recuerda que en PetConnect estamos comprometidos con el bienestar de tu mascota. ¡Que tengas un excelente día!';
    }

    return 'Entiendo. Para brindarte una mejor ayuda, ¿podrías indicarme si te refieres a Adopciones, la Tienda de Mascotas, Servicios de Veterinaria o un problema con tu cuenta? También puedes ver el "Mapa del Sitio" para localizar cualquier sección.';
  }

  public clearChat(): void {
    this.messages = [new ChatMessage('agent', 'Chat reiniciado. ¿En qué te puedo colaborar?')];
    this.notify();
  }
}
