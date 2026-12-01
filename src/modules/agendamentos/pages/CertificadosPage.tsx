import { CheckSquare, Download, Eye } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../../../shared/components/ToastProvider';
import { Alert } from '../../../shared/components/ui/Alert';
import { Badge } from '../../../shared/components/ui/Badge';
import { Button } from '../../../shared/components/ui/Button';
import { EmptyState } from '../../../shared/components/ui/EmptyState';
import { Input } from '../../../shared/components/ui/Input';
import { Pagination } from '../../../shared/components/ui/Pagination';
import { Select } from '../../../shared/components/ui/Select';
import { Spinner } from '../../../shared/components/ui/Spinner';
import { normalizeUnknownError } from '../../../shared/http/problemDetail';
import { useAuth } from '../../iam/context/AuthContext';
import { isGlobalAdmin } from '../../iam/types/iam.types';
import { certificadosApi } from '../api/certificadosApi';
import { CertificadoDetailModal } from '../components/CertificadoDetailModal';
import { ValidarCertificadoModal } from '../components/ValidarCertificadoModal';
import { useCertificadosList, useValidarCertificado } from '../hooks/useCertificados';
import type { Certificado, StatusValidacaoCertificado } from '../types/scheduling.types';

export function CertificadosPage() {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();
  const isGlobal = isGlobalAdmin(user);

  const [q, setQ] = useState('');
  const [statusValidacao, setStatusValidacao] = useState<'' | StatusValidacaoCertificado>('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [validateTarget, setValidateTarget] = useState<Certificado | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [corretivoBanner, setCorretivoBanner] = useState<string | null>(null);

  const listQuery = useCertificadosList({
    filialId: isGlobal ? undefined : user?.filialId,
    q: q.trim() || undefined,
    statusValidacao: statusValidacao || undefined,
    page,
    size,
  });

  const validarMutation = useValidarCertificado();

  const items = listQuery.data?.data ?? [];
  const meta = listQuery.data?.meta;
  const problem = listQuery.isError ? normalizeUnknownError(listQuery.error) : null;

  const handleDownloadPdf = async (cert: Certificado) => {
    setDownloadingId(cert.id);
    try {
      const { blob, filename } = await certificadosApi.downloadPdf(cert.agendamentoId);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename ?? `${cert.numeroCertificado}.pdf`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      showSuccess(`Download do certificado ${cert.numeroCertificado} iniciado.`);
    } catch (err) {
      const errProblem = normalizeUnknownError(err);
      showError(errProblem.detail);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Certificados Metrológicos</h1>
        <p className="mt-1 text-sm text-slate-600">
          Consulte certificados coletados da terceirizada, baixe PDFs autenticados e registre o parecer técnico.
        </p>
      </div>

      {corretivoBanner && (
        <Alert
          variant="warning"
          title="Agendamento Corretivo Criado"
          message={`Certificado reprovado com abertura automática do agendamento corretivo: ${corretivoBanner}`}
        />
      )}

      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-3">
        <div className="sm:col-span-2">
          <Input
            label="Buscar Certificado"
            placeholder="Número do certificado ou TAG..."
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <Select
          label="Status de Validação"
          value={statusValidacao}
          onChange={(e) => {
            setStatusValidacao(e.target.value as '' | StatusValidacaoCertificado);
            setPage(0);
          }}
          options={[
            { value: '', label: 'Todos' },
            { value: 'AGUARDANDO_VALIDACAO', label: 'AGUARDANDO_VALIDACAO' },
            { value: 'APROVADO', label: 'APROVADO' },
            { value: 'REPROVADO', label: 'REPROVADO' },
          ]}
        />
      </div>

      {listQuery.isPending && (
        <div className="flex justify-center rounded-xl border border-slate-200 bg-white py-12">
          <Spinner label="Carregando certificados..." />
        </div>
      )}

      {problem && (
        <Alert
          variant="error"
          title={problem.title}
          message={problem.detail}
          correlationId={problem.correlationId}
          onRetry={() => void listQuery.refetch()}
        />
      )}

      {!listQuery.isPending && !problem && items.length === 0 && (
        <EmptyState
          title="Nenhum certificado encontrado"
          description="Não existem certificados compatíveis com os filtros informados."
        />
      )}

      {!listQuery.isPending && !problem && items.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Nº Certificado / TAG</th>
                  <th className="px-4 py-3">Data Calibração</th>
                  <th className="px-4 py-3">Conformidade Externa</th>
                  <th className="px-4 py-3">Validação</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {items.map((cert) => (
                  <tr key={cert.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs font-bold text-blue-800">
                        {cert.numeroCertificado}
                      </p>
                      <p className="text-xs text-slate-600">{cert.instrumentoTag ?? cert.instrumentoId}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700">
                      {cert.dataCalibracao}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700">
                      {cert.conformidadeExterna ?? '—'}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          cert.statusValidacao === 'APROVADO'
                            ? 'success'
                            : cert.statusValidacao === 'REPROVADO'
                              ? 'danger'
                              : 'warning'
                        }
                      >
                        {cert.statusValidacao}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <Button variant="ghost" size="sm" onClick={() => setDetailId(cert.id)}>
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          Detalhes
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          loading={downloadingId === cert.id}
                          onClick={() => void handleDownloadPdf(cert)}
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          Baixar PDF
                        </Button>
                        {cert.statusValidacao === 'AGUARDANDO_VALIDACAO' && (
                          <Button size="sm" onClick={() => setValidateTarget(cert)}>
                            <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                            Validar
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {meta && (
            <Pagination
              page={meta.page}
              size={meta.size}
              totalElements={meta.totalElements}
              totalPages={meta.totalPages}
              onPageChange={setPage}
              onSizeChange={(s) => {
                setSize(s);
                setPage(0);
              }}
            />
          )}
        </div>
      )}

      <CertificadoDetailModal certificadoId={detailId} onClose={() => setDetailId(null)} />

      <ValidarCertificadoModal
        certificado={validateTarget}
        isSubmitting={validarMutation.isPending}
        onClose={() => setValidateTarget(null)}
        onValidate={async (id, payload) => {
          const updated = await validarMutation.mutateAsync({ id, payload });
          if (updated.agendamentoCorretivoId) {
            setCorretivoBanner(updated.agendamentoCorretivoId);
          }
          showSuccess(`Parecer ${updated.statusValidacao} registrado com sucesso.`);
        }}
      />
    </div>
  );
}
