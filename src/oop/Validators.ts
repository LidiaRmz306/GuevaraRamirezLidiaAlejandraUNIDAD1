// Abstract Base Class for Validation Rules
export abstract class ValidationRule {
  protected errorMessage: string;

  constructor(errorMessage: string) {
    this.errorMessage = errorMessage;
  }

  public abstract validate(value: any, context?: Record<string, any>): string | null;
}

// 1. Required Field Rule
export class RequiredRule extends ValidationRule {
  constructor(errorMessage: string = 'Este campo es obligatorio') {
    super(errorMessage);
  }

  public validate(value: any): string | null {
    if (value === undefined || value === null) return this.errorMessage;
    if (typeof value === 'string' && value.trim() === '') return this.errorMessage;
    if (Array.isArray(value) && value.length === 0) return this.errorMessage;
    return null;
  }
}

// 2. Email Format Rule
export class EmailRule extends ValidationRule {
  private emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  constructor(errorMessage: string = 'Dirección de correo electrónico inválida') {
    super(errorMessage);
  }

  public validate(value: any): string | null {
    if (!value) return null; // Let RequiredRule handle empty check if needed
    return this.emailRegex.test(String(value)) ? null : this.errorMessage;
  }
}

// 3. Password Strength Rule
export class PasswordStrengthRule extends ValidationRule {
  constructor(errorMessage: string = 'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número') {
    super(errorMessage);
  }

  public validate(value: any): string | null {
    if (!value) return null;
    const str = String(value);
    if (str.length < 8) return this.errorMessage;
    
    const hasUpperCase = /[A-Z]/.test(str);
    const hasLowerCase = /[a-z]/.test(str);
    const hasNumbers = /\d/.test(str);
    
    return (hasUpperCase && hasLowerCase && hasNumbers) ? null : this.errorMessage;
  }
}

// 4. Minimum Length Rule
export class MinLengthRule extends ValidationRule {
  private min: number;

  constructor(min: number, errorMessage?: string) {
    super(errorMessage || `Debe tener al menos ${min} caracteres`);
    this.min = min;
  }

  public validate(value: any): string | null {
    if (!value) return null;
    return String(value).length >= this.min ? null : this.errorMessage;
  }
}

// 5. Match Fields Rule (e.g. Confirm Password)
export class MatchRule extends ValidationRule {
  private targetField: string;

  constructor(targetField: string, targetFieldLabel: string, errorMessage?: string) {
    super(errorMessage || `Debe coincidir con el campo ${targetFieldLabel}`);
    this.targetField = targetField;
  }

  public validate(value: any, context?: Record<string, any>): string | null {
    if (!context) return null;
    const targetValue = context[this.targetField];
    return value === targetValue ? null : this.errorMessage;
  }
}

// 6. Human Captcha Verification Rule
export class CaptchaRule extends ValidationRule {
  private expectedAnswer: string;

  constructor(expectedAnswer: string, errorMessage: string = 'El código de verificación es incorrecto') {
    super(errorMessage);
    this.expectedAnswer = expectedAnswer.toLowerCase().trim();
  }

  public validate(value: any): string | null {
    if (!value) return this.errorMessage;
    return String(value).toLowerCase().trim() === this.expectedAnswer ? null : this.errorMessage;
  }
}

// Form Validator - aggregates multiple rules per field
export class FormValidator {
  private rulesMap: Record<string, ValidationRule[]> = {};

  /**
   * Register rules for a field
   */
  public addRule(field: string, rule: ValidationRule): FormValidator {
    if (!this.rulesMap[field]) {
      this.rulesMap[field] = [];
    }
    this.rulesMap[field].push(rule);
    return this; // Enable chaining
  }

  /**
   * Validate all fields in data
   */
  public validate(data: Record<string, any>): Record<string, string> {
    const errors: Record<string, string> = {};

    for (const field in this.rulesMap) {
      const rules = this.rulesMap[field];
      const value = data[field];

      for (const rule of rules) {
        const error = rule.validate(value, data);
        if (error) {
          errors[field] = error;
          break; // Stop at first error for this field
        }
      }
    }

    return errors;
  }
}

// Simulated Backend Response
export class BackendResponse<T = any> {
  public success: boolean;
  public statusCode: number;
  public data: T | null;
  public errors: Record<string, string>;

  constructor(success: boolean, statusCode: number, data: T | null = null, errors: Record<string, string> = {}) {
    this.success = success;
    this.statusCode = statusCode;
    this.data = data;
    this.errors = errors;
  }
}

