import { useEffect, useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Printer, Check, Trash2 } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import { useAppContext } from "../../context/AppContext";

export interface Document {
  id: string;
  numeroCte: string;
  empresa: string;
  codigoVerificacao: string;
  tipoDocumento: string;
  peso?: string;
  valor: number;
  status: "caixa" | "faturamento" | "faturado" | "cancelado";
  anexos: File[];
  dataLancamento: Date;
  dataConhecimento: string;
}

interface typeEmpresas {
  codemp: number;
  nomefantasia: string;
  razaosocial: string;
}

interface CaixaTabProps {
  onValidateDocuments: (documents: Document[]) => void;
}

export function CaixaTab({ onValidateDocuments }: CaixaTabProps) {
  const [numeroCte, setNumeroCte] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [codigoVerificacao, setCodigoVerificacao] = useState("");
  const [tipoDocumento, setTipoDocumento] = useState("");
  const [peso, setPeso] = useState("");
  const [dataConhecimento, setDataConhecimento] = useState("");
  const [documentos, setDocumentos] = useState<Document[]>([]);
  const { authToken } = useAppContext();
  const [empresas, setEmpresas] = useState<typeEmpresas[]>([]);
  const [loading, isLoading] = useState(false);

  const calcularValor = (tipo: string, peso?: string): number => {
    // Simulação de cálculo de valor
    const valores: Record<string, number> = {
      Adiantamento: 500.0,
      Adiantamento2: 750.0,
      Saldo: peso ? parseFloat(peso) * 2.5 : 0,
      Estadia: 300.0,
    };
    return valores[tipo] || 0;
  };

  const handleIncluir = () => {
    isLoading(true);
    if (
      !numeroCte ||
      !empresa ||
      !codigoVerificacao ||
      !tipoDocumento ||
      !dataConhecimento
    ) {
      toast.error("Por favor, preencha todos os campos obrigatórios");
      isLoading(false);
      return;
    }

    if (tipoDocumento === "Saldo" && !peso) {
      toast.error("Campo 'Peso' é obrigatório para tipo Saldo");
      isLoading(false);
      return;
    }

    const dataISO = new Date(dataConhecimento + "T00:00:00.000Z").toISOString();

    axios
      .request({
        method: "POST",
        url: "/api/other/service.sbr?serviceName=SiteZaqueuSP.buscaCTE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `${authToken?.type} ${authToken?.token}`,
        },
        data: {
          payload: {
            data: dataISO,
            empresa: empresa,
            identificador: codigoVerificacao,
            documento: numeroCte,
            peso: peso || "0",
            tipo: tipoDocumento,
          },
        },
      })
      .then((res) => {
        isLoading(false);
        if (res.data.responseBody.success) {
          console.log(res);
          const valor = calcularValor(tipoDocumento, peso);

          const novoDocumento: Document = {
            id: Date.now().toString(),
            numeroCte,
            empresa,
            codigoVerificacao,
            tipoDocumento,
            peso: tipoDocumento === "Saldo" ? peso : undefined,
            valor,
            status: "caixa",
            anexos: [],
            dataLancamento: new Date(),
            dataConhecimento: dataISO,
          };

          setDocumentos([...documentos, novoDocumento]);

          // Limpar formulário
          setNumeroCte("");
          setEmpresa("");
          setCodigoVerificacao("");
          setTipoDocumento("");
          setPeso("");
          setDataConhecimento("");

          toast.success(`Documento incluído - Valor: R$ ${valor.toFixed(2)}`);
        } else {
          toast.error("Erro ao buscar CTe, verifique os dados informados");
          return;
        }
      })
      .catch((err) => {
        isLoading(false);
        toast.error("Erro ao buscar nome do usuário: " + err);
      });
  };

  const handleRemover = (id: string) => {
    setDocumentos(documentos.filter((doc) => doc.id !== id));
    toast.success("Documento removido");
  };

  const handleImprimir = () => {
    if (documentos.length === 0) {
      toast.error("Nenhum documento para imprimir");
      return;
    }

    // Criar conteúdo para impressão
    const conteudoImpressao = `
      <html>
        <head>
          <title>Relatório de Lançamentos - Caixa</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { text-align: center; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .total { font-weight: bold; text-align: right; margin-top: 20px; }
          </style>
        </head>
        <body>
          <h1>Relatório de Lançamentos - Caixa</h1>
          <p>Data: ${new Date().toLocaleDateString("pt-BR")}</p>
          <table>
            <thead>
              <tr>
                <th>CT-e</th>
                <th>Empresa</th>
                <th>Código Verificação</th>
                <th>Tipo</th>
                <th>Peso</th>
                <th>Valor (R$)</th>
              </tr>
            </thead>
            <tbody>
              ${documentos
                .map(
                  (doc) => `
                <tr>
                  <td>${doc.numeroCte}</td>
                  <td>${doc.empresa}</td>
                  <td>${doc.codigoVerificacao}</td>
                  <td>${doc.tipoDocumento}</td>
                  <td>${doc.peso || "-"}</td>
                  <td>R$ ${doc.valor.toFixed(2)}</td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
          <p class="total">Total: R$ ${documentos
            .reduce((sum, doc) => sum + doc.valor, 0)
            .toFixed(2)}</p>
        </body>
      </html>
    `;

    const janelaImpressao = window.open("", "_blank");
    if (janelaImpressao) {
      janelaImpressao.document.write(conteudoImpressao);
      janelaImpressao.document.close();
      janelaImpressao.print();
    }
  };

  const handleValidar = () => {
    if (documentos.length === 0) {
      toast.error("Nenhum documento para validar");
      return;
    }

    onValidateDocuments(documentos);
    setDocumentos([]);
    toast.success(
      `${documentos.length} documento(s) validado(s) e movido(s) para Faturamento`
    );
  };

  const total = documentos.reduce((sum, doc) => sum + doc.valor, 0);

  useEffect(() => {
    async function getEmpresas() {
      axios
        .request({
          method: "GET",
          url: "/api/other/service.sbr?serviceName=SiteZaqueuSP.downloadEmpresas",
          headers: {
            "Content-Type": "application/json",
            Authorization: `${authToken?.type} ${authToken?.token}`,
          },
        })
        .then((res) => {
          setEmpresas(res.data.responseBody?.empresas);
        })
        .catch((err) => {
          toast.error("Erro ao buscar nome do usuário: " + err);
        });
    }

    getEmpresas();
  }, []);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Novo Lançamento</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="numeroCte">Número CT-e *</Label>
              <Input
                id="numeroCte"
                value={numeroCte}
                onChange={(e) => setNumeroCte(e.target.value)}
                placeholder="Ex: 12345"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="empresa">Empresa *</Label>
              <Select value={empresa} onValueChange={setEmpresa}>
                <SelectTrigger id="empresa">
                  <SelectValue placeholder="Selecione a empresa" />
                </SelectTrigger>
                <SelectContent>
                  {empresas.map((emp) => (
                    <SelectItem key={emp.codemp} value={String(emp.codemp)}>
                      {emp.nomefantasia}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="codigoVerificacao">Código de Verificação *</Label>
              <Input
                id="codigoVerificacao"
                value={codigoVerificacao}
                onChange={(e) => setCodigoVerificacao(e.target.value)}
                placeholder="Código"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dataConhecimento">Data de Conhecimento *</Label>
              <Input
                id="dataConhecimento"
                type="date"
                value={dataConhecimento}
                onChange={(e) => setDataConhecimento(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tipoDocumento">Tipo de Documento *</Label>
              <Select value={tipoDocumento} onValueChange={setTipoDocumento}>
                <SelectTrigger id="tipoDocumento">
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">Adiantamento</SelectItem>
                  <SelectItem value="B">Adiantamento2</SelectItem>
                  <SelectItem value="S">Saldo</SelectItem>
                  <SelectItem value="E">Estadia</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {tipoDocumento === "S" && (
              <div className="space-y-2">
                <Label htmlFor="peso">Peso (kg) *</Label>
                <Input
                  id="peso"
                  type="number"
                  step="0.01"
                  value={peso}
                  onChange={(e) => setPeso(e.target.value)}
                  placeholder="Ex: 1000"
                />
              </div>
            )}

            <div className="flex items-end">
              {loading ? (
                <button disabled className="w-full border-[1px] p-2 rounded-md">
                  <img
                    src="/img/zaqueugif.gif"
                    alt="Carregando..."
                    className="w-full h-5 mx-auto"
                  />
                </button>
              ) : (
                <Button onClick={handleIncluir} className="w-full">
                  Incluir
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {documentos.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Documentos Incluídos</CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleImprimir}>
                  <Printer className="mr-2 h-4 w-4" />
                  Imprimir
                </Button>
                <Button onClick={handleValidar}>
                  <Check className="mr-2 h-4 w-4" />
                  Validar
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>CT-e</TableHead>
                  <TableHead>Empresa</TableHead>
                  <TableHead>Código</TableHead>
                  <TableHead>Data Conhecimento</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Peso</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead className="w-[80px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {documentos.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell>{doc.numeroCte}</TableCell>
                    <TableCell>{doc.empresa}</TableCell>
                    <TableCell>{doc.codigoVerificacao}</TableCell>
                    <TableCell>
                      {new Date(doc.dataConhecimento).toLocaleDateString(
                        "pt-BR"
                      )}
                    </TableCell>
                    <TableCell>{doc.tipoDocumento}</TableCell>
                    <TableCell>{doc.peso || "-"}</TableCell>
                    <TableCell className="text-right">
                      R$ {doc.valor.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemover(doc.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow>
                  <TableCell colSpan={6} className="text-right font-bold">
                    Total:
                  </TableCell>
                  <TableCell className="text-right font-bold">
                    R$ {total.toFixed(2)}
                  </TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
