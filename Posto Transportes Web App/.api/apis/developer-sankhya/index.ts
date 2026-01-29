import type * as types from './types';
import type { ConfigOptions, FetchResponse } from 'api/dist/core'
import Oas from 'oas';
import APICore from 'api/dist/core';
import definition from './openapi.json';

class SDK {
  spec: Oas;
  core: APICore;

  constructor() {
    this.spec = Oas.init(definition);
    this.core = new APICore(this.spec, 'developer-sankhya/1.0 (api/6.1.3)');
  }

  /**
   * Optionally configure various options that the SDK allows.
   *
   * @param config Object of supported SDK options and toggles.
   * @param config.timeout Override the default `fetch` request timeout of 30 seconds. This number
   * should be represented in milliseconds.
   */
  config(config: ConfigOptions) {
    this.core.setConfig(config);
  }

  /**
   * If the API you're using requires authentication you can supply the required credentials
   * through this method and the library will magically determine how they should be used
   * within your API request.
   *
   * With the exception of OpenID and MutualTLS, it supports all forms of authentication
   * supported by the OpenAPI specification.
   *
   * @example <caption>HTTP Basic auth</caption>
   * sdk.auth('username', 'password');
   *
   * @example <caption>Bearer tokens (HTTP or OAuth 2)</caption>
   * sdk.auth('myBearerToken');
   *
   * @example <caption>API Keys</caption>
   * sdk.auth('myApiKey');
   *
   * @see {@link https://spec.openapis.org/oas/v3.0.3#fixed-fields-22}
   * @see {@link https://spec.openapis.org/oas/v3.1.0#fixed-fields-22}
   * @param values Your auth credentials for the API; can specify up to two strings or numbers.
   */
  auth(...values: string[] | number[]) {
    this.core.setAuth(...values);
    return this;
  }

  /**
   * If the API you're using offers alternate server URLs, and server variables, you can tell
   * the SDK which one to use with this method. To use it you can supply either one of the
   * server URLs that are contained within the OpenAPI definition (along with any server
   * variables), or you can pass it a fully qualified URL to use (that may or may not exist
   * within the OpenAPI definition).
   *
   * @example <caption>Server URL with server variables</caption>
   * sdk.server('https://{region}.api.example.com/{basePath}', {
   *   name: 'eu',
   *   basePath: 'v14',
   * });
   *
   * @example <caption>Fully qualified server URL</caption>
   * sdk.server('https://eu.api.example.com/v14');
   *
   * @param url Server URL
   * @param variables An object of variables to replace into the server URL.
   */
  server(url: string, variables = {}) {
    this.core.setServer(url, variables);
  }

  /**
   * Este serviço de login corresponde ao modelo de autenticação legado, que utiliza usuário,
   * senha, appkey e token.
   *
   * Embora ainda esteja disponível para manter a compatibilidade com integrações existentes,
   * ele foi substituído pelo novo fluxo OAuth 2.0, que oferece mais segurança e
   * flexibilidade.
   *
   * **Recomendação**: Planeje a migração para o novo serviço `/authenticate` o quanto antes,
   * garantindo que suas integrações estejam alinhadas ao padrão atual. O serviço `login`
   * permanecerá disponível até **31/03/2026**, a partir desta data apenas o novo serviço
   * estará disponível.
   *
   * Para utilizar o novo fluxo, basta criar um componente do tipo integração no Portal do
   * Desenvolvedor. 
   *
   * [Clique aqui para ver como criar um novo componente de
   * integração](https://developer.sankhya.com.br/docs/portal-do-desenvolvedor).
   *
   * **Fluxo recomendado:**
   * 1. Login (`/login`)
   * 2. Chamadas subsequentes usando o `bearerToken`
   * 3. Logout (`/gateway/v1/mge/service.sbr?serviceName=MobileLoginSP.logout`)
   *
   * - O `bearerToken` deve ser enviado no cabeçalho `Authorization` das chamadas
   * subsequentes.
   * - Sessão expira após 30 minutos de inatividade (configurável pelo parâmetro
   * `INATSESSTIMEOUT`).
   * - Recomenda-se sempre realizar **logout** ao final.
   *
   * Autentica o usuário no SankhyaOM utilizando **usuário, senha, appkey e token**.
   * Retorna um `bearerToken` que deve ser utilizado em todas as requisições seguintes.
   *
   * @summary Autenticação com usuário e senha (fluxo legado)
   */
  postLogin(metadata: types.PostLoginMetadataParam): Promise<FetchResponse<200, types.PostLoginResponse200>> {
    return this.core.fetch('/login', 'post', metadata);
  }

  /**
   * Este serviço implementa o fluxo **OAuth 2.0 Client Credentials**, com uso adicional do
   * cabeçalho `X-Token`. Ele substitui o modelo antigo baseado em **appkey + token** e
   * oferece maior segurança e flexibilidade, permitindo autenticação em todo o ecossistema
   * de softwares do Grupo Sankhya.
   *
   * [Clique aqui para ver como criar um novo componente de
   * integração](https://developer.sankhya.com.br/docs/portal-do-desenvolvedor).
   *
   * Gera um access token JWT para autenticação em APIs do ecossistema Sankhya.
   * É necessário enviar:
   * - `client_id` e `client_secret` fornecidos na Área do Desenvolvedor
   * - `X-Token` obtido na tela **Configurações Gateway** do Sankhya Om (ou de outros
   * sistemas do grupo)
   *
   * @summary Autenticação com OAuth 2.0 (Client Credentials)
   */
  postAuthenticate(body: types.PostAuthenticateFormDataParam, metadata: types.PostAuthenticateMetadataParam): Promise<FetchResponse<200, types.PostAuthenticateResponse200>> {
    return this.core.fetch('/authenticate', 'post', body, metadata);
  }

  /**
   * Inclui um Cupom Fiscal eletronico modelo 59 emitido em um PDV externo.
   *
   * @summary Incluir Cupom Fiscal eletronico
   * @throws FetchError<400, types.AddCfeSatResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<401, types.AddCfeSatResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<403, types.AddCfeSatResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<404, types.AddCfeSatResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<500, types.AddCfeSatResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<501, types.AddCfeSatResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<502, types.AddCfeSatResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<503, types.AddCfeSatResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<504, types.AddCfeSatResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   */
  addCfeSat(body: types.AddCfeSatBodyParam): Promise<FetchResponse<200, types.AddCfeSatResponse200>> {
    return this.core.fetch('/v1/vendas/cfe-sat', 'post', body);
  }

  /**
   * Cancela um Cupom Fiscal eletronico modelo 59 emitido em um PDV externo.
   *
   * @summary Cancela Cupom Fiscal eletronico
   * @throws FetchError<400, types.CancelaCfeSatResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<401, types.CancelaCfeSatResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<403, types.CancelaCfeSatResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<404, types.CancelaCfeSatResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<500, types.CancelaCfeSatResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<501, types.CancelaCfeSatResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<502, types.CancelaCfeSatResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<503, types.CancelaCfeSatResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<504, types.CancelaCfeSatResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   */
  cancelaCfeSat(body: types.CancelaCfeSatBodyParam): Promise<FetchResponse<200, types.CancelaCfeSatResponse200>> {
    return this.core.fetch('/v1/vendas/cfe-sat/cancelar', 'post', body);
  }

  /**
   * Inutiliza Numeração de Cupom Fiscal eletronico modelo 59 emitido em um PDV externo.
   *
   * @summary Inutiliza Numeração de Cupom Fiscal eletronico
   * @throws FetchError<400, types.InutilizaCfeSatResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<401, types.InutilizaCfeSatResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<403, types.InutilizaCfeSatResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<404, types.InutilizaCfeSatResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<500, types.InutilizaCfeSatResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<501, types.InutilizaCfeSatResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<502, types.InutilizaCfeSatResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<503, types.InutilizaCfeSatResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<504, types.InutilizaCfeSatResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   */
  inutilizaCfeSat(body: types.InutilizaCfeSatBodyParam): Promise<FetchResponse<200, types.InutilizaCfeSatResponse200>> {
    return this.core.fetch('/v1/vendas/cfe-sat/inutilizar', 'post', body);
  }

  /**
   * Inclui uma Nota Fiscal de Consumidor eletronico modelo 65 emitido em um PDV externo.
   *
   * @summary Incluir Nota Fiscal de Consumidor eletronico
   * @throws FetchError<400, types.AddNfceResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<401, types.AddNfceResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<403, types.AddNfceResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<404, types.AddNfceResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<500, types.AddNfceResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<501, types.AddNfceResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<502, types.AddNfceResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<503, types.AddNfceResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<504, types.AddNfceResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   */
  addNfce(body: types.AddNfceBodyParam): Promise<FetchResponse<200, types.AddNfceResponse200>> {
    return this.core.fetch('/v1/vendas/nfce', 'post', body);
  }

  /**
   * Autoriza um Nota Fiscal de Consumidor eletronico modelo 59 emitido em um PDV externo que
   * está armazenado no SankhyaOm. É importante ressaltar que a NFC-e deve ter sido
   * previamente emitida em modo contingência (tipoEmissao = 9).
   *
   * @summary Autoriza Nota Fiscal de Consumidor eletronico que está em contigência
   * @throws FetchError<400, types.AutorizaCfeSatResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<401, types.AutorizaCfeSatResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<403, types.AutorizaCfeSatResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<404, types.AutorizaCfeSatResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<500, types.AutorizaCfeSatResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<501, types.AutorizaCfeSatResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<502, types.AutorizaCfeSatResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<503, types.AutorizaCfeSatResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<504, types.AutorizaCfeSatResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   */
  autorizaCfeSat(body: types.AutorizaCfeSatBodyParam): Promise<FetchResponse<200, types.AutorizaCfeSatResponse200>> {
    return this.core.fetch('/v1/vendas/nfce/autorizar', 'post', body);
  }

  /**
   * Cancela uma Nota Fiscal de Consumidor eletronico modelo 65 emitido em um PDV externo.
   *
   * @summary Cancela Nota Fiscal de Consumidor eletronico
   * @throws FetchError<400, types.CancelaNfceResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<401, types.CancelaNfceResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<403, types.CancelaNfceResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<404, types.CancelaNfceResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<500, types.CancelaNfceResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<501, types.CancelaNfceResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<502, types.CancelaNfceResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<503, types.CancelaNfceResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<504, types.CancelaNfceResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   */
  cancelaNfce(body: types.CancelaNfceBodyParam): Promise<FetchResponse<200, types.CancelaNfceResponse200>> {
    return this.core.fetch('/v1/vendas/nfce/cancelar', 'post', body);
  }

  /**
   * Inutiliza Numeração de Nota Fiscal de Consumidor eletronico modelo 65 emitido em um PDV
   * externo.
   *
   * @summary Inutiliza Numeração de Nota Fiscal de Consumidor eletronico
   * @throws FetchError<400, types.InutilizaNfceResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<401, types.InutilizaNfceResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<403, types.InutilizaNfceResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<404, types.InutilizaNfceResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<500, types.InutilizaNfceResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<501, types.InutilizaNfceResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<502, types.InutilizaNfceResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<503, types.InutilizaNfceResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<504, types.InutilizaNfceResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   */
  inutilizaNfce(body: types.InutilizaNfceBodyParam): Promise<FetchResponse<200, types.InutilizaNfceResponse200>> {
    return this.core.fetch('/v1/vendas/nfce/inutilizar', 'post', body);
  }

  /**
   * Este endpoint permite realizar a abertura de um Caixa/PDV no SankhyaOm. Para que o
   * processo ocorra corretamente, o operador deve estar previamente vinculado ao cadastro do
   * PDV no SankhyaOm. 
   *
   * É importante observar que o SankhyaOm não permite mais de um "Caixa Aberto"
   * simultaneamente para o mesmo PDV, isso para garantir a integridade da operação.
   *
   * Ao abrir o Caixa/PDV, a API retornará o identificador codigoCaixa, que representa o
   * "Caixa Aberto" para o período em questão. Esse codigoCaixa deve ser utilizado para
   * realizar o fechamento do caixa e vincular todos os movimentos de venda ao respectivo
   * "Caixa Aberto", garantindo a correta rastreabilidade das operações.
   *
   * @summary Registra a abertura do Caixa/PDV
   * @throws FetchError<400, types.AddAbreCaixaPdvResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<401, types.AddAbreCaixaPdvResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<403, types.AddAbreCaixaPdvResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<404, types.AddAbreCaixaPdvResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<500, types.AddAbreCaixaPdvResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<501, types.AddAbreCaixaPdvResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<502, types.AddAbreCaixaPdvResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<503, types.AddAbreCaixaPdvResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<504, types.AddAbreCaixaPdvResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   */
  addAbreCaixaPDV(body: types.AddAbreCaixaPdvBodyParam): Promise<FetchResponse<200, types.AddAbreCaixaPdvResponse200>> {
    return this.core.fetch('/v1/caixa/abertura', 'post', body);
  }

  /**
   * Retorna o codigoCaixa que está aberto para o critério enviado para consulta.
   *
   * @summary Busca o codigoCaixa aberto para o Caixa/PDV e Operador.
   * @throws FetchError<400, types.GetCaixaAbertoResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<401, types.GetCaixaAbertoResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<403, types.GetCaixaAbertoResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<404, types.GetCaixaAbertoResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<500, types.GetCaixaAbertoResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<501, types.GetCaixaAbertoResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<502, types.GetCaixaAbertoResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<503, types.GetCaixaAbertoResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<504, types.GetCaixaAbertoResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   */
  getCaixaAberto(metadata: types.GetCaixaAbertoMetadataParam): Promise<FetchResponse<200, types.GetCaixaAbertoResponse200>> {
    return this.core.fetch('/v1/caixa/aberto', 'get', metadata);
  }

  /**
   * Este serviço realiza o fechamento do Caixa/PDV que está aberto. Este processo permite
   * enviar os valores transacionados no Caixa/PDV por "Tipo de Pagamento", isso irá apoiar
   * no processo de Gestão de Caixa disponível no SankhyaOm.
   *
   * @summary Registra o fechamento do Caixa/PDV
   * @throws FetchError<400, types.AddFechaCaixaPdvResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<401, types.AddFechaCaixaPdvResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<403, types.AddFechaCaixaPdvResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<404, types.AddFechaCaixaPdvResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<500, types.AddFechaCaixaPdvResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<501, types.AddFechaCaixaPdvResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<502, types.AddFechaCaixaPdvResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<503, types.AddFechaCaixaPdvResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<504, types.AddFechaCaixaPdvResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   */
  addFechaCaixaPDV(body: types.AddFechaCaixaPdvBodyParam): Promise<FetchResponse<200, types.AddFechaCaixaPdvResponse200>> {
    return this.core.fetch('/v1/caixa/fechamento', 'post', body);
  }

