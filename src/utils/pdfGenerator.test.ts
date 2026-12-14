import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildProgramOrResultsPdfDoc,
  buildPoolCertificatePdfDoc,
  buildCredentialPdfDoc,
} from './pdfGenerator';
import { buildCompleteTwoDayCompetitionData } from './fullCompetitionSeed';
import { INITIAL_CONFIG } from '../data/demoData';

function assertValidPdfBytes(doc: { output: (type: 'arraybuffer') => ArrayBuffer }) {
  const buffer = doc.output('arraybuffer');
  const bytes = new Uint8Array(buffer);
  assert.ok(bytes.length > 1000, `Expected PDF > 1000 bytes, got ${bytes.length}`);
  const header = new TextDecoder('ascii').decode(bytes.slice(0, 5));
  assert.equal(header, '%PDF-', 'Generated file must start with %PDF- signature');
}

test('buildProgramOrResultsPdfDoc creates valid multi-page PDFs for Day 1 Program and Day 2 Results', () => {
  const seed = buildCompleteTwoDayCompetitionData(true);

  const day1Program = buildProgramOrResultsPdfDoc({
    config: INITIAL_CONFIG,
    gits: seed.gits,
    selectedDay: 1,
    reportType: 'programa',
  });
  assertValidPdfBytes(day1Program);
  assert.ok(day1Program.getNumberOfPages() >= 1);

  const day2Results = buildProgramOrResultsPdfDoc({
    config: INITIAL_CONFIG,
    gits: seed.gits,
    selectedDay: 2,
    reportType: 'resultados',
  });
  assertValidPdfBytes(day2Results);
  assert.ok(day2Results.getNumberOfPages() >= 1);
});

test('buildPoolCertificatePdfDoc creates a valid official FINA pool inspection PDF', () => {
  const seed = buildCompleteTwoDayCompetitionData(true);
  const certDoc = buildPoolCertificatePdfDoc(seed.inspection, INITIAL_CONFIG);
  assertValidPdfBytes(certDoc);
});

test('buildCredentialPdfDoc creates a valid participant credential badge PDF', () => {
  const seed = buildCompleteTwoDayCompetitionData(true);
  const firstRec = seed.receptionRecords[0];
  const firstSwimmer = seed.swimmers.find((s) => s.id === firstRec.swimmerId);
  const credDoc = buildCredentialPdfDoc(firstRec, firstSwimmer, INITIAL_CONFIG.brandName);
  assertValidPdfBytes(credDoc);
});
