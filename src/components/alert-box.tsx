'use client';

import { AlertUrgency } from '@prisma/client';
import { alertUrgencyLabel, alertUrgencyColor } from '@/lib/utils';
import { AlertTriangle, Phone, Clock, Info } from 'lucide-react';
import { useHospital } from '@/lib/hospital-context';

interface AlertInstruction {
  urgency: AlertUrgency;
  instruction: string;
  action: string;
  sortOrder: number;
}

interface AlertBoxProps {
  alerts: AlertInstruction[];
}

const urgencyOrder: Record<AlertUrgency, number> = {
  EMERGENCY: 0,
  URGENT: 1,
  SOON: 2,
  ROUTINE: 3,
};

const urgencyIcon = (urgency: AlertUrgency) => {
  if (urgency === 'EMERGENCY') return <Phone className="shrink-0" size={18} />;
  if (urgency === 'URGENT') return <AlertTriangle className="shrink-0" size={18} />;
  if (urgency === 'SOON') return <Clock className="shrink-0" size={18} />;
  return <Info className="shrink-0" size={18} />;
};

export default function AlertBox({ alerts }: AlertBoxProps) {
  const { selected } = useHospital();
  const sorted = [...alerts].sort(
    (a, b) => urgencyOrder[a.urgency] - urgencyOrder[b.urgency]
  );

  return (
    <div className="alert-box my-6 border-2 border-red-300 rounded-xl overflow-hidden">
      <div data-keep className="bg-red-600 text-white px-4 py-3 flex items-center gap-2">
        <AlertTriangle size={20} />
        <h3 className="font-serif font-semibold text-base">Når må du kontakte lege?</h3>
      </div>

      {/* Numrene først i boksen, der pasienten leser at de skal ringe – ikke bare bakerst i arket */}
      {selected && (selected.phoneNumber || selected.emergencyPhone) && (
        <div data-keep className="px-4 py-3 bg-white border-b-2 border-red-300 text-base">
          <p className="font-semibold">{selected.hospitalName}</p>
          {selected.phoneNumber && (
            <p>
              {selected.departmentName}: <strong>{selected.phoneNumber}</strong>
              {selected.openingHours ? ` (${selected.openingHours})` : ''}
            </p>
          )}
          {selected.emergencyPhone && (
            <p>Utenom åpningstid: <strong>{selected.emergencyPhone}</strong></p>
          )}
        </div>
      )}

      <div className="divide-y divide-gray-100">
        {sorted.map((alert, i) => (
          <div
            key={i}
            data-urgency={alert.urgency}
            className={`px-4 py-3 flex gap-3 items-start ${alertUrgencyColor(alert.urgency)}`}
          >
            {urgencyIcon(alert.urgency)}
            <div className="flex-1 min-w-0">
              <p className="font-medium text-base">{alert.instruction}</p>
              <p className="text-base mt-0.5">
                <span className="font-semibold">{alertUrgencyLabel(alert.urgency)}:</span>{' '}
                <span>{alert.action}</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
