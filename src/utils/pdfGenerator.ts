import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  CompetitionConfig,
  GIT,
  PoolInspectionReport,
  ReceptionRecord,
  Swimmer,
} from '../types/swimControl';
import { calculateGitRanks } from './swimMeetEngine';

export interface ProgramReportPdfOptions {
  config: CompetitionConfig;
  gits: GIT[];
  selectedDay: 1 | 2;
  reportType: 'programa' | 'resultados';
}

function sanitizeFilenameSegment(input: string): string {
  return (
    input
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'documento'
  );
}

/**
 * Triggers a direct client-side file download via Blob URL.
 * Works reliably inside sandboxed iframes and after async button animations.
 */
export function triggerPdfBlobDownload(doc: jsPDF, filename: string): void {
  const blob = doc.output('blob');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Builds an official multi-page PDF for either the Meet Program or Official Results (Day 1 or Day 2).
 */
export function buildProgramOrResultsPdfDoc({
  config,
  gits,
  selectedDay,
  reportType,
}: ProgramReportPdfOptions): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;

  const dayGits = gits
    .filter((g) => g.day === selectedDay)
    .sort((a, b) => a.gitNumber - b.gitNumber);

  const dayDate = selectedDay === 1 ? config.day1Date : config.day2Date;
  const dayName = selectedDay === 1 ? config.day1Name : config.day2Name;
  const brandName = config.brandName || 'SWIMCONTROL';
  const docSubtitle =
    reportType === 'programa'
      ? 'PROGRAMA OFICIAL DE SERIES Y GITS'
      : 'REPORTE OFICIAL DE RESULTADOS Y POSICIONES';

  // Header Banner
  doc.setFillColor(15, 23, 42); // Slate 900
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(2, 132, 199); // Sky 600 accent strip
  doc.rect(0, 34, pageWidth, 1.8, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(config.name.toUpperCase(), margin, 13, { maxWidth: pageWidth - 65 });

  doc.setFontSize(9.5);
  doc.setTextColor(125, 211, 252);
  doc.text(`${brandName} · ${docSubtitle}`, margin, 21);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  doc.text(
    `${config.poolName} · Alberca ${config.poolLengthMeters}m (${config.lanesCount} Carriles)`,
    margin,
    27.5
  );

  // Day pill on right
  doc.setFillColor(3, 105, 161);
  doc.roundedRect(pageWidth - margin - 42, 8, 42, 8, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(`DIA ${selectedDay} EXCLUSIVO`, pageWidth - margin - 21, 13.2, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(226, 232, 240);
  doc.text(dayDate, pageWidth - margin, 21.5, { align: 'right' });
  doc.text(dayName, pageWidth - margin, 27, { align: 'right', maxWidth: 68 });

  let cursorY = 43;

  if (dayGits.length === 0) {
    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(10);
    doc.text(
      `No hay series (GITs) registradas para el Día ${selectedDay}.`,
      pageWidth / 2,
      cursorY + 12,
      { align: 'center' }
    );
    cursorY += 28;
  } else {
    for (const git of dayGits) {
      const rankedLanes = calculateGitRanks(git.lanes);
      const displayLanes =
        reportType === 'resultados'
          ? [...rankedLanes].sort((a, b) => {
              const rankA = a.rank ?? null;
              const rankB = b.rank ?? null;
              if (rankA !== null && rankB !== null) return rankA - rankB;
              if (rankA !== null) return -1;
              if (rankB !== null) return 1;
              return a.lane - b.lane;
            })
          : [...git.lanes].sort((a, b) => a.lane - b.lane);

      if (cursorY > pageHeight - 48) {
        doc.addPage();
        cursorY = 18;
      }

      // GIT Section Header Bar
      doc.setFillColor(241, 245, 249);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(margin, cursorY, pageWidth - margin * 2, 9, 1.5, 1.5, 'FD');

      doc.setFillColor(30, 58, 138);
      doc.roundedRect(margin + 2, cursorY + 1.5, 18, 6, 1, 1, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.text(git.gitName, margin + 11, cursorY + 5.5, { align: 'center' });

      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      const specialTag = git.isSpecial ? ' [Prueba Especial]' : '';
      doc.text(`${git.styleName}${specialTag}`, margin + 23, cursorY + 5.7);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text(
        `Rama: ${git.gender} · Cat: ${git.ageRange}`,
        pageWidth - margin - 3,
        cursorY + 5.7,
        { align: 'right' }
      );

      cursorY += 10.5;

      const headColumns =
        reportType === 'resultados'
          ? [['Lugar', 'Carril', 'Participante', 'Edad', 'Tipo', 'Inscripción', 'Tiempo Oficial']]
          : [['Carril', 'Participante', 'Edad', 'Tipo', 'Tiempo Inscripción']];

      const bodyRows = displayLanes.map((lane) => {
        const isProf = lane.swimmerType === 'profesor';
        const isNS = lane.isNS || lane.attendance === 'ns';
        const tipoLabel = isProf ? 'Profesor' : 'Competidor';
        const officialVal = isNS
          ? 'NS'
          : lane.officialTime && lane.officialTime !== '00:00.00'
          ? lane.officialTime
          : 'Pendiente';

        if (reportType === 'resultados') {
          const rankVal = lane.rank ? `${lane.rank}º` : '—';
          return [
            rankVal,
            `Carril ${lane.lane}`,
            lane.swimmerName,
            `${lane.age}`,
            tipoLabel,
            lane.entryTime || '00:00.00',
            officialVal,
          ];
        }

        return [
          `Carril ${lane.lane}`,
          lane.swimmerName,
          `${lane.age}`,
          tipoLabel,
          lane.entryTime || '00:00.00',
        ];
      });

      autoTable(doc, {
        startY: cursorY,
        margin: { left: margin, right: margin },
        head: headColumns,
        body: bodyRows,
        theme: 'grid',
        styles: {
          fontSize: 8,
          cellPadding: 2.2,
          textColor: [30, 41, 59],
          lineColor: [226, 232, 240],
          lineWidth: 0.2,
        },
        headStyles: {
          fillColor: [248, 250, 252],
          textColor: [51, 65, 85],
          fontStyle: 'bold',
        },
        didParseCell: (data) => {
          if (data.section === 'body') {
            const lane = displayLanes[data.row.index];
            if (lane?.swimmerType === 'profesor') {
              data.cell.styles.fillColor = [239, 246, 255];
              data.cell.styles.textColor = [30, 58, 138];
              data.cell.styles.fontStyle = 'bold';
            }
            if (reportType === 'resultados' && data.column.index === 0 && lane?.rank) {
              if (lane.rank === 1) {
                data.cell.styles.fillColor = [254, 243, 199];
                data.cell.styles.textColor = [146, 64, 14];
                data.cell.styles.fontStyle = 'bold';
              } else if (lane.rank === 2) {
                data.cell.styles.fillColor = [226, 232, 240];
                data.cell.styles.textColor = [15, 23, 42];
                data.cell.styles.fontStyle = 'bold';
              } else if (lane.rank === 3) {
                data.cell.styles.fillColor = [254, 215, 170];
                data.cell.styles.textColor = [124, 45, 18];
                data.cell.styles.fontStyle = 'bold';
              }
            }
          }
        },
      });

      const finalY = (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY;
      cursorY = (finalY ?? cursorY + 24) + 6;
    }
  }

  // Official Signatures Footer Block
  if (cursorY > pageHeight - 36) {
    doc.addPage();
    cursorY = 26;
  } else {
    cursorY = Math.max(cursorY + 6, pageHeight - 38);
  }

  const colW = (pageWidth - margin * 2 - 16) / 3;
  const sigLabels = [
    ['Juez Árbitro General', 'Comité Organizador FINA'],
    ['Jefe de Cronometristas', 'Mesa de Control Oficial'],
    ['Oficina Mayor de Jueces', 'Pase de Lista y Resultados'],
  ];

  sigLabels.forEach(([title, sub], idx) => {
    const x = margin + idx * (colW + 8);
    doc.setDrawColor(100, 116, 139);
    doc.line(x, cursorY, x + colW, cursorY);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    doc.text(title, x + colW / 2, cursorY + 4.5, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text(sub, x + colW / 2, cursorY + 8.5, { align: 'center' });
  });

  // Page numbers across all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `${brandName} · Documento Oficial · Página ${p} de ${totalPages}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: 'center' }
    );
  }

  return doc;
}

export function downloadProgramOrResultsPdf(options: ProgramReportPdfOptions): string {
  const doc = buildProgramOrResultsPdfDoc(options);
  const filename = `swimcontrol-${options.reportType}-dia${options.selectedDay}.pdf`;
  triggerPdfBlobDownload(doc, filename);
  return filename;
}

/**
 * Builds an official FINA / World Aquatics Pool Inspection Certificate PDF.
 */
export function buildPoolCertificatePdfDoc(
  inspection: PoolInspectionReport,
  config?: CompetitionConfig
): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const brandName = config?.brandName || 'SWIMCONTROL';

  // Header
  doc.setFillColor(6, 78, 59); // Emerald 900
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(16, 185, 129); // Emerald 500
  doc.rect(0, 34, pageWidth, 1.8, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14.5);
  doc.text('CERTIFICADO TÉCNICO DE ALBERCA DE COMPETENCIA', margin, 13.5);

  doc.setFontSize(9);
  doc.setTextColor(167, 243, 208);
  doc.text(
    `${brandName} · Auditoría Reglamentaria FINA / World Aquatics`,
    margin,
    20.5
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(236, 253, 245);
  doc.text(
    `Instalación: ${inspection.poolName} · Fecha: ${inspection.date}`,
    margin,
    27.5
  );

  // Status Banner
  let cursorY = 42;
  if (inspection.competitionReady) {
    doc.setFillColor(236, 253, 245);
    doc.setDrawColor(16, 185, 129);
    doc.roundedRect(margin, cursorY, pageWidth - margin * 2, 11, 2, 2, 'FD');
    doc.setTextColor(6, 95, 70);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(
      'DICTAMEN OFICIAL: ALBERCA APTA PARA COMPETENCIA',
      pageWidth / 2,
      cursorY + 7,
      { align: 'center' }
    );
  } else {
    doc.setFillColor(254, 242, 242);
    doc.setDrawColor(239, 68, 68);
    doc.roundedRect(margin, cursorY, pageWidth - margin * 2, 11, 2, 2, 'FD');
    doc.setTextColor(153, 27, 27);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(
      'DICTAMEN OFICIAL: REQUIERE AJUSTES TÉCNICOS PREVIOS',
      pageWidth / 2,
      cursorY + 7,
      { align: 'center' }
    );
  }

  cursorY += 16;

  // 3 Physical/Chemical Reading Cards
  const cardW = (pageWidth - margin * 2 - 8) / 3;
  const metrics = [
    { label: 'Temperatura del Agua', value: inspection.waterTemp, range: 'Estándar: 25.0 - 28.0 °C' },
    { label: 'Nivel de pH', value: inspection.waterPh, range: 'Estándar: 7.2 - 7.6 pH' },
    { label: 'Cloro Libre Residual', value: inspection.chlorinePpm, range: 'Estándar: 1.0 - 3.0 ppm' },
  ];

  metrics.forEach((m, idx) => {
    const x = margin + idx * (cardW + 4);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(x, cursorY, cardW, 20, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(m.label.toUpperCase(), x + 4, cursorY + 6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text(m.value || '—', x + 4, cursorY + 13.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(100, 116, 139);
    doc.text(m.range, x + 4, cursorY + 18);
  });

  cursorY += 26;

  // Inspection Checklist Table
  const statusLabels: Record<string, string> = {
    conforme: 'CONFORME',
    observacion: 'OBSERVACIÓN',
    no_conforme: 'NO CONFORME',
  };

  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin },
    head: [['Categoría', 'Parámetro Evaluado', 'Estándar', 'Medición', 'Dictamen', 'Notas']],
    body:
      inspection.items.length > 0
        ? inspection.items.map((item) => [
            item.category,
            item.parameter,
            item.requiredStandard,
            item.measuredValue,
            statusLabels[item.status] || item.status,
            item.notes || '—',
          ])
        : [['—', 'Sin parámetros registrados', '—', '—', '—', '—']],
    theme: 'grid',
    styles: {
      fontSize: 7.5,
      cellPadding: 2.3,
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 4) {
        const val = String(data.cell.raw || '');
        if (val === 'CONFORME') {
          data.cell.styles.fillColor = [236, 253, 245];
          data.cell.styles.textColor = [6, 95, 70];
          data.cell.styles.fontStyle = 'bold';
        } else if (val === 'OBSERVACIÓN') {
          data.cell.styles.fillColor = [254, 243, 199];
          data.cell.styles.textColor = [146, 64, 14];
          data.cell.styles.fontStyle = 'bold';
        } else if (val === 'NO CONFORME') {
          data.cell.styles.fillColor = [254, 226, 226];
          data.cell.styles.textColor = [153, 27, 27];
          data.cell.styles.fontStyle = 'bold';
        }
      }
    },
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY;
  cursorY = (finalY ?? cursorY + 40) + 8;

  // Observations Box
  if (inspection.observations) {
    if (cursorY > pageHeight - 54) {
      doc.addPage();
      cursorY = 20;
    }
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin, cursorY, pageWidth - margin * 2, 18, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    doc.text('Observaciones del Inspector:', margin + 4, cursorY + 5.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(inspection.observations, margin + 4, cursorY + 11, {
      maxWidth: pageWidth - margin * 2 - 8,
    });
    cursorY += 24;
  }

  // Inspector Signatures
  if (cursorY > pageHeight - 34) {
    doc.addPage();
    cursorY = 30;
  } else {
    cursorY = Math.max(cursorY + 10, pageHeight - 36);
  }

  const sigW = (pageWidth - margin * 2 - 14) / 2;
  doc.setDrawColor(100, 116, 139);
  doc.line(margin, cursorY, margin + sigW, cursorY);
  doc.line(margin + sigW + 14, cursorY, pageWidth - margin, cursorY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(inspection.inspectorName || 'Inspector Técnico', margin + sigW / 2, cursorY + 5, { align: 'center' });
  doc.text('Juez Árbitro General', margin + sigW + 14 + sigW / 2, cursorY + 5, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(inspection.inspectorRole || 'Certificación Técnica', margin + sigW / 2, cursorY + 9.5, { align: 'center' });
  doc.text('Visto Bueno de Competencia', margin + sigW + 14 + sigW / 2, cursorY + 9.5, { align: 'center' });

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `${brandName} · Certificado Técnico de Alberca · Página ${p} de ${totalPages}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: 'center' }
    );
  }

  return doc;
}

export function downloadPoolCertificatePdf(
  inspection: PoolInspectionReport,
  config?: CompetitionConfig
): string {
  const doc = buildPoolCertificatePdfDoc(inspection, config);
  const safeDate = sanitizeFilenameSegment(inspection.date || 'oficial');
  const filename = `swimcontrol-certificado-alberca-${safeDate}.pdf`;
  triggerPdfBlobDownload(doc, filename);
  return filename;
}

/**
 * Builds an official vertical A6 Participant Credential Badge PDF.
 */
export function buildCredentialPdfDoc(
  record: ReceptionRecord,
  swimmer?: Swimmer,
  brandName = 'SWIMCONTROL'
): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a6' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const isProf = record.type === 'profesor';

  // Top Header Band
  if (isProf) {
    doc.setFillColor(30, 58, 138); // Royal blue for professors
  } else {
    doc.setFillColor(15, 23, 42); // Slate 900 for competitors
  }
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(14, 165, 233);
  doc.rect(0, 34, pageWidth, 2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(brandName, pageWidth / 2, 13, { align: 'center' });

  doc.setFontSize(8.5);
  doc.setTextColor(186, 230, 253);
  doc.text('CREDENCIAL OFICIAL DE COMPETENCIA', pageWidth / 2, 20.5, { align: 'center' });

  // Role badge
  doc.setFillColor(isProf ? 29 : 2, isProf ? 78 : 132, isProf ? 216 : 199);
  doc.roundedRect(pageWidth / 2 - 26, 24.5, 52, 6.5, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7.5);
  doc.text(isProf ? 'PROFESOR COMPETIDOR' : 'COMPETIDOR OFICIAL', pageWidth / 2, 28.8, { align: 'center' });

  // Participant Name & Number
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(record.swimmerName, pageWidth / 2, 48, { align: 'center', maxWidth: pageWidth - 16 });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(
    `No. ${record.swimmerNumber} · ${record.age} años · Rama ${record.gender === 'mujer' ? 'Femenil' : 'Varonil'}`,
    pageWidth / 2,
    56,
    { align: 'center' }
  );

  // Info Card
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(10, 63, pageWidth - 20, 44, 2.5, 2.5, 'FD');

  const lines: Array<[string, string]> = [
    ['Pulsera Acceso:', record.braceletCode || 'Pendiente'],
    ['Check-In:', record.checkedIn ? `Confirmado (${record.checkedInAt || 'OK'})` : 'Pendiente'],
    ['Kit Entregado:', record.kitDelivered ? 'Entregado completo' : 'Por entregar'],
    ['Carta Responsiva:', record.medicalWaiverSigned ? 'Firmada' : 'Pendiente'],
    [
      'Estatus Pago:',
      record.paymentStatus === 'exento_profesor'
        ? 'Exento (Profesor)'
        : record.paymentStatus === 'pagado'
        ? `Pagado ($${record.paymentAmount})`
        : 'Pendiente',
    ],
    ['Emergencias:', `${record.emergencyContactName} (${record.emergencyContactPhone})`],
  ];

  let y = 70;
  lines.forEach(([k, v]) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text(k, 14, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    doc.text(v, 43, y, { maxWidth: pageWidth - 56 });
    y += 6.2;
  });

  // Styles Registered
  if (swimmer && swimmer.styles.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(2, 132, 199);
    doc.text('PRUEBAS INSCRITAS:', 10, 116);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(51, 65, 85);
    const styleNames = swimmer.styles.map((s) => `${s.styleName} (${s.entryTime})`).join(' · ');
    doc.text(styleNames, 10, 121.5, { maxWidth: pageWidth - 20 });
  }

  // Footer Code
  doc.setDrawColor(203, 213, 225);
  doc.line(10, pageHeight - 16, pageWidth - 10, pageHeight - 16);
  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(`ID: SWIMCTRL-${record.swimmerId}`, 10, pageHeight - 9.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Fosa Oficial · 6 Carriles', pageWidth - 10, pageHeight - 9.5, { align: 'right' });

  return doc;
}

export function downloadCredentialPdf(
  record: ReceptionRecord,
  swimmer?: Swimmer,
  brandName = 'SWIMCONTROL'
): string {
  const doc = buildCredentialPdfDoc(record, swimmer, brandName);
  const safeName = sanitizeFilenameSegment(record.swimmerName);
  const filename = `swimcontrol-credencial-${safeName}.pdf`;
  triggerPdfBlobDownload(doc, filename);
  return filename;
}