// Simulated Backend Service
export class MockBackendService {
  private static registeredEmails: Set<string> = new Set([
    'admin@petconnect.com',
    'juan.perez@gmail.com',
    'maria.lopez@yahoo.com'
  ]);

  /**
   * Simulates a POST request for registration with database checks
   */
  public static async registerUser(data: Record<string, any>): Promise<BackendResponse> {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const errors: Record<string, string> = {};

    // 1. Run basic backend validation rules (mimicking backend schemas)
    if (!data.name || data.name.trim().length < 3) {
      errors.name = 'El nombre en el servidor debe tener al menos 3 caracteres.';
    }
    if (!data.email) {
      errors.email = 'El correo electrónico es requerido por el servidor.';
    } else if (this.registeredEmails.has(data.email.toLowerCase().trim())) {
      // Backend business logic check: Unique email
      errors.email = 'Este correo electrónico ya se encuentra registrado en el servidor.';
    }
    if (!data.password || data.password.length < 8) {
      errors.password = 'La contraseña no cumple con los requisitos mínimos de seguridad del backend.';
    }

    if (Object.keys(errors).length > 0) {
      return new BackendResponse(false, 400, null, errors);
    }

    // Success: Add email to simulated DB
    this.registeredEmails.add(data.email.toLowerCase().trim());
    return new BackendResponse(true, 201, {
      message: 'Usuario registrado exitosamente en el servidor.',
      userId: Math.floor(Math.random() * 10000)
    });
  }

  /**
   * Simulates a login request with database checks
   */
  public static async loginUser(data: Record<string, any>): Promise<BackendResponse> {
    await new Promise((resolve) => setTimeout(resolve, 1200));

    const errors: Record<string, string> = {};

    const email = String(data.email || '').toLowerCase().trim();
    const password = String(data.password || '');

    if (!email) errors.email = 'El correo es requerido.';
    if (!password) errors.password = 'La contraseña es requerida.';

    if (Object.keys(errors).length > 0) {
      return new BackendResponse(false, 400, null, errors);
    }

    // Simulation check
    if (!this.registeredEmails.has(email)) {
      return new BackendResponse(false, 401, null, {
        global: 'Las credenciales proporcionadas no coinciden con ningún registro.'
      });
    }

    if (password !== 'Password123' && password !== 'Admin123') {
      return new BackendResponse(false, 401, null, {
        password: 'Contraseña incorrecta en el servidor.'
      });
    }

    return new BackendResponse(true, 200, {
      token: 'jwt-mock-token-' + Math.random().toString(36).substring(2),
      email: email,
      name: email === 'admin@petconnect.com' ? 'Administrador' : 'Usuario PetConnect'
    });
  }

  /**
   * Simulates recovery of password
   */
  public static async recoverPassword(email: string): Promise<BackendResponse> {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    const cleanEmail = email.toLowerCase().trim();
    if (!cleanEmail) {
      return new BackendResponse(false, 400, null, { email: 'Correo requerido.' });
    }

    if (!this.registeredEmails.has(cleanEmail)) {
      return new BackendResponse(false, 404, null, {
        email: 'Este correo no existe en el sistema.'
      });
    }

    return new BackendResponse(true, 200, {
      message: `Enlace de recuperación enviado con éxito a ${cleanEmail}.`
    });
  }
}

// Human Verification Captcha Generator
export interface CaptchaData {
  question: string;
  answer: string;
  imageUrl?: string; // For slider captchas or visual cues
}

export class CaptchaGenerator {
  /**
   * Dynamically generate a math question CAPTCHA
   */
  public static generateMathCaptcha(): CaptchaData {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    const operators = ['+', '-', '*'];
    const op = operators[Math.floor(Math.random() * operators.length)];
    
    let answer = 0;
    switch (op) {
      case '+': answer = num1 + num2; break;
      case '-': answer = num1 - num2; break;
      case '*': answer = num1 * num2; break;
    }

    return {
      question: `¿Cuánto es ${num1} ${op} ${num2}?`,
      answer: String(answer)
    };
  }

  /**
   * Dynamically generate a text CAPTCHA
   */
  public static generateTextCaptcha(length: number = 6): CaptchaData {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Avoid ambiguous chars O, 0, I, 1, l
    let text = '';
    for (let i = 0; i < length; i++) {
      text += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return {
      question: text, // The text itself will be rendered with distortion
      answer: text
    };
  }
}
