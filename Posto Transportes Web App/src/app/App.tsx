import { useState } from "react";
import { LoginPage } from "./components/LoginPage";
import { CaixaTab } from "./components/CaixaTab";
import { FaturamentoTab } from "./components/FaturamentoTab";
import { Document } from "./components/CaixaTab";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Button } from "./components/ui/button";
import { LogOut, Building2 } from "lucide-react";
import { Toaster } from "./components/ui/sonner";
import { AppProvider } from "../context/AppContext";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState("");
  const [documentosFaturamento, setDocumentosFaturamento] = useState<
    Document[]
  >([]);

  const handleLogin = (username: string) => {
    setIsLoggedIn(true);
    setCurrentUser(username);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser("");
    setDocumentosFaturamento([]);
  };

  const handleValidateDocuments = (documents: Document[]) => {
    const documentosComStatusFaturamento = documents.map((doc) => ({
      ...doc,
      status: "faturamento" as const,
    }));
    setDocumentosFaturamento([
      ...documentosFaturamento,
      ...documentosComStatusFaturamento,
    ]);
  };

  const handleUpdateFaturamentoDocuments = (documents: Document[]) => {
    setDocumentosFaturamento(documents);
  };

  if (!isLoggedIn) {
    return (
      <AppProvider>
        <Toaster />
        <LoginPage onLogin={handleLogin} />
      </AppProvider>
    );
  }

  return (
    <AppProvider>
      <div className="min-h-screen bg-gray-50">
        <Toaster />

        {/* Header */}
        <header className="bg-white border-b shadow-sm">
          <div className="container mx-auto px-4 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <img src="/img/logo.png" alt="Logo" className="h-12 w-12" />
                <div>
                  <p className="text-sm text-gray-600">
                    Sistema de Caixa e Faturamento
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-medium">{currentUser}</p>
                  <p className="text-xs text-gray-500">Usuário logado</p>
                </div>
                <Button variant="outline" onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sair
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="container mx-auto px-4 py-8">
          <Tabs defaultValue="caixa" className="w-full">
            <TabsList className="grid w-full max-w-md grid-cols-2 mb-6">
              <TabsTrigger value="caixa">Caixa</TabsTrigger>
              <TabsTrigger value="faturamento">
                Faturamento
                {documentosFaturamento.length > 0 && (
                  <span className="ml-2 bg-blue-600 text-white text-xs rounded-full px-2 py-0.5">
                    {documentosFaturamento.length}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="caixa">
              <CaixaTab onValidateDocuments={handleValidateDocuments} />
            </TabsContent>

            <TabsContent value="faturamento">
              <FaturamentoTab
                documents={documentosFaturamento}
                onUpdateDocuments={handleUpdateFaturamentoDocuments}
              />
            </TabsContent>
          </Tabs>
        </main>

        {/* Footer */}
        <footer className="bg-white border-t mt-12">
          <div className="container mx-auto px-4 py-6">
            <p className="text-center text-sm text-gray-600">
              © 2026 Zaqueu Transportes - Sistema de Gestão
            </p>
          </div>
        </footer>
      </div>
    </AppProvider>
  );
}
