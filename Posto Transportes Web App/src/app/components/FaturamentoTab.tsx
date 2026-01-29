import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Checkbox } from "./ui/checkbox";
import { Printer, FileText, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Document } from "./CaixaTab";
import { Badge } from "./ui/badge";

interface FaturamentoTabProps {
  documents: Document[];
  onUpdateDocuments: (documents: Document[]) => void;
}

export function FaturamentoTab({ documents, onUpdateDocuments }: FaturamentoTabProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const handleToggleSelection = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedIds.size === documents.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(documents.map(doc => doc.id)));
    }
  };

  const handleAnexar = (docId: string, files: FileList | null) => {
    if (!files || files.length === 0) return;

    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    const validFiles: File[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (allowedTypes.includes(file.type)) {
        validFiles.push(file);
      } else {
        toast.error(`Arquivo ${file.name} não é PDF ou imagem`);
      }
    }

    if (validFiles.length > 0) {
      const updatedDocuments = documents.map(doc => {
        if (doc.id === docId) {
          return { ...doc, anexos: [...doc.anexos, ...validFiles] };
        }
        return doc;
      });
      onUpdateDocuments(updatedDocuments);
      toast.success(`${validFiles.length} arquivo(s) anexado(s)`);
    }
  };

  const handleRemoverAnexo = (docId: string, anexoIndex: number) => {
    const updatedDocuments = documents.map(doc => {
      if (doc.id === docId) {
        const novosAnexos = doc.anexos.filter((_, index) => index !== anexoIndex);
        return { ...doc, anexos: novosAnexos };
      }
      return doc;
    });
    onUpdateDocuments(updatedDocuments);
    toast.success("Anexo removido");
  };

  const handleCancelar = () => {
    if (selectedIds.size === 0) {
      toast.error("Selecione pelo menos um documento");
      return;
    }

    const updatedDocuments = documents.map(doc => {
      if (selectedIds.has(doc.id)) {
        return { ...doc, status: 'cancelado' as const };
      }
      return doc;
    });

    onUpdateDocuments(updatedDocuments.filter(doc => doc.status !== 'cancelado'));
    setSelectedIds(new Set());
    toast.success(`${selectedIds.size} documento(s) cancelado(s)`);
  };

  const handleImprimirEspelho = () => {
    if (selectedIds.size === 0) {
      toast.error("Selecione pelo menos um documento");
      return;
    }

    const selectedDocs = documents.filter(doc => selectedIds.has(doc.id));
    
    const conteudoImpressao = `
      <html>
        <head>
          <title>Espelho de Documentos</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { text-align: center; }
            .documento { border: 2px solid #333; padding: 15px; margin-bottom: 20px; page-break-after: always; }
            .campo { margin: 10px 0; }
            .label { font-weight: bold; }
            .anexos { margin-top: 15px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
          </style>
        </head>
        <body>
          <h1>Espelho de Documentos - Faturamento</h1>
          ${selectedDocs.map(doc => `
            <div class="documento">
              <h2>Documento #${doc.numeroCte}</h2>
              <div class="campo"><span class="label">Número CT-e:</span> ${doc.numeroCte}</div>
              <div class="campo"><span class="label">Empresa:</span> ${doc.empresa}</div>
              <div class="campo"><span class="label">Código de Verificação:</span> ${doc.codigoVerificacao}</div>
              <div class="campo"><span class="label">Tipo de Documento:</span> ${doc.tipoDocumento}</div>
              ${doc.peso ? `<div class="campo"><span class="label">Peso:</span> ${doc.peso} kg</div>` : ''}
              <div class="campo"><span class="label">Valor:</span> R$ ${doc.valor.toFixed(2)}</div>
              <div class="campo"><span class="label">Data Lançamento:</span> ${new Date(doc.dataLancamento).toLocaleDateString('pt-BR')}</div>
              ${doc.anexos.length > 0 ? `
                <div class="anexos">
                  <span class="label">Anexos:</span>
                  <ul>
                    ${doc.anexos.map(anexo => `<li>${anexo.name} (${(anexo.size / 1024).toFixed(2)} KB)</li>`).join('')}
                  </ul>
                </div>
              ` : ''}
            </div>
          `).join('')}
        </body>
      </html>
    `;

    const janelaImpressao = window.open('', '_blank');
    if (janelaImpressao) {
      janelaImpressao.document.write(conteudoImpressao);
      janelaImpressao.document.close();
      janelaImpressao.print();
    }
  };

  const handleFaturar = () => {
    if (selectedIds.size === 0) {
      toast.error("Selecione pelo menos um documento para faturar");
      return;
    }

    const updatedDocuments = documents.map(doc => {
      if (selectedIds.has(doc.id)) {
        return { ...doc, status: 'faturado' as const };
      }
      return doc;
    });

    onUpdateDocuments(updatedDocuments.filter(doc => doc.status !== 'faturado'));
    setSelectedIds(new Set());
    toast.success(`${selectedIds.size} documento(s) faturado(s) com sucesso`);
  };

  const total = documents.reduce((sum, doc) => sum + doc.valor, 0);
  const totalSelecionado = documents
    .filter(doc => selectedIds.has(doc.id))
    .reduce((sum, doc) => sum + doc.valor, 0);

  return (
    <div className="space-y-6">
      {documents.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-600">Nenhum documento para faturamento</p>
            <p className="text-sm text-gray-500 mt-2">
              Valide documentos na aba Caixa para movê-los para Faturamento
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <CardTitle>Documentos para Faturamento</CardTitle>
                <p className="text-sm text-gray-600 mt-1">
                  Total: R$ {total.toFixed(2)} | Selecionado: R$ {totalSelecionado.toFixed(2)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={handleCancelar}>
                  <X className="mr-2 h-4 w-4" />
                  Cancelar
                </Button>
                <Button variant="outline" onClick={handleImprimirEspelho}>
                  <Printer className="mr-2 h-4 w-4" />
                  Imprimir Espelho
                </Button>
                <Button onClick={handleFaturar}>
                  <FileText className="mr-2 h-4 w-4" />
                  Faturar
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">
                    <Checkbox
                      checked={selectedIds.size === documents.length}
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead>CT-e</TableHead>
                  <TableHead>Empresa</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Peso</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead>Anexos</TableHead>
                  <TableHead className="w-[150px]">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {documents.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.has(doc.id)}
                        onCheckedChange={() => handleToggleSelection(doc.id)}
                      />
                    </TableCell>
                    <TableCell>{doc.numeroCte}</TableCell>
                    <TableCell>{doc.empresa}</TableCell>
                    <TableCell>{doc.tipoDocumento}</TableCell>
                    <TableCell>{doc.peso || '-'}</TableCell>
                    <TableCell className="text-right">R$ {doc.valor.toFixed(2)}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {doc.anexos.map((anexo, index) => (
                          <Badge
                            key={index}
                            variant="secondary"
                            className="text-xs cursor-pointer hover:bg-red-100"
                            onClick={() => handleRemoverAnexo(doc.id, index)}
                          >
                            {anexo.name.substring(0, 15)}...
                            <X className="ml-1 h-3 w-3" />
                          </Badge>
                        ))}
                        {doc.anexos.length === 0 && (
                          <span className="text-sm text-gray-400">Sem anexos</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="relative">
                        <input
                          type="file"
                          id={`file-${doc.id}`}
                          multiple
                          accept=".pdf,image/jpeg,image/png,image/jpg"
                          className="hidden"
                          onChange={(e) => handleAnexar(doc.id, e.target.files)}
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => document.getElementById(`file-${doc.id}`)?.click()}
                        >
                          <Upload className="mr-2 h-4 w-4" />
                          Anexar
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
