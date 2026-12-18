// Punto de entrada del frontend de biencomun. Solo arranca las pantallas de cada funcionalidad;
// la lógica de cada una vive en su propia carpeta (src/reports, src/users, src/categories…).
import { startReportView } from '../../reports/report.view.ts';

startReportView();