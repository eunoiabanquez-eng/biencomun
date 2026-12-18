// Pruebas unitarias de configuración por entorno y modo DEBUG solo en desarrollo (historia H2.2).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { isDebugEnabled, loadConfig } from '../../src/shared/config.ts';
import { createLogger } from '../../src/shared/logger.ts';

afterEach(() => {
    vi.restoreAllMocks();
});

describe('Configuración por entorno y modo DEBUG (H2.2)', () => {
    it('habilita DEBUG únicamente en desarrollo cuando DEBUG=true', () => {
        expect(isDebugEnabled({ NODE_ENV: 'development', DEBUG: 'true' })).toBe(true);
        expect(isDebugEnabled({ NODE_ENV: 'development', DEBUG: 'false' })).toBe(false);
        expect(isDebugEnabled({ NODE_ENV: 'production', DEBUG: 'true' })).toBe(false);
        expect(isDebugEnabled({ NODE_ENV: 'production', DEBUG: 'false' })).toBe(false);
    });

    it('loadConfig desactiva debug en producción incluso si DEBUG=true', () => {
        const prodConfig = loadConfig({
            NODE_ENV: 'production',
            DEBUG: 'true',
            PORT: '4000',
            DATABASE_URL: 'postgres://app:app@localhost:5433/app',
        });

        expect(prodConfig).toEqual({
            port: 4000,
            databaseUrl: 'postgres://app:app@localhost:5433/app',
            debug: false,
            isProduction: true,
        });
    });

    it('logger.debug imprime en desarrollo y permanece en silencio en producción', () => {
        const spy = vi.spyOn(console, 'log').mockImplementation(() => { });

        const devLogger = createLogger({ NODE_ENV: 'development', DEBUG: 'true' });
        devLogger.debug('consulta SQL de depuración');
        expect(spy).toHaveBeenCalledTimes(1);
        expect(spy.mock.calls[0]?.[0]).toContain('DEBUG consulta SQL de depuración');

        spy.mockClear();

        const prodLogger = createLogger({ NODE_ENV: 'production', DEBUG: 'true' });
        prodLogger.debug('no debe aparecer en producción');
        expect(spy).not.toHaveBeenCalled();
    });
});