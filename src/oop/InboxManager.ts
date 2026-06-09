export class InboxMessage {
  public id: string;
  public sender: string;
  public title: string;
  public content: string;
  public read: boolean;
  public date: Date;

  constructor(sender: string, title: string, content: string, read: boolean = false, dateOffsetMinutes: number = 0) {
    this.id = Math.random().toString(36).substring(2, 9);
    this.sender = sender;
    this.title = title;
    this.content = content;
    this.read = read;
    this.date = new Date(Date.now() - dateOffsetMinutes * 60000);
  }
}

export class InboxManager {
  private static instance: InboxManager | null = null;
  private messages: InboxMessage[] = [];
  private listeners: Array<(messages: InboxMessage[]) => void> = [];

  private constructor() {
    this.loadDefaultMessages();
  }

  public static getInstance(): InboxManager {
    if (!this.instance) {
      this.instance = new InboxManager();
    }
    return this.instance;
  }

  public subscribe(listener: (messages: InboxMessage[]) => void): () => void {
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

  private loadDefaultMessages(): void {
    this.messages = [
      new InboxMessage(
        'PetConnect Adopciones',
        '¡Solicitud Recibida! - Toby',
        'Hola. Hemos recibido tu solicitud para adoptar a Toby (Golden Retriever). Nuestro equipo de adopción evaluará los datos y se pondrá en contacto contigo en las próximas 48 horas para agendar la videollamada de compatibilidad. ¡Gracias por abrir tu corazón a un perrito!',
        false,
        15
      ),
      new InboxMessage(
        'Clínica Veterinaria',
        'Recordatorio de Vacunación',
        'Estimado usuario, te recordamos que la próxima dosis de la vacuna quíntuple para Luna vence la próxima semana. Puedes agendar una cita en nuestra sección de Servicios / Veterinaria.',
        false,
        180
      ),
      new InboxMessage(
        'PetConnect Tienda',
        'Confirmación de Pedido #3948',
        'Tu compra de "Alimento Premium Súper Dog 15kg" y "Rascador de Gatos Deluxe" ha sido procesada con éxito. Tu pedido saldrá de almacén mañana por la mañana. Puedes seguir los detalles del envío con el transportista.',
        true,
        1440
      )
    ];
  }

  public getMessages(): InboxMessage[] {
    return this.messages;
  }

  public getUnreadCount(): number {
    return this.messages.filter(m => !m.read).length;
  }

  public markAsRead(id: string): void {
    const msg = this.messages.find(m => m.id === id);
    if (msg && !msg.read) {
      msg.read = true;
      this.notify();
    }
  }

  public deleteMessage(id: string): void {
    this.messages = this.messages.filter(m => m.id !== id);
    this.notify();
  }

  public addMessage(sender: string, title: string, content: string): void {
    this.messages.unshift(new InboxMessage(sender, title, content));
    this.notify();
  }

  public clearAll(): void {
    this.messages = [];
    this.notify();
  }
}
