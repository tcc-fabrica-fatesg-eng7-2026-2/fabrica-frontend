import { useEffect, useState, type FormEvent } from 'react';
import { Alert } from '../../../shared/components/ui/Alert';
import { Button } from '../../../shared/components/ui/Button';
import { Input } from '../../../shared/components/ui/Input';
import { Modal } from '../../../shared/components/ui/Modal';
import { Select } from '../../../shared/components/ui/Select';
import { ApiProblemError, normalizeUnknownError } from '../../../shared/http/problemDetail';
import { GLOBAL_FILIAL_ID } from '../../iam/types/iam.types';
import type { ParametroResolved } from '../types/cadastros.types';

export interface ParametroEditModalProps {
  parametro: ParametroResolved | null;
  targetFilialId: string;
  isSubmitting: boolean;
  onClose: () => void;
  onSave: (chave: string, filialId: string, valor: string) => Promise<void>;
}

export function ParametroEditModal({
  parametro,
  targetFilialId,
  isSubmitting,
  onClose,
  onSave,
}: ParametroEditModalProps) {
  const [valor, setValor] = useState('');
  const [serverError, setServerError] = useState<ApiProblemError | null>(null);

  useEffect(() => {
    if (!parametro) return;
    setValor(parametro.valor);
    setServerError(null);
  }, [parametro]);

  if (!parametro) return null;

  const effectiveFilial = parametro.porFilial ? targetFilialId : GLOBAL_FILIAL_ID;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    try {
      await onSave(parametro.chave, effectiveFilial, valor);
      onClose();
    } catch (err) {
      setServerError(normalizeUnknownError(err));
    }
  };

  return (
    <Modal
      open={Boolean(parametro)}
      title={`Editar Parâmetro: ${parametro.chave}`}
      subtitle={parametro.descricao}
      onClose={onClose}
      maxWidthClass="max-w-md"
    >
      {serverError && (
        <div className="mb-4">
          <Alert
            variant="error"
            title={serverError.title}
            message={serverError.detail}
            correlationId={serverError.correlationId}
          />
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-slate-600">
          Escopo de gravação:{' '}
          <strong className="text-slate-900">
            {effectiveFilial === GLOBAL_FILIAL_ID ? 'Global (-1)' : effectiveFilial}
          </strong>
        </p>

        {parametro.tipoValor === 'LISTA' && parametro.valoresPermitidos ? (
          <Select
            label="Valor"
            required
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            options={parametro.valoresPermitidos.map((v) => ({ value: v, label: v }))}
          />
        ) : parametro.tipoValor === 'BOOLEAN' ? (
          <Select
            label="Valor"
            required
            value={valor}
            onChange={(e) => setValor(e.target.value)}
            options={[
              { value: 'true', label: 'Habilitado (true)' },
              { value: 'false', label: 'Desabilitado (false)' },
            ]}
          />
        ) : (
          <Input
            label="Valor"
            type={parametro.tipoValor === 'NUMERO' ? 'number' : 'text'}
            required
            value={valor}
            onChange={(e) => setValor(e.target.value)}
          />
        )}

        <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type="submit" loading={isSubmitting}>
            Salvar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
