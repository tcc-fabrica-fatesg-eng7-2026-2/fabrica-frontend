# Quickstart & Validation Guide: Spec `001-fundacao-auth-iam`

**Feature**: Fundação da Interface, Autenticação, Navegação RBAC e Gestão de Instrumentadores  
**Contracts**: [iam-frontend-contracts.yaml](./contracts/iam-frontend-contracts.yaml)  
**Data Model**: [data-model.md](./data-model.md)

---

## 1. Pré-requisitos

- **Node.js** 22+ / 24 LTS e **npm** 10+
- (Opcional para validação integrada ponta a ponta) **`fabrica-backend`** em execução com `api-gateway` na porta `8080` e `iam-service` na porta `8081` (`docker compose -f docker-compose.stack.yml up` ou serviços locais).

## 2. Configuração e Execução Local

```bash
# 1. Instalar dependências
npm install

# 2. Copiar variáveis de ambiente (padrão: VITE_API_BASE_URL=http://localhost:8080)
cp .env.example .env.local

# 3. Iniciar servidor de desenvolvimento (http://localhost:5173)
npm run dev
```

## 3. Quality Gates Automatizados (Offline via MSW)

Todos os testes rodam de forma determinística **sem** precisar do backend Java em execução:

```bash
npm run typecheck   # tsc --noEmit (strict: true)
npm run lint        # ESLint
npm test            # Vitest + React Testing Library + MSW v2
npm run build       # Build de produção Vite
node --test scripts/tcc-token-tracker.test.mjs
```

## 4. Cenários de Validação Ponta a Ponta (Com `api-gateway:8080`)

1. **Indicador de disponibilidade e proteção de rota (US1)**
   - Acesse `http://localhost:5173/instrumentadores` sem sessão → esperado redirecionamento para `/login`.
   - Confirme badge **Plataforma Operacional** (`GET /api/v1/health` retornando `200 UP`).
   - Tente entrar com senha incorreta → esperado alerta RFC 7807 sem limpar o login digitado.
   - Autentique-se com o administrador inicial (`admin` / credencial seed) → esperado redirecionamento de volta para `/instrumentadores`, exibindo nome, perfil `Administrador` e `Acesso Global` no cabeçalho.
2. **Persistência e renovação transparente de sessão (US1)**
   - Pressione `F5` → sessão permanece ativa via `GET /api/v1/auth/me`.
   - Com token temporário expirado e `refreshToken` válido, acione uma filtragem → cliente executa `POST /api/v1/auth/refresh` em fila única e completa a consulta sem deslogar.
3. **Gestão completa de Instrumentadores (US3)**
   - Clique em **Novo Instrumentador**, cadastre um usuário `INSTRUMENTADOR` na filial `filial-neropolis` → esperado HTTP `201`, toast de sucesso e exibição imediata na tabela.
   - Tente recadastrar o mesmo `login` ou `matricula` → esperado alerta `409 Conflict` preservando os dados do formulário.
   - Edite o telefone deixando a senha em branco → esperado HTTP `200` com senha preservada e `login` bloqueado como somente leitura.
   - Inative o instrumentador via modal de confirmação → esperado HTTP `204` e badge `Inativo` preservado no histórico.
   - Verifique que o botão **Inativar** está desabilitado na linha do próprio usuário logado.
4. **RBAC e Isolamento Multi-Filial (US2 & US3)**
   - Acione **Sair** e entre com uma conta ativa de perfil `INSTRUMENTADOR` da `filial-neropolis`.
   - Verifique que **Meu Perfil** (`/perfil`) exibe seus dados completos sem senha.
   - Em `/instrumentadores`, confirme que aparecem apenas colegas ativos da `filial-neropolis`, sem botões de criar/editar/inativar.
   - Tente acessar `/instrumentadores/novo` manualmente na URL → esperado aviso de **Acesso Não Autorizado**.
