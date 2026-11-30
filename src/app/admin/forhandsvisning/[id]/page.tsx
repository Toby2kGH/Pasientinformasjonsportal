import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import PatientInfoSheet from '@/components/patient-info-sheet';
import HospitalSelector from '@/components/hospital-selector';
import ApproveButton from '../../approve-button';

// Forhåndsvisning for godkjennere: viser kuren uansett status, så den kan
// leses før den godkjennes. Ligger under /admin og har samme tilgang.
export const revalidate = 0;

const statusLabel: Record<string, string> = {
  DRAFT: 'Utkast',
  PENDING_REVIEW: 'Til gjennomgang',
  APPROVED: 'Publisert',
  ARCHIVED: 'Arkivert',
};

export default async function PreviewPage({ params }: { params: { id: string } }) {
  const regimen = await prisma.regimen.findUnique({
    where: { id: params.id },
    include: {
      tumorGroup: true,
      patientInfoSections: { orderBy: { sortOrder: 'asc' } },
      sideEffects: { orderBy: { sortOrder: 'asc' } },
      alertInstructions: { orderBy: { sortOrder: 'asc' } },
      premedication: { orderBy: { sortOrder: 'asc' } },
    },
  });
  if (!regimen) notFound();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <nav className="text-sm text-gray-500 mb-4 no-print">
        <Link href="/admin" className="hover:text-medical-blue">← Tilbake til redaksjonsverktøyet</Link>
      </nav>

      <div className="no-print mb-6 bg-amber-50 border border-amber-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-start gap-4">
        <div className="flex-1">
          <p className="font-semibold text-amber-900">
            Forhåndsvisning – status: {statusLabel[regimen.publishStatus]}
          </p>
          <p className="text-sm text-amber-800 mt-0.5">
            Slik ser pasientarket ut. {regimen.publishStatus === 'APPROVED'
              ? 'Kuren er publisert.'
              : 'Kuren er ikke synlig for andre før den er godkjent av to ulike personer.'}
          </p>
          {regimen.approvedByFirst && regimen.publishStatus === 'PENDING_REVIEW' && (
            <p className="text-sm text-amber-800 mt-1">1. godkjenner: {regimen.approvedByFirst}</p>
          )}
        </div>
        <div className="sm:w-64">
          <ApproveButton
            regimenId={regimen.id}
            regimenName={regimen.name}
            publishStatus={regimen.publishStatus}
            approvedByFirst={regimen.approvedByFirst}
          />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 min-w-0">
          <PatientInfoSheet regimen={regimen} />
        </div>
        <aside className="no-print lg:w-72 shrink-0">
          <div id="sykehusvelger" className="scroll-mt-24">
            <HospitalSelector position="sidebar" showSetFavorite />
          </div>
        </aside>
      </div>
    </div>
  );
}
