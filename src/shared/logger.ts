// Registro mínimo (historia H2.2).
// `debug` solo escribe cuando DEBUG=true y NODE_ENV !== 'production' (analogía moderna de #ifdef DEBUG en C).
// En producción nunca aparece ningún mensaje de depuración, incluso si DEBUG=true estuviera definido.
import { isDebugEnabled } from './config.ts';

function stamp(): string {
  return new Date().toISOString();
}

export function createLogger(env: NodeJS.ProcessEnv = process.env) {
  return {
    info(message: string): void {
      console.log(`${stamp()} INFO  ${message}`);
    },
    error(message: string, error?: unknown): void {
      console.error(`${stamp()} ERROR ${message}`, error ?? '');
    },
    debug(message: string): void {
      if (isDebugEnabled(env)) {
        console.log(`${stamp()} DEBUG ${message}`);
      }
    },
  };
}

export const logger = createLogger();