  /**
   * Registra sagria para um Caixa/PDV.
   *
   * @summary Registra sangria para um Caixa/PDV
   * @throws FetchError<400, types.AddSangriaCaixaPdvResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<401, types.AddSangriaCaixaPdvResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<403, types.AddSangriaCaixaPdvResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<404, types.AddSangriaCaixaPdvResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<500, types.AddSangriaCaixaPdvResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<501, types.AddSangriaCaixaPdvResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<502, types.AddSangriaCaixaPdvResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<503, types.AddSangriaCaixaPdvResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<504, types.AddSangriaCaixaPdvResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   */
  addSangriaCaixaPDV(body: types.AddSangriaCaixaPdvBodyParam): Promise<FetchResponse<200, types.AddSangriaCaixaPdvResponse200>> {
    return this.core.fetch('/v1/caixa/sangria', 'post', body);
  }

  /**
   * Registra suprimento para um Caixa/PDV.
   *
   * @summary Registra suprimento para um Caixa/PDV
   * @throws FetchError<400, types.AddSuprimentoCaixaPdvResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<401, types.AddSuprimentoCaixaPdvResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<403, types.AddSuprimentoCaixaPdvResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<404, types.AddSuprimentoCaixaPdvResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<500, types.AddSuprimentoCaixaPdvResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<501, types.AddSuprimentoCaixaPdvResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<502, types.AddSuprimentoCaixaPdvResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<503, types.AddSuprimentoCaixaPdvResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<504, types.AddSuprimentoCaixaPdvResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   */
  addSuprimentoCaixaPDV(body: types.AddSuprimentoCaixaPdvBodyParam): Promise<FetchResponse<200, types.AddSuprimentoCaixaPdvResponse200>> {
    return this.core.fetch('/v1/caixa/suprimento', 'post', body);
  }

  /**
   * Registra recebimento para um Caixa/PDV.
   *
   * @summary Registra recebimento para um Caixa/PDV
   * @throws FetchError<400, types.AddRecebimentoCaixaPdVincResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<401, types.AddRecebimentoCaixaPdVincResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<403, types.AddRecebimentoCaixaPdVincResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<404, types.AddRecebimentoCaixaPdVincResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<500, types.AddRecebimentoCaixaPdVincResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<501, types.AddRecebimentoCaixaPdVincResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<502, types.AddRecebimentoCaixaPdVincResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<503, types.AddRecebimentoCaixaPdVincResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<504, types.AddRecebimentoCaixaPdVincResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   */
  addRecebimentoCaixaPDVinc(body: types.AddRecebimentoCaixaPdVincBodyParam): Promise<FetchResponse<200, types.AddRecebimentoCaixaPdVincResponse200>> {
    return this.core.fetch('/v1/caixa/recebimento', 'post', body);
  }

  /**
   * Registra recebimento para um Caixa/PDV.
   *
   * @summary Registra recebimento para um Caixa/PDV
   * @throws FetchError<400, types.AddRecebimentoCaixaPdVbaixaResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<401, types.AddRecebimentoCaixaPdVbaixaResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<403, types.AddRecebimentoCaixaPdVbaixaResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<404, types.AddRecebimentoCaixaPdVbaixaResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<500, types.AddRecebimentoCaixaPdVbaixaResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<501, types.AddRecebimentoCaixaPdVbaixaResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<502, types.AddRecebimentoCaixaPdVbaixaResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<503, types.AddRecebimentoCaixaPdVbaixaResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<504, types.AddRecebimentoCaixaPdVbaixaResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   */
  addRecebimentoCaixaPDVbaixa(body: types.AddRecebimentoCaixaPdVbaixaBodyParam): Promise<FetchResponse<200, types.AddRecebimentoCaixaPdVbaixaResponse200>> {
    return this.core.fetch('/v1/caixa/recebimento/baixa', 'post', body);
  }

  /**
   * Este serviço retorna os preços do produto enviado no contexto e que estão associados à
   * tabela de preços enviada no contexto. Pode haver mais de um preço, pois o produto pode
   * ter volume alternativo, variação de preço por local de armazenamento e também preço
   * variado por controle (ex.: sabor, cor, tamanho, etc.). Este serviço retorna até 50
   * registros por página.
   *
   * @summary Obter preços vinculados a um produto e uma tabela de preço
   * @throws FetchError<400, types.GetPrecoProdutoTabelaResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<401, types.GetPrecoProdutoTabelaResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<403, types.GetPrecoProdutoTabelaResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<404, types.GetPrecoProdutoTabelaResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<500, types.GetPrecoProdutoTabelaResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<501, types.GetPrecoProdutoTabelaResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<502, types.GetPrecoProdutoTabelaResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<503, types.GetPrecoProdutoTabelaResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<504, types.GetPrecoProdutoTabelaResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   */
  getPrecoProdutoTabela(metadata: types.GetPrecoProdutoTabelaMetadataParam): Promise<FetchResponse<200, types.GetPrecoProdutoTabelaResponse200>> {
    return this.core.fetch('/v1/precos/produto/{codigoProduto}/tabela/{codigoTabela}', 'get', metadata);
  }

  /**
   * Este serviço retorna os preços do produto enviado no contexto, bem como as tabelas de
   * preços nele relacionado. Vale ressaltar que cada produto x tabela de preços pode possuir
   * mais de um preço, pois o produto pode ter volume alternativo, variação de preço por
   * local de armazenamento e também preço variado por controle (ex.: sabor, cor, tamanho,
   * etc.). Este serviço retorna até 50 registros por página.
   *
   * @summary Obter preços vinculados a um produto independente da tabela de preço
   * @throws FetchError<400, types.GetPrecoProdutoResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<401, types.GetPrecoProdutoResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<403, types.GetPrecoProdutoResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<404, types.GetPrecoProdutoResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<500, types.GetPrecoProdutoResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<501, types.GetPrecoProdutoResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<502, types.GetPrecoProdutoResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<503, types.GetPrecoProdutoResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<504, types.GetPrecoProdutoResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   */
  getPrecoProduto(metadata: types.GetPrecoProdutoMetadataParam): Promise<FetchResponse<200, types.GetPrecoProdutoResponse200>> {
    return this.core.fetch('/v1/precos/produto/{codigoProduto}', 'get', metadata);
  }

  /**
   * Este serviço retorna os preços de todos os produtos vinculados à tabela de preços
   * enviada no contexto. Vale ressaltar que cada produto x tabela de preços pode possuir
   * mais de um preço, pois o produto pode ter volume alternativo, variação de preço por
   * local de armazenamento e também preço variado por controle (ex.: sabor, cor, tamanho,
   * etc.). Este serviço retorna até 50 registros por página.
   *
   * @summary Obter preços vinculados a um produto e uma tabela de preço
   * @throws FetchError<400, types.GetPrecoTabelaResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<401, types.GetPrecoTabelaResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<403, types.GetPrecoTabelaResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<404, types.GetPrecoTabelaResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<500, types.GetPrecoTabelaResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<501, types.GetPrecoTabelaResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<502, types.GetPrecoTabelaResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<503, types.GetPrecoTabelaResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<504, types.GetPrecoTabelaResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   */
  getPrecoTabela(metadata: types.GetPrecoTabelaMetadataParam): Promise<FetchResponse<200, types.GetPrecoTabelaResponse200>> {
    return this.core.fetch('/v1/precos/tabela/{codigoTabela}', 'get', metadata);
  }

  /**
   * Este serviço retorna os preços dos produtos de forma contextualizada, levando em conta
   * as condições específicas de uma negociação. O preço pode variar com base em diversos
   * fatores, como forma de pagamento, localização do cliente, vendedor responsável pela
   * negociação, entre outros. A consulta permite até 50 produtos por solicitação.
   *
   * @summary Obter preços de produtos de forma contextualizada
   * @throws FetchError<400, types.GetPrecoContextoResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<401, types.GetPrecoContextoResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<403, types.GetPrecoContextoResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<404, types.GetPrecoContextoResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<500, types.GetPrecoContextoResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<501, types.GetPrecoContextoResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<502, types.GetPrecoContextoResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<503, types.GetPrecoContextoResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<504, types.GetPrecoContextoResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   */
  getPrecoContexto(body: types.GetPrecoContextoBodyParam): Promise<FetchResponse<200, types.GetPrecoContextoResponse200>> {
    return this.core.fetch('/v1/precos/contextualizado', 'post', body);
  }

  /**
   * Este endpoint permite o registro de uma nova requisição de admissão, incluindo
   * informações detalhadas sobre o trabalhador, seu cargo, categoria, dados contratuais e
   * cadastrais.
   *
   * @summary Criar uma nova requisição de admissão
   * @throws FetchError<400, types.PostV1FuncionariosAdmissaoResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<401, types.PostV1FuncionariosAdmissaoResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<403, types.PostV1FuncionariosAdmissaoResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<404, types.PostV1FuncionariosAdmissaoResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<500, types.PostV1FuncionariosAdmissaoResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<501, types.PostV1FuncionariosAdmissaoResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<502, types.PostV1FuncionariosAdmissaoResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<503, types.PostV1FuncionariosAdmissaoResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<504, types.PostV1FuncionariosAdmissaoResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   */
  postV1FuncionariosAdmissao(body: types.PostV1FuncionariosAdmissaoBodyParam): Promise<FetchResponse<200, types.PostV1FuncionariosAdmissaoResponse200>> {
    return this.core.fetch('/v1/funcionarios/admissao', 'post', body);
  }

  /**
   * Este endpoint permite buscar os detalhes de uma requisição de admissão existente.
   *
   * @summary Buscar detalhes de uma requisição de admissão
   */
  getV1FuncionariosAdmissaoCodigorequisicaoadmissao(metadata: types.GetV1FuncionariosAdmissaoCodigorequisicaoadmissaoMetadataParam): Promise<FetchResponse<200, types.GetV1FuncionariosAdmissaoCodigorequisicaoadmissaoResponse200>> {
    return this.core.fetch('/v1/funcionarios/admissao/{codigoRequisicaoAdmissao}', 'get', metadata);
  }

  /**
   * Este endpoint permite o registro de uma nova requisição de admissão, incluindo
   * informações detalhadas sobre o trabalhador, seu cargo, categoria, dados contratuais e
   * cadastrais. 
   *
   *  Versão mínima do módulo pessoal: **5.26.0**
   *
   * @summary Criar uma nova requisição de admissão
   * @throws FetchError<400, types.PostV2FuncionariosAdmissaoResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<401, types.PostV2FuncionariosAdmissaoResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<403, types.PostV2FuncionariosAdmissaoResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<404, types.PostV2FuncionariosAdmissaoResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<500, types.PostV2FuncionariosAdmissaoResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<501, types.PostV2FuncionariosAdmissaoResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<502, types.PostV2FuncionariosAdmissaoResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<503, types.PostV2FuncionariosAdmissaoResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<504, types.PostV2FuncionariosAdmissaoResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   */
  postV2FuncionariosAdmissao(body: types.PostV2FuncionariosAdmissaoBodyParam): Promise<FetchResponse<200, types.PostV2FuncionariosAdmissaoResponse200>> {
    return this.core.fetch('/v2/funcionarios/admissao', 'post', body);
  }

  /**
   * Este endpoint permite buscar os detalhes de uma requisição de admissão existente. 
   *
   *  Versão mínima do módulo pessoal: **5.26.0**
   *
   * @summary Buscar detalhes de uma requisição de admissão
   */
  getV2FuncionariosAdmissaoCodigorequisicaoadmissao(metadata: types.GetV2FuncionariosAdmissaoCodigorequisicaoadmissaoMetadataParam): Promise<FetchResponse<200, types.GetV2FuncionariosAdmissaoCodigorequisicaoadmissaoResponse200>> {
    return this.core.fetch('/v2/funcionarios/admissao/{codigoRequisicaoAdmissao}', 'get', metadata);
  }

  /**
   * Disponível a partir da versão 4.32 do SankhyaOm, a API de Importação de Notas Fiscais de
   * Serviços Tomados foi projetada para simplificar e automatizar o processo de importação
   * de notas fiscais emitidas por fornecedores. Essa integração permite que empresas
   * importem de forma eficiente e segura os dados fiscais diretamente para seus sistemas de
   * gestão, eliminando a necessidade de inserção manual e reduzindo erros humanos.
   * - Benefícios de utilizar a API estão na eficiência operacional, redução de erros,
   * conformidade legal, integração flexivel e escalabilidade.
   * - Para evitar a duplicidade na escrituração de documentos, o serviço utiliza uma chave
   * única composta pelos seguintes elementos: CNPJ do Prestador, Número da Nota, Número do
   * RPS, Série da Nota e data de emissão. Essa chave única garante que cada documento fiscal
   * seja registrado apenas uma vez, prevenindo inconsistências e duplicações.
   *
   * @summary Importar Nota Fiscal de Serviço
   * @throws FetchError<400, types.PostV1FiscalServicosTomadosNfseResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<401, types.PostV1FiscalServicosTomadosNfseResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<403, types.PostV1FiscalServicosTomadosNfseResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<404, types.PostV1FiscalServicosTomadosNfseResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<500, types.PostV1FiscalServicosTomadosNfseResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<501, types.PostV1FiscalServicosTomadosNfseResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<502, types.PostV1FiscalServicosTomadosNfseResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<503, types.PostV1FiscalServicosTomadosNfseResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<504, types.PostV1FiscalServicosTomadosNfseResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   */
  postV1FiscalServicosTomadosNfse(body: types.PostV1FiscalServicosTomadosNfseBodyParam): Promise<FetchResponse<200, types.PostV1FiscalServicosTomadosNfseResponse200>> {
    return this.core.fetch('/v1/fiscal/servicos-tomados/nfse', 'post', body);
  }

  /**
   * Inclui um Pedido de Venda no Sankhya Om, SEMPRE A CONFIRMAR. Os financeiros que serão
   * enviados não serão registrados como baixados, e sim pendentes. Obs.: a API não preve
   * configurações de parceiro, alíquotas de impostos, etc, os mesmos já devem estar
   * previamente configurados.
   * - Versão mínima requirida do Sankhya Om para utilizar essa API: 4.34
   *
   * @summary Incluir Pedido de Venda
   * @throws FetchError<400, types.AddPedidoResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<401, types.AddPedidoResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<403, types.AddPedidoResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<404, types.AddPedidoResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<500, types.AddPedidoResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<501, types.AddPedidoResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<502, types.AddPedidoResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<503, types.AddPedidoResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<504, types.AddPedidoResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   */
  addPedido(body: types.AddPedidoBodyParam): Promise<FetchResponse<200, types.AddPedidoResponse200>> {
    return this.core.fetch('/v1/vendas/pedidos', 'post', body);
  }

