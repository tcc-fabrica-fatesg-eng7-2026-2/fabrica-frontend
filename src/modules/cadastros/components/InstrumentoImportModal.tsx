import { Upload } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Alert } from '../../../shared/components/ui/Alert';
import { Button } from '../../../shared/components/ui/Button';
import { Modal } from '../../../shared/components/ui/Modal';
import { Select } from '../../../shared/components/ui/Select';
import { ApiProblemError, normalizeUnknownError } from '../../../shared/http/problemDetail';
import { isGlobalAdmin, type Instrumentador } from '../../iam/types/iam.types';
import { useImportInstrumentos } from '../hooks/useInstrumentos';
import type { Filial, ImportacaoRelatorio } from '../types/cadastros.types';

export interface InstrumentoImportModalProps {
  open: boolean;
  currentUser: Instrumentador;
  filiais: Filial[];
  onClose: () => void;
}

const ALLOWED_EXTENSIONS = ['.xlsx', '.csv'];

export function InstrumentoImportModal({
  open,
  currentUser,
  filiais,
  onClose,
}: InstrumentoImportModalProps) {
  const isGlobal = isGlobalAdmin(currentUser);
  const [filialId, setFilialId] = useState(isGlobal ? '' : currentUser.filialId);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<ApiProblemError | null>(null);
  const [report, setReport] = useState<ImportacaoRelatorio | null>(null);

  const importMutation = useImportInstrumentos();

  const handleClose = () => {
    setSelectedFile(null);
    setValidationError(null);
    setServerError(null);
    setReport(null);
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    setServerError(null);

    if (isGlobal && !filialId) {
      setValidationError('Selecione a filial de destino para a importação.');
      return;
    }
    if (!selectedFile) {
      setValidationError('Selecione um arquivo .xlsx ou .csv.');
      return;
    }
    const lowerName = selectedFile.name.toLowerCase();
    if (!ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))) {
      setValidationError('Formato inválido. Envie uma planilha .xlsx ou .csv.');
      return;
    }

    try {
      const result = await importMutation.mutateAsync({
        file: selectedFile,
        filialId: isGlobal ? filialId : undefined,
      });
      setReport(result);
    } catch (err) {
      setServerError(normalizeUnknownError(err));
    }
  };

  return (
    <Modal
      open={open}
      title="Importação em Lote — Planilha AN-NR-MAN-1001"
      subtitle="Envie arquivos .xlsx ou .csv para cadastrar/atualizar instrumentos em massa."
      onClose={handleClose}
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        {validationError && <Alert variant="warning" message={validationError} />}
        {serverError && (
          <Alert
            variant="error"
            title={serverError.title}
            message={serverError.detail}
            correlationId={serverError.correlationId}
          />
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isGlobal && (
            <Select
              label="Filial de destino"
              required
              value={filialId}
              onChange={(e) => setFilialId(e.target.value)}
              options={[
                { value: '', label: 'Selecione a filial...' },
                ...filiais.map((f) => ({ value: f.id, label: f.nome })),
              ]}
            />
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="import-file" className="text-sm font-medium text-slate-700">
              Arquivo (.xlsx ou .csv) <span className="text-red-600">*</span>
            </label>
            <input
              id="import-file"
              type="file"
              accept=".xlsx,.csv"
              onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-blue-700"
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={handleClose} disabled={importMutation.isPending}>
              Fechar
            </Button>
            <Button type="submit" loading={importMutation.isPending}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              Iniciar Importação
            </Button>
          </div>
        </form>

        {report && (
          <div className="space-y-3 border-t border-slate-200 pt-4">
            <h3 className="text-sm font-semibold text-slate-900">Relatório da Importação</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg bg-slate-50 p-3 text-center">
                <p className="text-xs text-slate-500">Total lido</p>
                <p className="text-lg font-bold text-slate-900">{report.totalLidas}</p>
              </div>
              <div className="rounded-lg bg-emerald-50 p-3 text-center">
                <p className="text-xs text-emerald-700">Criados</p>
                <p className="text-lg font-bold text-emerald-900">{report.criados}</p>
              </div>
              <div className="rounded-lg bg-blue-50 p-3 text-center">
                <p className="text-xs text-blue-700">Atualizados</p>
                <p className="text-lg font-bold text-blue-900">{report.atualizados}</p>
              </div>
              <div className="rounded-lg bg-amber-50 p-3 text-center">
                <p className="text-xs text-amber-700">Ignorados</p>
                <p className="text-lg font-bold text-amber-900">{report.ignorados}</p>
              </div>
            </div>

            {report.erros.length > 0 && (
              <div className="overflow-x-auto rounded-lg border border-red-200">
                <table className="min-w-full divide-y divide-red-200 text-left text-xs">
                  <thead className="bg-red-50 font-semibold text-red-900">
                    <tr>
                      <th className="px-3 py-2">Aba</th>
                      <th className="px-3 py-2">Linha</th>
                      <th className="px-3 py-2">TAG</th>
                      <th className="px-3 py-2">Motivo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-red-100 bg-white text-slate-700">
                    {report.erros.map((err, idx) => (
                      <tr key={`${err.aba}-${err.linha}-${idx}`}>
                        <td className="px-3 py-2">{err.aba}</td>
                        <td className="px-3 py-2 font-mono">{err.linha}</td>
                        <td className="px-3 py-2 font-mono">{err.tag ?? '—'}</td>
                        <td className="px-3 py-2 text-red-700">{err.motivo}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
