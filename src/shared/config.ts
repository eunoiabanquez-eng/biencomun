// Configuración por entorno (Unidad 1 · historia H2.2).
// Equivale a la "compilación condicional" (#ifdef DEBUG) de C: el mismo código se comporta
// distinto según las variables de entorno, sin cambiar una línea. En producción DEBUG se desactiva siempre.

export type Config = {
  readonly port: number;
  readonly databaseUrl: string;
  readonly debug: boolean;
  readonly isProduction: boolean;
};

function required(env: NodeJS.ProcessEnv, name: string): string {
  const value = env[name];
  if (!value) {
    throw new Error(`Falta la variable de entorno ${name}. Copia .env.example a .env y revisa sus valores.`);
  }
  return value;
}

export function isDebugEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.NODE_ENV !== 'production' && env.DEBUG === 'true';
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const isProduction = env.NODE_ENV === 'production';
  return {
    port: Number(env.PORT ?? 3000),
    databaseUrl: required(env, 'DATABASE_URL'),
    debug: isDebugEnabled(env),
    isProduction,
  };
}