  /**
   * A atualização de um Pedido de Venda já confirmado só é permitida se a TOP do pedido
   * estiver configurada com a opção 'Permitir Alteração após Confirmar' ativada. Alem disto,
   * na alteração de pedido, sempre enviar o itens e os financeiros.
   * - Versão mínima requirida do Sankhya Om para utilizar essa API: 4.34
   *
   * @summary Atualizar Pedido de Venda
   * @throws FetchError<400, types.PutPedidoResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<401, types.PutPedidoResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<403, types.PutPedidoResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<404, types.PutPedidoResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<500, types.PutPedidoResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<501, types.PutPedidoResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<502, types.PutPedidoResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<503, types.PutPedidoResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<504, types.PutPedidoResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   */
  putPedido(body: types.PutPedidoBodyParam, metadata: types.PutPedidoMetadataParam): Promise<FetchResponse<200, types.PutPedidoResponse200>> {
    return this.core.fetch('/v1/vendas/pedidos/{codigoPedido}', 'put', body, metadata);
  }

  /**
   * Cancela um Pedido de Venda disponível do Sankhya Om. Obs.: Pedidos faturados não serão
   * cancelados.
   * - Versão mínima requirida do Sankhya Om para utilizar essa API: 4.34
   *
   * @summary Cancela Pedido de Venda
   * @throws FetchError<400, types.PostCancelaPedidoResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<401, types.PostCancelaPedidoResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<403, types.PostCancelaPedidoResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<404, types.PostCancelaPedidoResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<500, types.PostCancelaPedidoResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<501, types.PostCancelaPedidoResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<502, types.PostCancelaPedidoResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<503, types.PostCancelaPedidoResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<504, types.PostCancelaPedidoResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   */
  postCancelaPedido(body: types.PostCancelaPedidoBodyParam, metadata: types.PostCancelaPedidoMetadataParam): Promise<FetchResponse<200, types.PostCancelaPedidoResponse200>> {
    return this.core.fetch('/v1/vendas/pedidos/{codigoPedido}/cancela', 'post', body, metadata);
  }

  /**
   * Permite acessar a lista de clientes cadastrados no ERP. A resposta da API contém apenas
   * os clientes ativos ou inativos que já foram cadastrados previamente no ERP.
   *
   * @summary Retornar lista de clientes
   * @throws FetchError<400, types.GetClienteResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<401, types.GetClienteResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<403, types.GetClienteResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<404, types.GetClienteResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<500, types.GetClienteResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<501, types.GetClienteResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<502, types.GetClienteResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<503, types.GetClienteResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<504, types.GetClienteResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   */
  getCliente(metadata: types.GetClienteMetadataParam): Promise<FetchResponse<200, types.GetClienteResponse200>> {
    return this.core.fetch('/v1/parceiros/clientes', 'get', metadata);
  }

  /**
   * Permite incluir um cliente no ERP.
   *
   * @summary Incluir cliente
   * @throws FetchError<400, types.PostClienteResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<401, types.PostClienteResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<403, types.PostClienteResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<404, types.PostClienteResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<409, types.PostClienteResponse409> Conflito na operação. Geralmente ocorre quando o cadastro já existe. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<500, types.PostClienteResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<501, types.PostClienteResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<502, types.PostClienteResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<503, types.PostClienteResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<504, types.PostClienteResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   */
  postCliente(body: types.PostClienteBodyParam): Promise<FetchResponse<200, types.PostClienteResponse200>> {
    return this.core.fetch('/v1/parceiros/clientes', 'post', body);
  }

  /**
   * Permite incluir um contato para um cliente já cadastrado.
   *
   * @summary Incluir contatos para o cliente
   * @throws FetchError<400, types.PostContatoResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<401, types.PostContatoResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<403, types.PostContatoResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<404, types.PostContatoResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<409, types.PostContatoResponse409> Conflito na operação. Geralmente ocorre quando o cadastro já existe. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<500, types.PostContatoResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<501, types.PostContatoResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<502, types.PostContatoResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<503, types.PostContatoResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<504, types.PostContatoResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   */
  postContato(body: types.PostContatoBodyParam, metadata: types.PostContatoMetadataParam): Promise<FetchResponse<200, types.PostContatoResponse200>> {
    return this.core.fetch('/v1/parceiros/clientes/{codigoCliente}/contatos', 'post', body, metadata);
  }

  /**
   * Permite atualizar um cliente previamente cadastrado.
   *
   * @summary Atualizar cliente
   * @throws FetchError<400, types.PutClienteResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<401, types.PutClienteResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<403, types.PutClienteResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<404, types.PutClienteResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<409, types.PutClienteResponse409> Conflito na operação. Geralmente ocorre quando o cadastro já existe. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<500, types.PutClienteResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<501, types.PutClienteResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<502, types.PutClienteResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<503, types.PutClienteResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<504, types.PutClienteResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   */
  putCliente(body: types.PutClienteBodyParam, metadata: types.PutClienteMetadataParam): Promise<FetchResponse<200, types.PutClienteResponse200>> {
    return this.core.fetch('/v1/parceiros/clientes/{codigoCliente}', 'put', body, metadata);
  }

  /**
   * Permite atualizar um contato de um cliente previamente cadastrado
   *
   * @summary Atualizar contato do cliente
   * @throws FetchError<400, types.PutContatoClienteResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<401, types.PutContatoClienteResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<403, types.PutContatoClienteResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<404, types.PutContatoClienteResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<409, types.PutContatoClienteResponse409> Conflito na operação. Geralmente ocorre quando o cadastro já existe. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<500, types.PutContatoClienteResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<501, types.PutContatoClienteResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<502, types.PutContatoClienteResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<503, types.PutContatoClienteResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<504, types.PutContatoClienteResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   */
  putContatoCliente(body: types.PutContatoClienteBodyParam, metadata: types.PutContatoClienteMetadataParam): Promise<FetchResponse<200, types.PutContatoClienteResponse200>> {
    return this.core.fetch('/v1/parceiros/clientes/{codigoCliente}/contatos/{codigoContato}', 'put', body, metadata);
  }

  /**
   * - Este serviço verifica apenas o estoque registrado no ERP Sankhya, sem considerar o
   * estoque do WMS.
   * - Ele leva em conta apenas o estoque próprio da empresa, ignorando produtos armazenados
   * por terceiros ou produtos de terceiros armazenados na empresa.
   * - Além disso, a API só retorna informações sobre produtos que tiveram movimentação de
   * estoque (entrada ou saída). Caso um produto tenha sido cadastrado, mas nunca tenha tido
   * movimentação, ele não aparecerá na resposta da API, em vez de retornar um valor "estoque
   * = zero".
   * - Versão mínima requirida do Sankhya Om para utilizar essa API: 4.34
   *
   * @summary Obter dados de estoque de um produto
   * @throws FetchError<400, types.GetEstoquePorProdutoResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<401, types.GetEstoquePorProdutoResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<403, types.GetEstoquePorProdutoResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<404, types.GetEstoquePorProdutoResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<500, types.GetEstoquePorProdutoResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<501, types.GetEstoquePorProdutoResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<502, types.GetEstoquePorProdutoResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<503, types.GetEstoquePorProdutoResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<504, types.GetEstoquePorProdutoResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   */
  getEstoquePorProduto(metadata: types.GetEstoquePorProdutoMetadataParam): Promise<FetchResponse<200, types.GetEstoquePorProdutoResponse200>> {
    return this.core.fetch('/v1/estoque/produtos/{codigoProduto}', 'get', metadata);
  }

  /**
   * - Permite obter o estoque de vários produtos. - Este serviço verifica apenas os estoques
   * registrado no ERP Sankhya, sem considerar os estoques do WMS.
   * - Ele leva em conta apenas os estoques próprio da empresa, ignorando produtos
   * armazenados por terceiros ou produtos de terceiros armazenados na empresa.
   * - Além disso, a API só retorna informações sobre produtos que tiveram movimentação de
   * estoque (entrada ou saída). Caso produtos tenham sido cadastrados, mas nunca tenham tido
   * movimentação, eles não aparecerão na resposta da API, em vez de retornar um valor
   * "estoque = zero".
   * - Versão mínima requirida do Sankhya Om para utilizar essa API: 4.34
   *
   * @summary Obter dados de estoque de vários produtos
   * @throws FetchError<400, types.GetEstoqueProdutosResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<401, types.GetEstoqueProdutosResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<403, types.GetEstoqueProdutosResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<404, types.GetEstoqueProdutosResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<500, types.GetEstoqueProdutosResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<501, types.GetEstoqueProdutosResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<502, types.GetEstoqueProdutosResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<503, types.GetEstoqueProdutosResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<504, types.GetEstoqueProdutosResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   */
  getEstoqueProdutos(metadata: types.GetEstoqueProdutosMetadataParam): Promise<FetchResponse<200, types.GetEstoqueProdutosResponse200>> {
    return this.core.fetch('/v1/estoque/produtos', 'get', metadata);
  }

  /**
   * Este endpoint calcula os impostos incidentes sobre uma operação de venda. Com base nos
   * dados fornecidos, como empresa, cliente, produtos e despesas acessórias, a API retorna
   * os valores calculados, incluindo base de cálculo, alíquotas e valores de impostos.
   *
   * É importante ressaltar que toda a parametrização tributária deve ser previamente
   * configurada no SankhyaOm, pois o endpoint não realiza essa configuração, apenas aplica
   * as regras já definidas no SankhyaOm.
   *
   *  Serviço está disponível no SankhyaOm a partir da versão 4.31.
   *
   * @summary Calcular Impostos em Vendas
   * @throws FetchError<400, types.PostV1FiscalImpostosCalculoResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<401, types.PostV1FiscalImpostosCalculoResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<403, types.PostV1FiscalImpostosCalculoResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<404, types.PostV1FiscalImpostosCalculoResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<500, types.PostV1FiscalImpostosCalculoResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<501, types.PostV1FiscalImpostosCalculoResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<502, types.PostV1FiscalImpostosCalculoResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<503, types.PostV1FiscalImpostosCalculoResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<504, types.PostV1FiscalImpostosCalculoResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   */
  postV1FiscalImpostosCalculo(body: types.PostV1FiscalImpostosCalculoBodyParam): Promise<FetchResponse<200, types.PostV1FiscalImpostosCalculoResponse200>> {
    return this.core.fetch('/v1/fiscal/impostos/calculo', 'post', body);
  }

  /**
   * Retorna a lista de Naturezas, com paginação, cadastradas no SankhyaOM.
   *
   * @summary Lista de Naturezas
   */
  getV1Naturezas(metadata?: types.GetV1NaturezasMetadataParam): Promise<FetchResponse<200, types.GetV1NaturezasResponse200>> {
    return this.core.fetch('/v1/naturezas', 'get', metadata);
  }

  /**
   * Retorna uma Natureza específica com base no parâmetro enviado na requisição.
   *
   * @summary Natureza Específica
   */
  getV1NaturezasCodigonatureza(metadata: types.GetV1NaturezasCodigonaturezaMetadataParam): Promise<FetchResponse<200, types.GetV1NaturezasCodigonaturezaResponse200>> {
    return this.core.fetch('/v1/naturezas/{codigoNatureza}', 'get', metadata);
  }

  /**
   * Retorna a lista de Centro de Resultado, com paginação, cadastradas no SankhyaOM.
   *
   * @summary Lista de Centros de Resultado
   */
  getV1CentrosResultado(metadata?: types.GetV1CentrosResultadoMetadataParam): Promise<FetchResponse<200, types.GetV1CentrosResultadoResponse200>> {
    return this.core.fetch('/v1/centros-resultado', 'get', metadata);
  }

  /**
   * Retorna um Centro de Resultado específico com base no parâmetro enviado na requisição.
   *
   * @summary Centro de Resultado Específico
   */
  getV1CentrosResultadoCodigocentroresultado(metadata: types.GetV1CentrosResultadoCodigocentroresultadoMetadataParam): Promise<FetchResponse<200, types.GetV1CentrosResultadoCodigocentroresultadoResponse200>> {
    return this.core.fetch('/v1/centros-resultado/{codigoCentroResultado}', 'get', metadata);
  }

  /**
   * Retorna a lista de Projetos, com paginação, cadastradas no SankhyaOM.
   *
   * @summary Lista de Projetos
   */
  getV1Projetos(metadata?: types.GetV1ProjetosMetadataParam): Promise<FetchResponse<200, types.GetV1ProjetosResponse200>> {
    return this.core.fetch('/v1/projetos', 'get', metadata);
  }

  /**
   * Retorna um Projeto específico com base no parâmetro enviado na requisição.
   *
   * @summary Projeto Específico
   */
  getV1ProjetosCodigoprojeto(metadata: types.GetV1ProjetosCodigoprojetoMetadataParam): Promise<FetchResponse<200, types.GetV1ProjetosCodigoprojetoResponse200>> {
    return this.core.fetch('/v1/projetos/{codigoProjeto}', 'get', metadata);
  }

  /**
   * Retorna a lista de Tipos de Operação, com paginação, cadastradas no SankhyaOM.
   *
   * @summary Lista de Tipos de Operação
   */
  getV1TiposOperacao(metadata?: types.GetV1TiposOperacaoMetadataParam): Promise<FetchResponse<200, types.GetV1TiposOperacaoResponse200>> {
    return this.core.fetch('/v1/tipos-operacao', 'get', metadata);
  }

  /**
   * Retorna um Tipo de Operação específico com base no parâmetro enviado na requisição.
   *
   * @summary Tipo de Operação Específico
   */
  getV1TiposOperacaoCodigotipooperacao(metadata: types.GetV1TiposOperacaoCodigotipooperacaoMetadataParam): Promise<FetchResponse<200, types.GetV1TiposOperacaoCodigotipooperacaoResponse200>> {
    return this.core.fetch('/v1/tipos-operacao/{codigoTipoOperacao}', 'get', metadata);
  }

  /**
   * Retorna a lista de Tipos de Pagamento (Tipos de Títulos), com paginação, cadastradas no
   * SankhyaOM.
   *
   * @summary Lista de Tipos de Pagamentos
   */
  getV1FinanceirosTiposPagamento(metadata?: types.GetV1FinanceirosTiposPagamentoMetadataParam): Promise<FetchResponse<200, types.GetV1FinanceirosTiposPagamentoResponse200>> {
    return this.core.fetch('/v1/financeiros/tipos-pagamento', 'get', metadata);
  }

