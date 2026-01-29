import { useContext, useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import axios from "axios";
import { useAppContext } from "../../context/AppContext";
import { toast } from "sonner";

interface LoginPageProps {
  onLogin: (username: string) => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { setAuthToken } = useAppContext();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(""); // Limpa erros anteriores

    // Mock authentication - aceita qualquer usuário/senha para demonstração
    if (username.trim() && password.trim()) {
      const encodedParams = new URLSearchParams();
      encodedParams.set(
        "client_id",
        import.meta.env.VITE_SANKHYA_CLIENT_ID ?? ""
      );
      encodedParams.set(
        "client_secret",
        import.meta.env.VITE_SANKHYA_CLIENT_SECRET ?? ""
      );
      encodedParams.set("grant_type", "client_credentials");

      const options = {
        method: "POST",
        url: "/api/sankhya/authenticate",
        headers: {
          accept: "application/x-www-form-urlencoded",
          "content-type": "application/x-www-form-urlencoded",
          "X-Token": import.meta.env.VITE_INTEGRATION_TOKEN ?? "",
        },
        data: encodedParams,
      };

      axios
        .request(options)
        .then((res) => {
          setAuthToken({
            token: res.data.access_token,
            type: res.data.token_type,
            expiration: res.data.expires_in,
          });

          axios
            .request({
              method: "POST",
              url: "/api/other/service.sbr?serviceName=SiteZaqueuSP.verificaUsuarioSenha&outputType=json",
              headers: {
                "Content-Type": "application/json",
                Authorization: `${res.data.token_type} ${res.data.access_token}`,
              },
              data: { payload: { usuario: username, senha: password } },
            })
            .then((userRes) => {
              if (userRes.data.responseBody.success) {
                onLogin(username);
              } else {
                toast.error("Usuário ou senha inválidos.");
              }
              setIsLoading(false);
            })
            .catch((err) => {
              toast.error("Erro ao buscar nome do usuário: " + err);
              setIsLoading(false);
            });
        })
        .catch((err) => {
          toast.error(
            "Erro ao tentar realizar login. Verifique suas credenciais."
          );
          console.error(err);
          setIsLoading(false);
        });
    } else {
      setError("Por favor, preencha usuário e senha");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-4 flex items-center justify-center bg-[url(/img/banner-2-zaq.jpg)] bg-cover bg-center">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="w-full flex justify-center items-center">
            <img src="/img/logo.png" alt="Logo" className="h-25 w-25" />
          </div>
          <CardDescription className="text-center">
            Entre com suas credenciais para acessar o sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Usuário</Label>
              <Input
                id="username"
                type="text"
                placeholder="Digite seu usuário"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                placeholder="Digite sua senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
            {isLoading ? (
              <button disabled className="w-full border-[1px] p-2 rounded-md">
                <img
                  src="/img/zaqueugif.gif"
                  alt="Carregando..."
                  className="w-full h-5 mx-auto"
                />
              </button>
            ) : (
              <Button type="submit" className="w-full">
                Entrar
              </Button>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
