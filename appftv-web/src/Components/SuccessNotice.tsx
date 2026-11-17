import { CheckCircle2, X } from 'lucide-react';

interface Props { description: string; onDismiss: () => void }
export function SuccessNotice({ description, onDismiss }: Props) {
  return (
    <div className="success-notice" role="status">
      <CheckCircle2 size={23} aria-hidden="true" />
      <div><strong>Horário reservado!</strong><p>{description}</p></div>
      <button type="button" aria-label="Dispensar confirmação" onClick={onDismiss}><X size={19}/></button>
    </div>
  );
}