  /**
   * Retorna um Tipo de Pagamento específico com base no parâmetro enviado na requisição.
   *
   * @summary Tipo de Pagamento específico
   */
  getV1FinanceirosTiposPagamentoCodigotipopagamento(metadata: types.GetV1FinanceirosTiposPagamentoCodigotipopagamentoMetadataParam): Promise<FetchResponse<200, types.GetV1FinanceirosTiposPagamentoCodigotipopagamentoResponse200>> {
    return this.core.fetch('/v1/financeiros/tipos-pagamento/{codigoTipoPagamento}', 'get', metadata);
  }

  /**
   * Retorna a lista de Moedas, com paginação, cadastradas no SankhyaOM.
   *
   * @summary Lista de Moedas
   */
  getV1FinanceirosMoedas(metadata?: types.GetV1FinanceirosMoedasMetadataParam): Promise<FetchResponse<200, types.GetV1FinanceirosMoedasResponse200>> {
    return this.core.fetch('/v1/financeiros/moedas', 'get', metadata);
  }

  /**
   * Retorna uma Moeda específica com base no parâmetro enviado na requisição.
   *
   * @summary Moeda Específica
   */
  getV1FinanceirosMoedasCodigomoeda(metadata: types.GetV1FinanceirosMoedasCodigomoedaMetadataParam): Promise<FetchResponse<200, types.GetV1FinanceirosMoedasCodigomoedaResponse200>> {
    return this.core.fetch('/v1/financeiros/moedas/{codigoMoeda}', 'get', metadata);
  }

  /**
   * Retorna uma lista de cotações da moeda envidad no contexto, com paginação, cadastradas
   * no SankhyaOM.
   *
   * @summary Lista de Cotações de Moedas
   */
  getV1FinanceirosMoedasCodigomoedaCotacoes(metadata: types.GetV1FinanceirosMoedasCodigomoedaCotacoesMetadataParam): Promise<FetchResponse<200, types.GetV1FinanceirosMoedasCodigomoedaCotacoesResponse200>> {
    return this.core.fetch('/v1/financeiros/moedas/{codigoMoeda}/cotacoes', 'get', metadata);
  }

  /**
   * Retorna a lista de Bandeiras TEF, com paginação, cadastradas no SankhyaOM.
   *
   * @summary Lista de Bandeiras TEF
   */
  getV1FinanceirosBandeirasTef(metadata?: types.GetV1FinanceirosBandeirasTefMetadataParam): Promise<FetchResponse<200, types.GetV1FinanceirosBandeirasTefResponse200>> {
    return this.core.fetch('/v1/financeiros/bandeiras-tef', 'get', metadata);
  }

  /**
   * Retorna a lista de Redes (Adquirentes) TEF, com paginação, cadastradas no SankhyaOM.
   *
   * @summary Lista de Redes (Adquirentes) TEF
   */
  getV1FinanceirosRedesTef(metadata?: types.GetV1FinanceirosRedesTefMetadataParam): Promise<FetchResponse<200, types.GetV1FinanceirosRedesTefResponse200>> {
    return this.core.fetch('/v1/financeiros/redes-tef', 'get', metadata);
  }

  /**
   * Retorna uma lista de Conta Bancária, com paginação, cadastradas no SankhyaOM.
   *
   * @summary Lista de Contas Bancárias
   */
  getV1FinanceirosContasBancaria(metadata?: types.GetV1FinanceirosContasBancariaMetadataParam): Promise<FetchResponse<200, types.GetV1FinanceirosContasBancariaResponse200>> {
    return this.core.fetch('/v1/financeiros/contas-bancaria', 'get', metadata);
  }

  /**
   * Retorna uma Conta Bancária específica com base no parâmetro enviado na requisição.
   *
   * @summary Conta Bancária Específica
   */
  getV1FinanceirosContasBancariaCodigocontabancaria(metadata: types.GetV1FinanceirosContasBancariaCodigocontabancariaMetadataParam): Promise<FetchResponse<200, types.GetV1FinanceirosContasBancariaCodigocontabancariaResponse200>> {
    return this.core.fetch('/v1/financeiros/contas-bancaria/{codigoContaBancaria}', 'get', metadata);
  }

  /**
   * Endpoint `GET /v1/financeiros/receitas` - Fornece acesso aos dados financeiros de
   * receitas cadastrados no SankhyaOM.
   *
   * @summary Obter receitas
   * @throws FetchError<400, types.GetFinanceirosResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<401, types.GetFinanceirosResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<403, types.GetFinanceirosResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<404, types.GetFinanceirosResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<500, types.GetFinanceirosResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<501, types.GetFinanceirosResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<502, types.GetFinanceirosResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<503, types.GetFinanceirosResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<504, types.GetFinanceirosResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   */
  getFinanceiros(metadata: types.GetFinanceirosMetadataParam): Promise<FetchResponse<200, types.GetFinanceirosResponse200>> {
    return this.core.fetch('/v1/financeiros/receitas', 'get', metadata);
  }

  /**
   * Registra financeiro de receita
   *
   * @summary Registra financeiro de receita
   * @throws FetchError<400, types.AddFinanceiroReceitaInclusaoResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<401, types.AddFinanceiroReceitaInclusaoResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<403, types.AddFinanceiroReceitaInclusaoResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<404, types.AddFinanceiroReceitaInclusaoResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<500, types.AddFinanceiroReceitaInclusaoResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<501, types.AddFinanceiroReceitaInclusaoResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<502, types.AddFinanceiroReceitaInclusaoResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<503, types.AddFinanceiroReceitaInclusaoResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<504, types.AddFinanceiroReceitaInclusaoResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   */
  addFinanceiroReceitaInclusao(body: types.AddFinanceiroReceitaInclusaoBodyParam): Promise<FetchResponse<200, types.AddFinanceiroReceitaInclusaoResponse200>> {
    return this.core.fetch('/v1/financeiros/receitas', 'post', body);
  }

  /**
   * Endpoint `PUT /v1/financeiros/receitas/{codigoFinanceiro}` - Atualiza os dados
   * financeiros de receitas cadastrados no SankhyaOM.
   *
   * @summary Atualizar Financeiro
   */
  addFinanceiroReceitaAtualizar(body: types.AddFinanceiroReceitaAtualizarBodyParam, metadata: types.AddFinanceiroReceitaAtualizarMetadataParam): Promise<FetchResponse<200, types.AddFinanceiroReceitaAtualizarResponse200>> {
    return this.core.fetch('/v1/financeiros/receitas/{codigoFinanceiro}', 'put', body, metadata);
  }

  /**
   * Realiza baixa da Receitas
   *
   * @summary Realiza baixa da Receitas
   */
  addFinanceiroReceitasBaixa(body: types.AddFinanceiroReceitasBaixaBodyParam, metadata: types.AddFinanceiroReceitasBaixaMetadataParam): Promise<FetchResponse<200, types.AddFinanceiroReceitasBaixaResponse200>> {
    return this.core.fetch('/v1/financeiros/receitas/{codigoFinanceiro}/baixa', 'post', body, metadata);
  }

  /**
   * Endpoint `GET /v1/financeiros/despesas` - Fornece acesso aos dados financeiros de
   * despesas lançados no SankhyaOM.
   *
   * @summary Obter Despesas
   * @throws FetchError<400, types.GetFinanceirosDespesasResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<401, types.GetFinanceirosDespesasResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<403, types.GetFinanceirosDespesasResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<404, types.GetFinanceirosDespesasResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<500, types.GetFinanceirosDespesasResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<501, types.GetFinanceirosDespesasResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<502, types.GetFinanceirosDespesasResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<503, types.GetFinanceirosDespesasResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   * @throws FetchError<504, types.GetFinanceirosDespesasResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   *
   */
  getFinanceirosDespesas(metadata: types.GetFinanceirosDespesasMetadataParam): Promise<FetchResponse<200, types.GetFinanceirosDespesasResponse200>> {
    return this.core.fetch('/v1/financeiros/despesas', 'get', metadata);
  }

  /**
   * Registra financeiro de despesa
   *
   * @summary Registra financeiro de despesa
   * @throws FetchError<400, types.AddFinanceiroDespesaInclusaoResponse400> Informações Inválidas. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<401, types.AddFinanceiroDespesaInclusaoResponse401> Não autenticado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<403, types.AddFinanceiroDespesaInclusaoResponse403> Autenticação inválida. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<404, types.AddFinanceiroDespesaInclusaoResponse404> Dados não encontrados. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<500, types.AddFinanceiroDespesaInclusaoResponse500> Erro interno no servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<501, types.AddFinanceiroDespesaInclusaoResponse501> Não implementado. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<502, types.AddFinanceiroDespesaInclusaoResponse502> Retorno inválido do servidor. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<503, types.AddFinanceiroDespesaInclusaoResponse503> Serviço indisponível no momento. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   * @throws FetchError<504, types.AddFinanceiroDespesaInclusaoResponse504> Tempo de execução excedido. Clique
   * [aqui](https://developer.sankhya.com.br/reference/c%C3%B3digos-de-retorno-da-api) para
   * mais detalhes.
   */
  addFinanceiroDespesaInclusao(body: types.AddFinanceiroDespesaInclusaoBodyParam): Promise<FetchResponse<200, types.AddFinanceiroDespesaInclusaoResponse200>> {
    return this.core.fetch('/v1/financeiros/despesas', 'post', body);
  }

  /**
   * Endpoint `PUT /v1/financeiros/despesas/{codigoFinanceiro}` - Atualiza os dados
   * financeiros de despesas cadastrados no SankhyaOM.
   *
   * @summary Atualizar Financeiro
   */
  addFinanceiroDespesaAtualizar(body: types.AddFinanceiroDespesaAtualizarBodyParam, metadata: types.AddFinanceiroDespesaAtualizarMetadataParam): Promise<FetchResponse<200, types.AddFinanceiroDespesaAtualizarResponse200>> {
    return this.core.fetch('/v1/financeiros/despesas/{codigoFinanceiro}', 'put', body, metadata);
  }

  /**
   * Realiza baixa da Despesa
   *
   * @summary Realiza baixa da Despesa
   */
  addFinanceiroDespesaBaixa(body: types.AddFinanceiroDespesaBaixaBodyParam, metadata: types.AddFinanceiroDespesaBaixaMetadataParam): Promise<FetchResponse<200, types.AddFinanceiroDespesaBaixaResponse200>> {
    return this.core.fetch('/v1/financeiros/despesas/{codigoFinanceiro}/baixa', 'post', body, metadata);
  }

  /**
   * Retorna uma lista de Cargos, com paginação, cadastradas no SankhyaOM. 
   *
   *  Versão mínima do módulo pessoal: **5.48.0**
   *
   * @summary Lista de Cargos
   */
  getV1PessoalCargos(metadata?: types.GetV1PessoalCargosMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalCargosResponse200>> {
    return this.core.fetch('/v1/pessoal/cargos', 'get', metadata);
  }

  /**
   * Retorna um Cargo específico com base no parâmetro enviado na requisição. 
   *
   *  Versão mínima do módulo pessoal: **5.48.0**
   *
   * @summary Cargo específico
   */
  getV1PessoalCargosCodigocargo(metadata: types.GetV1PessoalCargosCodigocargoMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalCargosCodigocargoResponse200>> {
    return this.core.fetch('/v1/pessoal/cargos/{codigoCargo}', 'get', metadata);
  }

  /**
   * Retorna uma lista de Funções, com paginação, cadastradas no SankhyaOM. 
   *
   *  Versão mínima do módulo pessoal: **5.48.0**
   *
   * @summary Lista de Funções
   */
  getV1PessoalFuncoes(metadata?: types.GetV1PessoalFuncoesMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalFuncoesResponse200>> {
    return this.core.fetch('/v1/pessoal/funcoes', 'get', metadata);
  }

  /**
   * Retorna uma Função específica com base no parâmetro enviado na requisição. 
   *
   *  Versão mínima do módulo pessoal: **5.48.0**
   *
   * @summary Função específica
   */
  getV1PessoalFuncoesCodigofuncao(metadata: types.GetV1PessoalFuncoesCodigofuncaoMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalFuncoesCodigofuncaoResponse200>> {
    return this.core.fetch('/v1/pessoal/funcoes/{codigoFuncao}', 'get', metadata);
  }

  /**
   * Retorna uma lista de Departamentos, com paginação, cadastradas no SankhyaOM. 
   *
   *  Versão mínima do módulo pessoal: **5.48.0**
   *
   * @summary Lista de Departamentos
   */
  getV1PessoalDepartamentos(metadata?: types.GetV1PessoalDepartamentosMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalDepartamentosResponse200>> {
    return this.core.fetch('/v1/pessoal/departamentos', 'get', metadata);
  }

  /**
   * Retorna um Departamento específico com base no parâmetro enviado na requisição. 
   *
   *  Versão mínima do módulo pessoal: **5.48.0**
   *
   * @summary Departamento específico
   */
  getV1PessoalDepartamentosCodigodepartamento(metadata: types.GetV1PessoalDepartamentosCodigodepartamentoMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalDepartamentosCodigodepartamentoResponse200>> {
    return this.core.fetch('/v1/pessoal/departamentos/{codigoDepartamento}', 'get', metadata);
  }

  /**
   * Retorna uma lista de Locais De Trabalho, com paginação, cadastradas no SankhyaOM. 
   *
   *  Versão mínima do módulo pessoal: **5.48.0**
   *
   * @summary Lista de Locais de Trabalho
   */
  getV1PessoalLocaisPonto(metadata?: types.GetV1PessoalLocaisPontoMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalLocaisPontoResponse200>> {
    return this.core.fetch('/v1/pessoal/locais-ponto', 'get', metadata);
  }

  /**
   * Retorna um Local De Trabalho específico com base no parâmetro enviado na requisição. 
   *
   *  Versão mínima do módulo pessoal: **5.48.0**
   *
   * @summary Local De Trabalho específico
   */
  getV1PessoalLocaisPontoCodigolocalponto(metadata: types.GetV1PessoalLocaisPontoCodigolocalpontoMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalLocaisPontoCodigolocalpontoResponse200>> {
    return this.core.fetch('/v1/pessoal/locais-ponto/{codigoLocalPonto}', 'get', metadata);
  }

  /**
   * Retorna uma lista de Histórico de ocorrências, com paginação, cadastradas no SankhyaOM. 
   *
   *  Versão mínima do módulo pessoal: **5.50.0**
   *
   * @summary Lista de Histórico de ocorrências
   */
  getV1PessoalHistoricosOcorrencia(metadata?: types.GetV1PessoalHistoricosOcorrenciaMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalHistoricosOcorrenciaResponse200>> {
    return this.core.fetch('/v1/pessoal/historicos-ocorrencia', 'get', metadata);
  }

  /**
   * Retorna um Histórico ocorrência específico com base no parâmetro enviado na requisição. 
   *
   *  Versão mínima do módulo pessoal: **5.50.0**
   *
   * @summary Histórico ocorrência espécífico
   */
  getV1PessoalHistoricosOcorrenciaCodigohistoricoocorrencia(metadata: types.GetV1PessoalHistoricosOcorrenciaCodigohistoricoocorrenciaMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalHistoricosOcorrenciaCodigohistoricoocorrenciaResponse200>> {
    return this.core.fetch('/v1/pessoal/historicos-ocorrencia/{codigoHistoricoOcorrencia}', 'get', metadata);
  }

  /**
   * Retorna todos os registros de ocorrência. 
   *
   *  Versão mínima do módulo pessoal: **5.50.0**
   *
   * @summary Registro de todas as ocorrências
   */
  getV1PessoalOcorrencias(metadata?: types.GetV1PessoalOcorrenciasMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalOcorrenciasResponse200>> {
    return this.core.fetch('/v1/pessoal/ocorrencias', 'get', metadata);
  }

  /**
   * Retorna uma lista de Registros de Ocorrência, com paginação, cadastradas no SankhyaOM. 
   *
   *  Versão mínima do módulo pessoal: **5.50.0**
   *
   * @summary Lista de Registros de Ocorrência de um determinado funcionário e empresa
   */
  getV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaOcorrencias(metadata: types.GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaOcorrenciasMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaOcorrenciasResponse200>> {
    return this.core.fetch('/v1/pessoal/funcionarios/{codigoFuncionario}/empresas/{codigoEmpresa}/ocorrencias', 'get', metadata);
  }

  /**
   * Retorna uma lista de funcionários, com paginação, cadastrados no SankhyaOM. 
   *
   *  Versão mínima do módulo pessoal: **5.51.0**
   *
   * @summary Lista os funcionários modificados
   */
  getV1PessoalFuncionarios(metadata?: types.GetV1PessoalFuncionariosMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalFuncionariosResponse200>> {
    return this.core.fetch('/v1/pessoal/funcionarios', 'get', metadata);
  }

  /**
   * Retorna os dados de um funcionário em uma empresa com base nos parâmetros enviados na
   * requisição. 
   *
   *  Versão mínima do módulo pessoal: **5.51.0**
   *
   * @summary Retorna os dados completos de um funcionário em uma empresa
   */
  getV1PessoalFuncionariosCodigofuncionarioEmpresaCodigoempresa(metadata: types.GetV1PessoalFuncionariosCodigofuncionarioEmpresaCodigoempresaMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalFuncionariosCodigofuncionarioEmpresaCodigoempresaResponse200>> {
    return this.core.fetch('/v1/pessoal/funcionarios/{codigoFuncionario}/empresa/{codigoEmpresa}', 'get', metadata);
  }

  /**
   * Retorna uma lista de Sindicatos, com paginação, cadastradas no SankhyaOM. 
   *
   *  Versão mínima do módulo pessoal: **5.53.0**
   *
   * @summary Lista de Sindicatos
   */
  getV1PessoalSindicatos(metadata?: types.GetV1PessoalSindicatosMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalSindicatosResponse200>> {
    return this.core.fetch('/v1/pessoal/sindicatos', 'get', metadata);
  }

  /**
   * Retorna um Sindicato específico com base no parâmetro enviado na requisição. 
   *
   *  Versão mínima do módulo pessoal: **5.53.0**
   *
   * @summary Sindicato específico
   */
  getV1PessoalSindicatosCodigosindicato(metadata: types.GetV1PessoalSindicatosCodigosindicatoMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalSindicatosCodigosindicatoResponse200>> {
    return this.core.fetch('/v1/pessoal/sindicatos/{codigoSindicato}', 'get', metadata);
  }

  /**
   * Retorna uma lista de Faltas, com paginação, cadastradas no SankhyaOM. 
   *
   *  Versão mínima do módulo pessoal: **5.53.0**
   *
   * @summary Lista de Faltas
   */
  getV1PessoalFaltas(metadata?: types.GetV1PessoalFaltasMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalFaltasResponse200>> {
    return this.core.fetch('/v1/pessoal/faltas', 'get', metadata);
  }

  /**
   * Retorna uma lista de Registros de Faltas, com paginação, cadastradas no SankhyaOM. 
   *
   *  Versão mínima do módulo pessoal: **5.53.0**
   *
   * @summary Lista de registros de Faltas de um determinado funcionário e empresa.
   */
  getV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaFaltas(metadata: types.GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaFaltasMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaFaltasResponse200>> {
    return this.core.fetch('/v1/pessoal/funcionarios/{codigoFuncionario}/empresas/{codigoEmpresa}/faltas', 'get', metadata);
  }

  /**
   * Retorna uma lista de Volumes, com paginação, cadastrados no SankhyaOM.
   *
   * @summary Lista de Volumes de Produto
   */
  getV1ProdutosVolumes(metadata?: types.GetV1ProdutosVolumesMetadataParam): Promise<FetchResponse<200, types.GetV1ProdutosVolumesResponse200>> {
    return this.core.fetch('/v1/produtos/volumes', 'get', metadata);
  }

  /**
   * Retorna um Volume específico com base no parâmetro enviado na requisição.
   *
   * @summary Volume específico
   */
  getV1ProdutosVolumesCodigovolume(metadata: types.GetV1ProdutosVolumesCodigovolumeMetadataParam): Promise<FetchResponse<200, types.GetV1ProdutosVolumesCodigovolumeResponse200>> {
    return this.core.fetch('/v1/produtos/volumes/{codigoVolume}', 'get', metadata);
  }

  /**
   * Retorna uma lista de Atrasos, com paginação, cadastradas no SankhyaOM. 
   *
   *  Versão mínima do módulo pessoal: **5.53.0**
   *
   * @summary Lista de Atrasos
   */
  getV1PessoalAtrasos(metadata?: types.GetV1PessoalAtrasosMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalAtrasosResponse200>> {
    return this.core.fetch('/v1/pessoal/atrasos', 'get', metadata);
  }

  /**
   * Retorna uma lista de Registros de Atrasos, com paginação, cadastradas no SankhyaOM. 
   *
   *  Versão mínima do módulo pessoal: **5.53.0**
   *
   * @summary Lista de registros de Atrasos de um determinado funcionário e empresa.
   */
  getV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaAtrasos(metadata: types.GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaAtrasosMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaAtrasosResponse200>> {
    return this.core.fetch('/v1/pessoal/funcionarios/{codigoFuncionario}/empresas/{codigoEmpresa}/atrasos', 'get', metadata);
  }

  /**
   * Retorna uma lista de Empresas, com paginação, cadastradas no SankhyaOM.  
   *
   *  Versão mínima do módulo pessoal: **5.54.0**
   *
   * @summary Lista de Empresas
   */
  getV1PessoalEmpresas(metadata?: types.GetV1PessoalEmpresasMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalEmpresasResponse200>> {
    return this.core.fetch('/v1/pessoal/empresas', 'get', metadata);
  }

  /**
   * Retorna uma empresa específica com base no parâmetro enviado na requisição.  
   *
   *  Versão mínima do módulo pessoal: **5.54.0**
   *
   * @summary Empresa específica
   */
  getV1PessoalEmpresasCodigoempresa(metadata: types.GetV1PessoalEmpresasCodigoempresaMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalEmpresasCodigoempresaResponse200>> {
    return this.core.fetch('/v1/pessoal/empresas/{codigoEmpresa}', 'get', metadata);
  }

  /**
   * Retorna todos os registros de cargas horárias. 
   *
   *  Versão mínima do módulo pessoal: **5.53.0**
   *
   * @summary Registro de todas as cargas horárias
   */
  getV1PessoalCargaHoraria(metadata?: types.GetV1PessoalCargaHorariaMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalCargaHorariaResponse200>> {
    return this.core.fetch('/v1/pessoal/carga-horaria', 'get', metadata);
  }

  /**
   * Retorna todos os registros de cargas horárias históricas. 
   *
   *  Versão mínima do módulo pessoal: **5.53.0**
   *
   * @summary Registro de todas as cargas horárias históricas
   */
  getV1PessoalCargaHorariaHistorica(metadata?: types.GetV1PessoalCargaHorariaHistoricaMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalCargaHorariaHistoricaResponse200>> {
    return this.core.fetch('/v1/pessoal/carga-horaria-historica', 'get', metadata);
  }

  /**
   * Retorna uma lista de carga horária histórica, com paginação, cadastradas no SankhyaOM. 
   *
   *  Versão mínima do módulo pessoal: **5.53.0**
   *
   * @summary Lista de Registros de carga horária histórica de um determinado funcionário e empresa
   */
  getV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaCargaHorariaHistorica(metadata: types.GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaCargaHorariaHistoricaMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaCargaHorariaHistoricaResponse200>> {
    return this.core.fetch('/v1/pessoal/funcionarios/{codigoFuncionario}/empresas/{codigoEmpresa}/carga-horaria-historica', 'get', metadata);
  }

  /**
   * Retorna uma lista de Locais de Estoque, com paginação, cadastradas no SankhyaOM.
   *
   * @summary Lista de Locais de Estoque
   */
  getV1EstoqueLocais(metadata?: types.GetV1EstoqueLocaisMetadataParam): Promise<FetchResponse<200, types.GetV1EstoqueLocaisResponse200>> {
    return this.core.fetch('/v1/estoque/locais', 'get', metadata);
  }

  /**
   * Retorna um Local de Estoque específico com base no parâmetro enviado na requisição.
   *
   * @summary Local de Estoque específico
   */
  getV1EstoqueLocaisCodigolocal(metadata: types.GetV1EstoqueLocaisCodigolocalMetadataParam): Promise<FetchResponse<200, types.GetV1EstoqueLocaisCodigolocalResponse200>> {
    return this.core.fetch('/v1/estoque/locais/{codigoLocal}', 'get', metadata);
  }

  /**
   * Permite acessar a lista de motoristas cadastrados no ERP.
   *
   * @summary Retornar lista de motoristas
   */
  getMotoristas(metadata: types.GetMotoristasMetadataParam): Promise<FetchResponse<200, types.GetMotoristasResponse200>> {
    return this.core.fetch('/v1/parceiros/motoristas', 'get', metadata);
  }

  /**
   * Permite incluir um motorista no ERP.
   *
   * @summary Incluir motorista
   */
  postMotorista(body: types.PostMotoristaBodyParam): Promise<FetchResponse<200, types.PostMotoristaResponse200>> {
    return this.core.fetch('/v1/parceiros/motoristas', 'post', body);
  }

  /**
   * Retorna os dados de um motorista específico.
   *
   * @summary Consultar um motorista pelo código
   */
  getMotoristaById(metadata: types.GetMotoristaByIdMetadataParam): Promise<FetchResponse<200, types.GetMotoristaByIdResponse200>> {
    return this.core.fetch('/v1/parceiros/motoristas/{codigoMotorista}', 'get', metadata);
  }

  /**
   * Permite atualizar os dados de um motorista específico pelo seu código.
   *
   * @summary Atualizar um motorista existente
   */
  putMotorista(body: types.PutMotoristaBodyParam, metadata: types.PutMotoristaMetadataParam): Promise<FetchResponse<200, types.PutMotoristaResponse200>> {
    return this.core.fetch('/v1/parceiros/motoristas/{codigoMotorista}', 'put', body, metadata);
  }

  /**
   * Retorna uma lista de Vendedores, com paginação, cadastrados no SankhyaOM.
   *
   * @summary Lista de Vendedores
   */
  getV1Vendedores(metadata?: types.GetV1VendedoresMetadataParam): Promise<FetchResponse<200, types.GetV1VendedoresResponse200>> {
    return this.core.fetch('/v1/vendedores', 'get', metadata);
  }

  /**
   * Retorna um Vendedor específico com base no parâmetro enviado na requisição.
   *
   * @summary Vendedor específico
   */
  getV1VendedoresCodigovendedor(metadata: types.GetV1VendedoresCodigovendedorMetadataParam): Promise<FetchResponse<200, types.GetV1VendedoresCodigovendedorResponse200>> {
    return this.core.fetch('/v1/vendedores/{codigoVendedor}', 'get', metadata);
  }

  /**
   * Retorna uma lista de Usuários, com paginação, cadastradas no SankhyaOM.
   *
   * @summary Lista de Usuários
   */
  getV1Usuarios(metadata?: types.GetV1UsuariosMetadataParam): Promise<FetchResponse<200, types.GetV1UsuariosResponse200>> {
    return this.core.fetch('/v1/usuarios', 'get', metadata);
  }

  /**
   * Retorna um Usuário específico com base no parâmetro enviado na requisição.
   *
   * @summary Usuário específico
   */
  getV1UsuariosCodigousuario(metadata: types.GetV1UsuariosCodigousuarioMetadataParam): Promise<FetchResponse<200, types.GetV1UsuariosCodigousuarioResponse200>> {
    return this.core.fetch('/v1/usuarios/{codigoUsuario}', 'get', metadata);
  }

  /**
   * Permite acessar a lista de Ordens de Carga cadastradas no ERP, com a possibilidade de
   * filtrar por empresa.
   *
   * @summary Retornar lista de Ordens de Carga
   */
  getOrdensCarga(metadata: types.GetOrdensCargaMetadataParam): Promise<FetchResponse<200, types.GetOrdensCargaResponse200>> {
    return this.core.fetch('/v1/logistica/ordens-carga', 'get', metadata);
  }

  /**
   * Permite incluir uma nova Ordem de Carga no ERP.
   *
   * @summary Incluir uma nova Ordem de Carga
   */
  postOrdemCarga(body: types.PostOrdemCargaBodyParam): Promise<FetchResponse<200, types.PostOrdemCargaResponse200>> {
    return this.core.fetch('/v1/logistica/ordens-carga', 'post', body);
  }

  /**
   * Retorna os dados de uma única Ordem de Carga a partir do seu código e do código da
   * empresa.
   *
   * @summary Consultar uma Ordem de Carga específica
   */
  getOrdemCargaPorCodigo(metadata: types.GetOrdemCargaPorCodigoMetadataParam): Promise<FetchResponse<200, types.GetOrdemCargaPorCodigoResponse200>> {
    return this.core.fetch('/v1/logistica/empresas/{codigoEmpresa}/ordens-carga/{codigoOrdemCarga}', 'get', metadata);
  }

  /**
   * Permite a atualização completa dos dados de uma Ordem de Carga  a partir do seu código
   * de identificação e do código da empresa.
   *
   * @summary Atualizar uma Ordem de Carga existente
   */
  putOrdemCarga(body: types.PutOrdemCargaBodyParam, metadata: types.PutOrdemCargaMetadataParam): Promise<FetchResponse<200, types.PutOrdemCargaResponse200>> {
    return this.core.fetch('/v1/logistica/empresas/{codigoEmpresa}/ordens-carga/{codigoOrdemCarga}', 'put', body, metadata);
  }

  /**
   * Retorna a lista de pedidos atualmente associados a uma Ordem de Carga específica.
   *
   * @summary Consultar Pedidos da Ordem de Carga (Lista)
   */
  getPedidosByOrdemCarga(metadata: types.GetPedidosByOrdemCargaMetadataParam): Promise<FetchResponse<200, types.GetPedidosByOrdemCargaResponse200>> {
    return this.core.fetch('/v1/logistica/empresas/{codigoEmpresa}/ordens-carga/{codigoOrdemCarga}/pedidos/{codigoPedido}', 'get', metadata);
  }

  /**
   * Adiciona um pedido a uma Ordem de Carga existente.
   *
   *
   *
   * **Regras para atualização de ordem de carga no pedido:**
   *
   * * A Ordem de Carga deve estar com a situação Aberta.
   *
   * * O pedido deve estar confirmado e não faturado totalmente.
   *
   * @summary Adicionar Pedidos à Ordem de Carga (Lista)
   */
  addPedidosToOrdemCarga(metadata: types.AddPedidosToOrdemCargaMetadataParam): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/v1/logistica/empresas/{codigoEmpresa}/ordens-carga/{codigoOrdemCarga}/pedidos/{codigoPedido}', 'put', metadata);
  }

  /**
   * Remove um único pedido de uma Ordem de Carga existente, identificado pelo `codigoPedido`
   * no path.
   *
   *
   *
   * **Regras para atualização de ordem de carga no pedido:**
   *
   * * A Ordem de Carga deve estar com a situação Aberta.
   *
   * * O pedido deve estar confirmado e não faturado totalmente.
   *
   * @summary Remover Pedido Específico da Ordem de Carga
   */
  removePedidoFromOrdemCarga(metadata: types.RemovePedidoFromOrdemCargaMetadataParam): Promise<FetchResponse<number, unknown>> {
    return this.core.fetch('/v1/logistica/empresas/{codigoEmpresa}/ordens-carga/{codigoOrdemCarga}/pedidos/{codigoPedido}/delete', 'put', metadata);
  }

  /**
   * Retorna uma lista de Produtos, com paginação, cadastradas no SankhyaOM.
   *
   * @summary Lista de Produtos
   */
  getV1Produtos(metadata?: types.GetV1ProdutosMetadataParam): Promise<FetchResponse<200, types.GetV1ProdutosResponse200>> {
    return this.core.fetch('/v1/produtos', 'get', metadata);
  }

  /**
   * Retorna um Produto específico com base no parâmetro enviado na requisição.
   *
   * @summary Produto específico
   */
  getV1ProdutosCodigoproduto(metadata: types.GetV1ProdutosCodigoprodutoMetadataParam): Promise<FetchResponse<200, types.GetV1ProdutosCodigoprodutoResponse200>> {
    return this.core.fetch('/v1/produtos/{codigoProduto}', 'get', metadata);
  }

  /**
   * Retorna uma lista de Grupos de Produto, com paginação, cadastradas no SankhyaOM.
   *
   * @summary Lista de Grupos de Produto
   */
  getV1ProdutosGrupos(metadata?: types.GetV1ProdutosGruposMetadataParam): Promise<FetchResponse<200, types.GetV1ProdutosGruposResponse200>> {
    return this.core.fetch('/v1/produtos/grupos', 'get', metadata);
  }

  /**
   * Retorna um Grupo de Produto específico com base no parâmetro enviado na requisição.
   *
   * @summary Grupo de Produto específico
   */
  getV1ProdutosGruposCodigogrupoproduto(metadata: types.GetV1ProdutosGruposCodigogrupoprodutoMetadataParam): Promise<FetchResponse<200, types.GetV1ProdutosGruposCodigogrupoprodutoResponse200>> {
    return this.core.fetch('/v1/produtos/grupos/{codigoGrupoProduto}', 'get', metadata);
  }

  /**
   * Retorna uma lista de Regiões, com paginação, cadastradas no SankhyaOM.
   *
   * @summary Lista de Regiões
   */
  getV1Regioes(metadata?: types.GetV1RegioesMetadataParam): Promise<FetchResponse<200, types.GetV1RegioesResponse200>> {
    return this.core.fetch('/v1/regioes', 'get', metadata);
  }

  /**
   * Retorna um Região específica com base no parâmetro enviado na requisição.
   *
   * @summary Região específica
   */
  getV1RegioesCodigoregiao(metadata: types.GetV1RegioesCodigoregiaoMetadataParam): Promise<FetchResponse<200, types.GetV1RegioesCodigoregiaoResponse200>> {
    return this.core.fetch('/v1/regioes/{codigoRegiao}', 'get', metadata);
  }

  /**
   * Retorna uma lista de Cidades, com paginação, cadastradas no SankhyaOM.
   *
   * @summary Lista de Cidades
   */
  getV1Cidades(metadata?: types.GetV1CidadesMetadataParam): Promise<FetchResponse<200, types.GetV1CidadesResponse200>> {
    return this.core.fetch('/v1/cidades', 'get', metadata);
  }

  /**
   * Retorna uma Cidade específica com base no parâmetro enviado na requisição.
   *
   * @summary Cidade específica
   */
  getV1CidadesCodigocidade(metadata: types.GetV1CidadesCodigocidadeMetadataParam): Promise<FetchResponse<200, types.GetV1CidadesCodigocidadeResponse200>> {
    return this.core.fetch('/v1/cidades/{codigoCidade}', 'get', metadata);
  }

  /**
   * Retorna uma lista de Logradouros, com paginação, cadastradas no SankhyaOM.
   *
   * @summary Lista de Logradouros
   */
  getV1Logradouros(metadata?: types.GetV1LogradourosMetadataParam): Promise<FetchResponse<200, types.GetV1LogradourosResponse200>> {
    return this.core.fetch('/v1/logradouros', 'get', metadata);
  }

  /**
   * Retorna um Logradouro específico com base no parâmetro enviado na requisição.
   *
   * @summary Logradouro específico
   */
  getV1LogradourosCodigologradouro(metadata: types.GetV1LogradourosCodigologradouroMetadataParam): Promise<FetchResponse<200, types.GetV1LogradourosCodigologradouroResponse200>> {
    return this.core.fetch('/v1/logradouros/{codigoLogradouro}', 'get', metadata);
  }

  /**
   * Permite acessar a lista de transportadoras cadastradas no ERP.
   *
   * @summary Retornar lista de transportadoras
   */
  getTransportadoras(metadata: types.GetTransportadorasMetadataParam): Promise<FetchResponse<200, types.GetTransportadorasResponse200>> {
    return this.core.fetch('/v1/parceiros/transportadoras', 'get', metadata);
  }

  /**
   * Permite incluir uma transportadora no ERP.
   *
   * @summary Incluir transportadora
   */
  postTransportadora(body: types.PostTransportadoraBodyParam): Promise<FetchResponse<200, types.PostTransportadoraResponse200>> {
    return this.core.fetch('/v1/parceiros/transportadoras', 'post', body);
  }

  /**
   * Retorna os dados de uma transportadora específica.
   *
   * @summary Consultar uma transportadora pelo código
   */
  getTransportadoraById(metadata: types.GetTransportadoraByIdMetadataParam): Promise<FetchResponse<200, types.GetTransportadoraByIdResponse200>> {
    return this.core.fetch('/v1/parceiros/transportadoras/{codigoTransportadora}', 'get', metadata);
  }

  /**
   * Permite atualizar os dados de uma transportadora específica pelo seu código.
   *
   * @summary Atualizar uma transportadora existente
   */
  putTransportadora(body: types.PutTransportadoraBodyParam, metadata: types.PutTransportadoraMetadataParam): Promise<FetchResponse<200, types.PutTransportadoraResponse200>> {
    return this.core.fetch('/v1/parceiros/transportadoras/{codigoTransportadora}', 'put', body, metadata);
  }

  /**
   * Retorna uma lista de Bairros, com paginação, cadastradas no SankhyaOM.
   *
   * @summary Lista de Bairros
   */
  getV1Bairros(metadata?: types.GetV1BairrosMetadataParam): Promise<FetchResponse<200, types.GetV1BairrosResponse200>> {
    return this.core.fetch('/v1/bairros', 'get', metadata);
  }

  /**
   * Retorna um Bairro específico com base no parâmetro enviado na requisição.
   *
   * @summary Bairro específico
   */
  getV1BairrosCodigobairro(metadata: types.GetV1BairrosCodigobairroMetadataParam): Promise<FetchResponse<200, types.GetV1BairrosCodigobairroResponse200>> {
    return this.core.fetch('/v1/bairros/{codigoBairro}', 'get', metadata);
  }

  /**
   * Retorna uma lista de Componentes que compõe um respectivo Produto, cadastradas no
   * SankhyaOM.
   *
   * @summary Componentes de um respectivo Produto
   */
  getV1ProdutosCodigoprodutoComponentes(metadata: types.GetV1ProdutosCodigoprodutoComponentesMetadataParam): Promise<FetchResponse<200, types.GetV1ProdutosCodigoprodutoComponentesResponse200>> {
    return this.core.fetch('/v1/produtos/{codigoProduto}/componentes', 'get', metadata);
  }

  /**
   * Retorna uma lista de Veículos ativos e inativos, com paginação, cadastradas no
   * SankhyaOM.
   *
   * @summary Lista de Veículos
   */
  getV1Veiculos(metadata?: types.GetV1VeiculosMetadataParam): Promise<FetchResponse<200, types.GetV1VeiculosResponse200>> {
    return this.core.fetch('/v1/veiculos', 'get', metadata);
  }

  /**
   * Retorna um Veículo específico com base no parâmetro enviado na requisição.
   *
   * @summary Veículo específico
   */
  getV1VeiculosCodigoveiculo(metadata: types.GetV1VeiculosCodigoveiculoMetadataParam): Promise<FetchResponse<200, types.GetV1VeiculosCodigoveiculoResponse200>> {
    return this.core.fetch('/v1/veiculos/{codigoVeiculo}', 'get', metadata);
  }

  /**
   * Retorna todos os registros de Identificação de Carga Horária. 
   *
   *  Versão mínima do módulo pessoal: **5.53.0**
   *
   * @summary Lista todas as cargas horárias
   */
  getV1PessoalIdentificacaoCargaHoraria(metadata?: types.GetV1PessoalIdentificacaoCargaHorariaMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalIdentificacaoCargaHorariaResponse200>> {
    return this.core.fetch('/v1/pessoal/identificacao-carga-horaria', 'get', metadata);
  }

  /**
   * Retorna um Cargo específico com base no parâmetro enviado na requisição. 
   *
   *  Versão mínima do módulo pessoal: **5.53.0**
   *
   * @summary Identificação Carga Horária Específica
   */
  getV1PessoalIdentificacaoCargaHorariaCodigocargahoraria(metadata: types.GetV1PessoalIdentificacaoCargaHorariaCodigocargahorariaMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalIdentificacaoCargaHorariaCodigocargahorariaResponse200>> {
    return this.core.fetch('/v1/pessoal/identificacao-carga-horaria/{codigoCargaHoraria}', 'get', metadata);
  }

  /**
   * Retorna uma lista de Tomadores, com paginação, cadastradas no SankhyaOM.  
   *
   *  Versão mínima do módulo pessoal: **5.55.0**
   *
   * @summary Lista de Tomadores
   */
  getV1PessoalTomadores(metadata?: types.GetV1PessoalTomadoresMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalTomadoresResponse200>> {
    return this.core.fetch('/v1/pessoal/tomadores', 'get', metadata);
  }

  /**
   * Retorna uma lista de Registros de Tomadores, com paginação, cadastradas no SankhyaOM.  
   *
   *  Versão mínima do módulo pessoal: **5.55.0**
   *
   * @summary Lista de Registros de Tomadores de um determinado funcionário e empresa
   */
  getV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaTomadores(metadata: types.GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaTomadoresMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaTomadoresResponse200>> {
    return this.core.fetch('/v1/pessoal/funcionarios/{codigoFuncionario}/empresas/{codigoEmpresa}/tomadores', 'get', metadata);
  }

  /**
   * Retorna uma lista de Volumes de um respectivo Produto, com paginação, cadastrados no
   * SankhyaOM.
   *
   * @summary Volumes de um respectivo Produto
   */
  getV1ProdutosCodigoprodutoVolumes(metadata: types.GetV1ProdutosCodigoprodutoVolumesMetadataParam): Promise<FetchResponse<200, types.GetV1ProdutosCodigoprodutoVolumesResponse200>> {
    return this.core.fetch('/v1/produtos/{codigoProduto}/volumes', 'get', metadata);
  }

  /**
   * Retorna uma lista de Produtos Alternativos de um respectivo Produto, cadastradas no
   * SankhyaOM.
   *
   * @summary Produtos Alternativos de um respectivo Produto
   */
  getV1ProdutosCodigoprodutoAlternativos(metadata: types.GetV1ProdutosCodigoprodutoAlternativosMetadataParam): Promise<FetchResponse<200, types.GetV1ProdutosCodigoprodutoAlternativosResponse200>> {
    return this.core.fetch('/v1/produtos/{codigoProduto}/alternativos', 'get', metadata);
  }

  /**
   * Retorna uma lista de Empresas, com paginação, cadastradas no SankhyaOM.
   *
   * @summary Lista de Empresas
   */
  getV1Empresas(metadata?: types.GetV1EmpresasMetadataParam): Promise<FetchResponse<200, types.GetV1EmpresasResponse200>> {
    return this.core.fetch('/v1/empresas', 'get', metadata);
  }

  /**
   * Retorna uma empresa específica com base no parâmetro enviado na requisição.
   *
   * @summary Empresa específica
   */
  getV1EmpresasCodigoempresa(metadata: types.GetV1EmpresasCodigoempresaMetadataParam): Promise<FetchResponse<200, types.GetV1EmpresasCodigoempresaResponse200>> {
    return this.core.fetch('/v1/empresas/{codigoEmpresa}', 'get', metadata);
  }

  /**
   * Retorna todos os registros de férias. 
   *
   *  Versão mínima do módulo pessoal: **5.53.0**
   *
   * @summary Registro de todas as férias
   */
  getV1PessoalFerias(metadata?: types.GetV1PessoalFeriasMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalFeriasResponse200>> {
    return this.core.fetch('/v1/pessoal/ferias', 'get', metadata);
  }

  /**
   * Retorna uma lista de Registros de Férias, com paginação, cadastradas no SankhyaOM. 
   *
   *  Versão mínima do módulo pessoal: **5.53.0**
   *
   * @summary Lista de Registros de Férias de um determinado funcionário e empresa
   */
  getV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaFerias(metadata: types.GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaFeriasMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaFeriasResponse200>> {
    return this.core.fetch('/v1/pessoal/funcionarios/{codigoFuncionario}/empresas/{codigoEmpresa}/ferias', 'get', metadata);
  }

  /**
   * Retorna todos os registros de movimentos. 
   *
   *  Versão mínima do módulo pessoal: **5.53.0**
   *
   * @summary Registro de todos os movimentos
   */
  getV1PessoalMovimentos(metadata?: types.GetV1PessoalMovimentosMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalMovimentosResponse200>> {
    return this.core.fetch('/v1/pessoal/movimentos', 'get', metadata);
  }

  /**
   * Retorna uma lista de Registros de Movimentos, com paginação, cadastradas no SankhyaOM. 
   *
   *  Versão mínima do módulo pessoal: **5.53.0**
   *
   * @summary Lista de Registros de Movimentos de um determinado funcionário e empresa
   */
  getV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaMovimentos(metadata: types.GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaMovimentosMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaMovimentosResponse200>> {
    return this.core.fetch('/v1/pessoal/funcionarios/{codigoFuncionario}/empresas/{codigoEmpresa}/movimentos', 'get', metadata);
  }

  /**
   * Recebe, valida e persiste recibos e datas dos eventos SST do eSocial (S-2210, S-2220,
   * S-2221, S-2240) para um funcionário/empresa.
   *
   * Observações:
   * - Cada evento enviado deve conter os três campos: recibo, dataEvento e dataEnvio.
   * - Apenas os eventos presentes no corpo serão processados.
   *
   * @summary Atualiza recibos eSocial SST do Funcionário
   */
  putV1PessoalFuncionariosCodigofuncionarioEmpresaCodigoempresaRecibosEsocial(body: types.PutV1PessoalFuncionariosCodigofuncionarioEmpresaCodigoempresaRecibosEsocialBodyParam, metadata: types.PutV1PessoalFuncionariosCodigofuncionarioEmpresaCodigoempresaRecibosEsocialMetadataParam): Promise<FetchResponse<200, types.PutV1PessoalFuncionariosCodigofuncionarioEmpresaCodigoempresaRecibosEsocialResponse200>> {
    return this.core.fetch('/v1/pessoal/funcionarios/{codigoFuncionario}/empresa/{codigoEmpresa}/recibos-esocial', 'put', body, metadata);
  }

  /**
   * Retorna a lista de Inconsistências identificadas nas rotinas de integração HCM.
   *
   * A resposta inclui o array `results` com as Inconsistências encontradas.
   *
   * @summary Consulta Inconsistências de integração
   */
  getV1PessoalInconsistencias(metadata?: types.GetV1PessoalInconsistenciasMetadataParam): Promise<FetchResponse<200, types.GetV1PessoalInconsistenciasResponse200>> {
    return this.core.fetch('/v1/pessoal/inconsistencias', 'get', metadata);
  }
}

const createSDK = (() => { return new SDK(); })()
;

export default createSDK;

export type { AddAbreCaixaPdvBodyParam, AddAbreCaixaPdvResponse200, AddAbreCaixaPdvResponse400, AddAbreCaixaPdvResponse401, AddAbreCaixaPdvResponse403, AddAbreCaixaPdvResponse404, AddAbreCaixaPdvResponse500, AddAbreCaixaPdvResponse501, AddAbreCaixaPdvResponse502, AddAbreCaixaPdvResponse503, AddAbreCaixaPdvResponse504, AddCfeSatBodyParam, AddCfeSatResponse200, AddCfeSatResponse400, AddCfeSatResponse401, AddCfeSatResponse403, AddCfeSatResponse404, AddCfeSatResponse500, AddCfeSatResponse501, AddCfeSatResponse502, AddCfeSatResponse503, AddCfeSatResponse504, AddFechaCaixaPdvBodyParam, AddFechaCaixaPdvResponse200, AddFechaCaixaPdvResponse400, AddFechaCaixaPdvResponse401, AddFechaCaixaPdvResponse403, AddFechaCaixaPdvResponse404, AddFechaCaixaPdvResponse500, AddFechaCaixaPdvResponse501, AddFechaCaixaPdvResponse502, AddFechaCaixaPdvResponse503, AddFechaCaixaPdvResponse504, AddFinanceiroDespesaAtualizarBodyParam, AddFinanceiroDespesaAtualizarMetadataParam, AddFinanceiroDespesaAtualizarResponse200, AddFinanceiroDespesaBaixaBodyParam, AddFinanceiroDespesaBaixaMetadataParam, AddFinanceiroDespesaBaixaResponse200, AddFinanceiroDespesaInclusaoBodyParam, AddFinanceiroDespesaInclusaoResponse200, AddFinanceiroDespesaInclusaoResponse400, AddFinanceiroDespesaInclusaoResponse401, AddFinanceiroDespesaInclusaoResponse403, AddFinanceiroDespesaInclusaoResponse404, AddFinanceiroDespesaInclusaoResponse500, AddFinanceiroDespesaInclusaoResponse501, AddFinanceiroDespesaInclusaoResponse502, AddFinanceiroDespesaInclusaoResponse503, AddFinanceiroDespesaInclusaoResponse504, AddFinanceiroReceitaAtualizarBodyParam, AddFinanceiroReceitaAtualizarMetadataParam, AddFinanceiroReceitaAtualizarResponse200, AddFinanceiroReceitaInclusaoBodyParam, AddFinanceiroReceitaInclusaoResponse200, AddFinanceiroReceitaInclusaoResponse400, AddFinanceiroReceitaInclusaoResponse401, AddFinanceiroReceitaInclusaoResponse403, AddFinanceiroReceitaInclusaoResponse404, AddFinanceiroReceitaInclusaoResponse500, AddFinanceiroReceitaInclusaoResponse501, AddFinanceiroReceitaInclusaoResponse502, AddFinanceiroReceitaInclusaoResponse503, AddFinanceiroReceitaInclusaoResponse504, AddFinanceiroReceitasBaixaBodyParam, AddFinanceiroReceitasBaixaMetadataParam, AddFinanceiroReceitasBaixaResponse200, AddNfceBodyParam, AddNfceResponse200, AddNfceResponse400, AddNfceResponse401, AddNfceResponse403, AddNfceResponse404, AddNfceResponse500, AddNfceResponse501, AddNfceResponse502, AddNfceResponse503, AddNfceResponse504, AddPedidoBodyParam, AddPedidoResponse200, AddPedidoResponse400, AddPedidoResponse401, AddPedidoResponse403, AddPedidoResponse404, AddPedidoResponse500, AddPedidoResponse501, AddPedidoResponse502, AddPedidoResponse503, AddPedidoResponse504, AddPedidosToOrdemCargaMetadataParam, AddRecebimentoCaixaPdVbaixaBodyParam, AddRecebimentoCaixaPdVbaixaResponse200, AddRecebimentoCaixaPdVbaixaResponse400, AddRecebimentoCaixaPdVbaixaResponse401, AddRecebimentoCaixaPdVbaixaResponse403, AddRecebimentoCaixaPdVbaixaResponse404, AddRecebimentoCaixaPdVbaixaResponse500, AddRecebimentoCaixaPdVbaixaResponse501, AddRecebimentoCaixaPdVbaixaResponse502, AddRecebimentoCaixaPdVbaixaResponse503, AddRecebimentoCaixaPdVbaixaResponse504, AddRecebimentoCaixaPdVincBodyParam, AddRecebimentoCaixaPdVincResponse200, AddRecebimentoCaixaPdVincResponse400, AddRecebimentoCaixaPdVincResponse401, AddRecebimentoCaixaPdVincResponse403, AddRecebimentoCaixaPdVincResponse404, AddRecebimentoCaixaPdVincResponse500, AddRecebimentoCaixaPdVincResponse501, AddRecebimentoCaixaPdVincResponse502, AddRecebimentoCaixaPdVincResponse503, AddRecebimentoCaixaPdVincResponse504, AddSangriaCaixaPdvBodyParam, AddSangriaCaixaPdvResponse200, AddSangriaCaixaPdvResponse400, AddSangriaCaixaPdvResponse401, AddSangriaCaixaPdvResponse403, AddSangriaCaixaPdvResponse404, AddSangriaCaixaPdvResponse500, AddSangriaCaixaPdvResponse501, AddSangriaCaixaPdvResponse502, AddSangriaCaixaPdvResponse503, AddSangriaCaixaPdvResponse504, AddSuprimentoCaixaPdvBodyParam, AddSuprimentoCaixaPdvResponse200, AddSuprimentoCaixaPdvResponse400, AddSuprimentoCaixaPdvResponse401, AddSuprimentoCaixaPdvResponse403, AddSuprimentoCaixaPdvResponse404, AddSuprimentoCaixaPdvResponse500, AddSuprimentoCaixaPdvResponse501, AddSuprimentoCaixaPdvResponse502, AddSuprimentoCaixaPdvResponse503, AddSuprimentoCaixaPdvResponse504, AutorizaCfeSatBodyParam, AutorizaCfeSatResponse200, AutorizaCfeSatResponse400, AutorizaCfeSatResponse401, AutorizaCfeSatResponse403, AutorizaCfeSatResponse404, AutorizaCfeSatResponse500, AutorizaCfeSatResponse501, AutorizaCfeSatResponse502, AutorizaCfeSatResponse503, AutorizaCfeSatResponse504, CancelaCfeSatBodyParam, CancelaCfeSatResponse200, CancelaCfeSatResponse400, CancelaCfeSatResponse401, CancelaCfeSatResponse403, CancelaCfeSatResponse404, CancelaCfeSatResponse500, CancelaCfeSatResponse501, CancelaCfeSatResponse502, CancelaCfeSatResponse503, CancelaCfeSatResponse504, CancelaNfceBodyParam, CancelaNfceResponse200, CancelaNfceResponse400, CancelaNfceResponse401, CancelaNfceResponse403, CancelaNfceResponse404, CancelaNfceResponse500, CancelaNfceResponse501, CancelaNfceResponse502, CancelaNfceResponse503, CancelaNfceResponse504, GetCaixaAbertoMetadataParam, GetCaixaAbertoResponse200, GetCaixaAbertoResponse400, GetCaixaAbertoResponse401, GetCaixaAbertoResponse403, GetCaixaAbertoResponse404, GetCaixaAbertoResponse500, GetCaixaAbertoResponse501, GetCaixaAbertoResponse502, GetCaixaAbertoResponse503, GetCaixaAbertoResponse504, GetClienteMetadataParam, GetClienteResponse200, GetClienteResponse400, GetClienteResponse401, GetClienteResponse403, GetClienteResponse404, GetClienteResponse500, GetClienteResponse501, GetClienteResponse502, GetClienteResponse503, GetClienteResponse504, GetEstoquePorProdutoMetadataParam, GetEstoquePorProdutoResponse200, GetEstoquePorProdutoResponse400, GetEstoquePorProdutoResponse401, GetEstoquePorProdutoResponse403, GetEstoquePorProdutoResponse404, GetEstoquePorProdutoResponse500, GetEstoquePorProdutoResponse501, GetEstoquePorProdutoResponse502, GetEstoquePorProdutoResponse503, GetEstoquePorProdutoResponse504, GetEstoqueProdutosMetadataParam, GetEstoqueProdutosResponse200, GetEstoqueProdutosResponse400, GetEstoqueProdutosResponse401, GetEstoqueProdutosResponse403, GetEstoqueProdutosResponse404, GetEstoqueProdutosResponse500, GetEstoqueProdutosResponse501, GetEstoqueProdutosResponse502, GetEstoqueProdutosResponse503, GetEstoqueProdutosResponse504, GetFinanceirosDespesasMetadataParam, GetFinanceirosDespesasResponse200, GetFinanceirosDespesasResponse400, GetFinanceirosDespesasResponse401, GetFinanceirosDespesasResponse403, GetFinanceirosDespesasResponse404, GetFinanceirosDespesasResponse500, GetFinanceirosDespesasResponse501, GetFinanceirosDespesasResponse502, GetFinanceirosDespesasResponse503, GetFinanceirosDespesasResponse504, GetFinanceirosMetadataParam, GetFinanceirosResponse200, GetFinanceirosResponse400, GetFinanceirosResponse401, GetFinanceirosResponse403, GetFinanceirosResponse404, GetFinanceirosResponse500, GetFinanceirosResponse501, GetFinanceirosResponse502, GetFinanceirosResponse503, GetFinanceirosResponse504, GetMotoristaByIdMetadataParam, GetMotoristaByIdResponse200, GetMotoristasMetadataParam, GetMotoristasResponse200, GetOrdemCargaPorCodigoMetadataParam, GetOrdemCargaPorCodigoResponse200, GetOrdensCargaMetadataParam, GetOrdensCargaResponse200, GetPedidosByOrdemCargaMetadataParam, GetPedidosByOrdemCargaResponse200, GetPrecoContextoBodyParam, GetPrecoContextoResponse200, GetPrecoContextoResponse400, GetPrecoContextoResponse401, GetPrecoContextoResponse403, GetPrecoContextoResponse404, GetPrecoContextoResponse500, GetPrecoContextoResponse501, GetPrecoContextoResponse502, GetPrecoContextoResponse503, GetPrecoContextoResponse504, GetPrecoProdutoMetadataParam, GetPrecoProdutoResponse200, GetPrecoProdutoResponse400, GetPrecoProdutoResponse401, GetPrecoProdutoResponse403, GetPrecoProdutoResponse404, GetPrecoProdutoResponse500, GetPrecoProdutoResponse501, GetPrecoProdutoResponse502, GetPrecoProdutoResponse503, GetPrecoProdutoResponse504, GetPrecoProdutoTabelaMetadataParam, GetPrecoProdutoTabelaResponse200, GetPrecoProdutoTabelaResponse400, GetPrecoProdutoTabelaResponse401, GetPrecoProdutoTabelaResponse403, GetPrecoProdutoTabelaResponse404, GetPrecoProdutoTabelaResponse500, GetPrecoProdutoTabelaResponse501, GetPrecoProdutoTabelaResponse502, GetPrecoProdutoTabelaResponse503, GetPrecoProdutoTabelaResponse504, GetPrecoTabelaMetadataParam, GetPrecoTabelaResponse200, GetPrecoTabelaResponse400, GetPrecoTabelaResponse401, GetPrecoTabelaResponse403, GetPrecoTabelaResponse404, GetPrecoTabelaResponse500, GetPrecoTabelaResponse501, GetPrecoTabelaResponse502, GetPrecoTabelaResponse503, GetPrecoTabelaResponse504, GetTransportadoraByIdMetadataParam, GetTransportadoraByIdResponse200, GetTransportadorasMetadataParam, GetTransportadorasResponse200, GetV1BairrosCodigobairroMetadataParam, GetV1BairrosCodigobairroResponse200, GetV1BairrosMetadataParam, GetV1BairrosResponse200, GetV1CentrosResultadoCodigocentroresultadoMetadataParam, GetV1CentrosResultadoCodigocentroresultadoResponse200, GetV1CentrosResultadoMetadataParam, GetV1CentrosResultadoResponse200, GetV1CidadesCodigocidadeMetadataParam, GetV1CidadesCodigocidadeResponse200, GetV1CidadesMetadataParam, GetV1CidadesResponse200, GetV1EmpresasCodigoempresaMetadataParam, GetV1EmpresasCodigoempresaResponse200, GetV1EmpresasMetadataParam, GetV1EmpresasResponse200, GetV1EstoqueLocaisCodigolocalMetadataParam, GetV1EstoqueLocaisCodigolocalResponse200, GetV1EstoqueLocaisMetadataParam, GetV1EstoqueLocaisResponse200, GetV1FinanceirosBandeirasTefMetadataParam, GetV1FinanceirosBandeirasTefResponse200, GetV1FinanceirosContasBancariaCodigocontabancariaMetadataParam, GetV1FinanceirosContasBancariaCodigocontabancariaResponse200, GetV1FinanceirosContasBancariaMetadataParam, GetV1FinanceirosContasBancariaResponse200, GetV1FinanceirosMoedasCodigomoedaCotacoesMetadataParam, GetV1FinanceirosMoedasCodigomoedaCotacoesResponse200, GetV1FinanceirosMoedasCodigomoedaMetadataParam, GetV1FinanceirosMoedasCodigomoedaResponse200, GetV1FinanceirosMoedasMetadataParam, GetV1FinanceirosMoedasResponse200, GetV1FinanceirosRedesTefMetadataParam, GetV1FinanceirosRedesTefResponse200, GetV1FinanceirosTiposPagamentoCodigotipopagamentoMetadataParam, GetV1FinanceirosTiposPagamentoCodigotipopagamentoResponse200, GetV1FinanceirosTiposPagamentoMetadataParam, GetV1FinanceirosTiposPagamentoResponse200, GetV1FuncionariosAdmissaoCodigorequisicaoadmissaoMetadataParam, GetV1FuncionariosAdmissaoCodigorequisicaoadmissaoResponse200, GetV1LogradourosCodigologradouroMetadataParam, GetV1LogradourosCodigologradouroResponse200, GetV1LogradourosMetadataParam, GetV1LogradourosResponse200, GetV1NaturezasCodigonaturezaMetadataParam, GetV1NaturezasCodigonaturezaResponse200, GetV1NaturezasMetadataParam, GetV1NaturezasResponse200, GetV1PessoalAtrasosMetadataParam, GetV1PessoalAtrasosResponse200, GetV1PessoalCargaHorariaHistoricaMetadataParam, GetV1PessoalCargaHorariaHistoricaResponse200, GetV1PessoalCargaHorariaMetadataParam, GetV1PessoalCargaHorariaResponse200, GetV1PessoalCargosCodigocargoMetadataParam, GetV1PessoalCargosCodigocargoResponse200, GetV1PessoalCargosMetadataParam, GetV1PessoalCargosResponse200, GetV1PessoalDepartamentosCodigodepartamentoMetadataParam, GetV1PessoalDepartamentosCodigodepartamentoResponse200, GetV1PessoalDepartamentosMetadataParam, GetV1PessoalDepartamentosResponse200, GetV1PessoalEmpresasCodigoempresaMetadataParam, GetV1PessoalEmpresasCodigoempresaResponse200, GetV1PessoalEmpresasMetadataParam, GetV1PessoalEmpresasResponse200, GetV1PessoalFaltasMetadataParam, GetV1PessoalFaltasResponse200, GetV1PessoalFeriasMetadataParam, GetV1PessoalFeriasResponse200, GetV1PessoalFuncionariosCodigofuncionarioEmpresaCodigoempresaMetadataParam, GetV1PessoalFuncionariosCodigofuncionarioEmpresaCodigoempresaResponse200, GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaAtrasosMetadataParam, GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaAtrasosResponse200, GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaCargaHorariaHistoricaMetadataParam, GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaCargaHorariaHistoricaResponse200, GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaFaltasMetadataParam, GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaFaltasResponse200, GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaFeriasMetadataParam, GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaFeriasResponse200, GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaMovimentosMetadataParam, GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaMovimentosResponse200, GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaOcorrenciasMetadataParam, GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaOcorrenciasResponse200, GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaTomadoresMetadataParam, GetV1PessoalFuncionariosCodigofuncionarioEmpresasCodigoempresaTomadoresResponse200, GetV1PessoalFuncionariosMetadataParam, GetV1PessoalFuncionariosResponse200, GetV1PessoalFuncoesCodigofuncaoMetadataParam, GetV1PessoalFuncoesCodigofuncaoResponse200, GetV1PessoalFuncoesMetadataParam, GetV1PessoalFuncoesResponse200, GetV1PessoalHistoricosOcorrenciaCodigohistoricoocorrenciaMetadataParam, GetV1PessoalHistoricosOcorrenciaCodigohistoricoocorrenciaResponse200, GetV1PessoalHistoricosOcorrenciaMetadataParam, GetV1PessoalHistoricosOcorrenciaResponse200, GetV1PessoalIdentificacaoCargaHorariaCodigocargahorariaMetadataParam, GetV1PessoalIdentificacaoCargaHorariaCodigocargahorariaResponse200, GetV1PessoalIdentificacaoCargaHorariaMetadataParam, GetV1PessoalIdentificacaoCargaHorariaResponse200, GetV1PessoalInconsistenciasMetadataParam, GetV1PessoalInconsistenciasResponse200, GetV1PessoalLocaisPontoCodigolocalpontoMetadataParam, GetV1PessoalLocaisPontoCodigolocalpontoResponse200, GetV1PessoalLocaisPontoMetadataParam, GetV1PessoalLocaisPontoResponse200, GetV1PessoalMovimentosMetadataParam, GetV1PessoalMovimentosResponse200, GetV1PessoalOcorrenciasMetadataParam, GetV1PessoalOcorrenciasResponse200, GetV1PessoalSindicatosCodigosindicatoMetadataParam, GetV1PessoalSindicatosCodigosindicatoResponse200, GetV1PessoalSindicatosMetadataParam, GetV1PessoalSindicatosResponse200, GetV1PessoalTomadoresMetadataParam, GetV1PessoalTomadoresResponse200, GetV1ProdutosCodigoprodutoAlternativosMetadataParam, GetV1ProdutosCodigoprodutoAlternativosResponse200, GetV1ProdutosCodigoprodutoComponentesMetadataParam, GetV1ProdutosCodigoprodutoComponentesResponse200, GetV1ProdutosCodigoprodutoMetadataParam, GetV1ProdutosCodigoprodutoResponse200, GetV1ProdutosCodigoprodutoVolumesMetadataParam, GetV1ProdutosCodigoprodutoVolumesResponse200, GetV1ProdutosGruposCodigogrupoprodutoMetadataParam, GetV1ProdutosGruposCodigogrupoprodutoResponse200, GetV1ProdutosGruposMetadataParam, GetV1ProdutosGruposResponse200, GetV1ProdutosMetadataParam, GetV1ProdutosResponse200, GetV1ProdutosVolumesCodigovolumeMetadataParam, GetV1ProdutosVolumesCodigovolumeResponse200, GetV1ProdutosVolumesMetadataParam, GetV1ProdutosVolumesResponse200, GetV1ProjetosCodigoprojetoMetadataParam, GetV1ProjetosCodigoprojetoResponse200, GetV1ProjetosMetadataParam, GetV1ProjetosResponse200, GetV1RegioesCodigoregiaoMetadataParam, GetV1RegioesCodigoregiaoResponse200, GetV1RegioesMetadataParam, GetV1RegioesResponse200, GetV1TiposOperacaoCodigotipooperacaoMetadataParam, GetV1TiposOperacaoCodigotipooperacaoResponse200, GetV1TiposOperacaoMetadataParam, GetV1TiposOperacaoResponse200, GetV1UsuariosCodigousuarioMetadataParam, GetV1UsuariosCodigousuarioResponse200, GetV1UsuariosMetadataParam, GetV1UsuariosResponse200, GetV1VeiculosCodigoveiculoMetadataParam, GetV1VeiculosCodigoveiculoResponse200, GetV1VeiculosMetadataParam, GetV1VeiculosResponse200, GetV1VendedoresCodigovendedorMetadataParam, GetV1VendedoresCodigovendedorResponse200, GetV1VendedoresMetadataParam, GetV1VendedoresResponse200, GetV2FuncionariosAdmissaoCodigorequisicaoadmissaoMetadataParam, GetV2FuncionariosAdmissaoCodigorequisicaoadmissaoResponse200, InutilizaCfeSatBodyParam, InutilizaCfeSatResponse200, InutilizaCfeSatResponse400, InutilizaCfeSatResponse401, InutilizaCfeSatResponse403, InutilizaCfeSatResponse404, InutilizaCfeSatResponse500, InutilizaCfeSatResponse501, InutilizaCfeSatResponse502, InutilizaCfeSatResponse503, InutilizaCfeSatResponse504, InutilizaNfceBodyParam, InutilizaNfceResponse200, InutilizaNfceResponse400, InutilizaNfceResponse401, InutilizaNfceResponse403, InutilizaNfceResponse404, InutilizaNfceResponse500, InutilizaNfceResponse501, InutilizaNfceResponse502, InutilizaNfceResponse503, InutilizaNfceResponse504, PostAuthenticateFormDataParam, PostAuthenticateMetadataParam, PostAuthenticateResponse200, PostCancelaPedidoBodyParam, PostCancelaPedidoMetadataParam, PostCancelaPedidoResponse200, PostCancelaPedidoResponse400, PostCancelaPedidoResponse401, PostCancelaPedidoResponse403, PostCancelaPedidoResponse404, PostCancelaPedidoResponse500, PostCancelaPedidoResponse501, PostCancelaPedidoResponse502, PostCancelaPedidoResponse503, PostCancelaPedidoResponse504, PostClienteBodyParam, PostClienteResponse200, PostClienteResponse400, PostClienteResponse401, PostClienteResponse403, PostClienteResponse404, PostClienteResponse409, PostClienteResponse500, PostClienteResponse501, PostClienteResponse502, PostClienteResponse503, PostClienteResponse504, PostContatoBodyParam, PostContatoMetadataParam, PostContatoResponse200, PostContatoResponse400, PostContatoResponse401, PostContatoResponse403, PostContatoResponse404, PostContatoResponse409, PostContatoResponse500, PostContatoResponse501, PostContatoResponse502, PostContatoResponse503, PostContatoResponse504, PostLoginMetadataParam, PostLoginResponse200, PostMotoristaBodyParam, PostMotoristaResponse200, PostOrdemCargaBodyParam, PostOrdemCargaResponse200, PostTransportadoraBodyParam, PostTransportadoraResponse200, PostV1FiscalImpostosCalculoBodyParam, PostV1FiscalImpostosCalculoResponse200, PostV1FiscalImpostosCalculoResponse400, PostV1FiscalImpostosCalculoResponse401, PostV1FiscalImpostosCalculoResponse403, PostV1FiscalImpostosCalculoResponse404, PostV1FiscalImpostosCalculoResponse500, PostV1FiscalImpostosCalculoResponse501, PostV1FiscalImpostosCalculoResponse502, PostV1FiscalImpostosCalculoResponse503, PostV1FiscalImpostosCalculoResponse504, PostV1FiscalServicosTomadosNfseBodyParam, PostV1FiscalServicosTomadosNfseResponse200, PostV1FiscalServicosTomadosNfseResponse400, PostV1FiscalServicosTomadosNfseResponse401, PostV1FiscalServicosTomadosNfseResponse403, PostV1FiscalServicosTomadosNfseResponse404, PostV1FiscalServicosTomadosNfseResponse500, PostV1FiscalServicosTomadosNfseResponse501, PostV1FiscalServicosTomadosNfseResponse502, PostV1FiscalServicosTomadosNfseResponse503, PostV1FiscalServicosTomadosNfseResponse504, PostV1FuncionariosAdmissaoBodyParam, PostV1FuncionariosAdmissaoResponse200, PostV1FuncionariosAdmissaoResponse400, PostV1FuncionariosAdmissaoResponse401, PostV1FuncionariosAdmissaoResponse403, PostV1FuncionariosAdmissaoResponse404, PostV1FuncionariosAdmissaoResponse500, PostV1FuncionariosAdmissaoResponse501, PostV1FuncionariosAdmissaoResponse502, PostV1FuncionariosAdmissaoResponse503, PostV1FuncionariosAdmissaoResponse504, PostV2FuncionariosAdmissaoBodyParam, PostV2FuncionariosAdmissaoResponse200, PostV2FuncionariosAdmissaoResponse400, PostV2FuncionariosAdmissaoResponse401, PostV2FuncionariosAdmissaoResponse403, PostV2FuncionariosAdmissaoResponse404, PostV2FuncionariosAdmissaoResponse500, PostV2FuncionariosAdmissaoResponse501, PostV2FuncionariosAdmissaoResponse502, PostV2FuncionariosAdmissaoResponse503, PostV2FuncionariosAdmissaoResponse504, PutClienteBodyParam, PutClienteMetadataParam, PutClienteResponse200, PutClienteResponse400, PutClienteResponse401, PutClienteResponse403, PutClienteResponse404, PutClienteResponse409, PutClienteResponse500, PutClienteResponse501, PutClienteResponse502, PutClienteResponse503, PutClienteResponse504, PutContatoClienteBodyParam, PutContatoClienteMetadataParam, PutContatoClienteResponse200, PutContatoClienteResponse400, PutContatoClienteResponse401, PutContatoClienteResponse403, PutContatoClienteResponse404, PutContatoClienteResponse409, PutContatoClienteResponse500, PutContatoClienteResponse501, PutContatoClienteResponse502, PutContatoClienteResponse503, PutContatoClienteResponse504, PutMotoristaBodyParam, PutMotoristaMetadataParam, PutMotoristaResponse200, PutOrdemCargaBodyParam, PutOrdemCargaMetadataParam, PutOrdemCargaResponse200, PutPedidoBodyParam, PutPedidoMetadataParam, PutPedidoResponse200, PutPedidoResponse400, PutPedidoResponse401, PutPedidoResponse403, PutPedidoResponse404, PutPedidoResponse500, PutPedidoResponse501, PutPedidoResponse502, PutPedidoResponse503, PutPedidoResponse504, PutTransportadoraBodyParam, PutTransportadoraMetadataParam, PutTransportadoraResponse200, PutV1PessoalFuncionariosCodigofuncionarioEmpresaCodigoempresaRecibosEsocialBodyParam, PutV1PessoalFuncionariosCodigofuncionarioEmpresaCodigoempresaRecibosEsocialMetadataParam, PutV1PessoalFuncionariosCodigofuncionarioEmpresaCodigoempresaRecibosEsocialResponse200, RemovePedidoFromOrdemCargaMetadataParam } from './types';
