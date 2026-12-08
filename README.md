<p align="center">
  <img src="assets/app-icon.png" width="120" alt="Ícone do Joias CRM" />
</p>

<h1 align="center">💎 Joias CRM</h1>

<p align="center">
  <strong>Aplicativo móvel offline-first para controle comercial de vendas de joias e gestão de carteira de clientes.</strong>
</p>

<p align="center">
  <img alt="Expo" src="https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white" />
  <img alt="React Native" src="https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-6.0%20strict-blue?logo=typescript&logoColor=white" />
  <img alt="Plataforma" src="https://img.shields.io/badge/plataforma-Android-3DDC84?logo=android&logoColor=white" />
  <img alt="License" src="https://img.shields.io/badge/license-MIT-green" />
</p>

---

> 💜 **Feito com carinho para minha mãe, que vende joias.** Este app nasceu de uma necessidade real: dar a ela uma forma simples e organizada de registrar suas vendas no celular, substituindo anotações manuais por um histórico estruturado por cliente — sem depender de internet nem de planilhas complicadas.

Joias CRM é um aplicativo **100% offline**, com todos os dados armazenados localmente no aparelho. Nenhuma informação comercial sai do dispositivo: privacidade total, agilidade no atendimento presencial e controle financeiro preciso.

## ✨ Features

- 🔐 **Autenticação local** — login exclusivo do operador com credenciais validadas por hash SHA-256 + salt, e sessão persistida com segurança no dispositivo.
- 👥 **Gestão de clientes** — cadastro com normalização automática de nomes, busca instantânea em tempo real e indicação da data da última compra na listagem.
- 🛍️ **Compras multi-itens** — registro de vendas com uma ou várias joias na mesma compra (Brinco, Pulseira, Anel ou "Outro" personalizado), com quantidade, valor unitário e cálculo automático de subtotais e total geral **sem erros de arredondamento** (opera em centavos).
- 📊 **Histórico financeiro** — painel por cliente com faturamento acumulado, quantidade de pedidos, lista cronológica invertida e tela de detalhes com ilustração de cada peça.
- 🗑️ **Lixeira inteligente** — exclusão lógica (soft delete) que retira a venda imediatamente dos cálculos, mantendo-a recuperável por **10 dias** com contagem regressiva e expurgo automático ao vencer.
- 💾 **Persistência atômica** — todas as gravações críticas usam transações SQLite (`withTransactionAsync`), impedindo registros parciais ou duplicados por toque duplo.

## 🧰 Tech Stack

| Camada | Tecnologia |
|---|---|
| Interface mobile | React Native 0.88 + Expo SDK 58 |
| Linguagem | TypeScript 6.0 (`strict: true`) |
| Banco de dados | SQLite (`expo-sqlite`) com transações atômicas |
| Segurança | `expo-crypto` (SHA-256 + salt) e `expo-secure-store` |
| Navegação | React Navigation 7 (Stack + Bottom Tabs, com SafeAreaInsets) |
| Identidade visual | `react-native-svg` — paleta vinho `#5D1924`, dourado `#C59B27` e creme `#FDF8F2` |
| Testes | Jest 30 (`jest-expo`) — 6 suítes, 38 testes |
| Build & distribuição | EAS Build (`.apk` / `.aab` Android) |

## 🚀 Como testar

Existem três formas de experimentar o app. Nenhuma delas exige conta externa ou servidor — o banco SQLite é criado no próprio aparelho na primeira execução.

### 👤 Usuário inicial

O operador é criado no primeiro acesso a partir das variáveis do `.env` (veja o `.env.example`):

```env
EXPO_PUBLIC_DEFAULT_USER=admin
EXPO_PUBLIC_DEFAULT_PASSWORD=123456
```

> ⚠️ São credenciais de **demonstração** — sirvam apenas para explorar o app, e os dados ficam salvos somente no seu dispositivo. Nunca use uma senha real em repositório público: o `.env` fica fora do Git, e cada pessoa que clona o projeto define seu próprio usuário com esses valores.

---

### 📱 Opção 1 — Expo Go no celular (mais rápido)

Ideal para testar sem instalar nada além do app Expo Go.

1. Instale o app **Expo Go** na Play Store.
2. Clone o projeto e instale as dependências:

```bash
git clone https://github.com/HonorioLuke/organiza-joia.git
cd organiza-joia
npm install
```

3. Crie o arquivo `.env` na raiz do projeto (copie de `.env.example`) e ajuste o usuário e a senha como quiser:

```env
EXPO_PUBLIC_DEFAULT_USER=admin
EXPO_PUBLIC_DEFAULT_PASSWORD=123456
```

4. Inicie o servidor de desenvolvimento:

```bash
npx expo start
```

5. Abra o **Expo Go** no celular e escaneie o QR Code exibido no terminal. Pronto! 👋

---

### 📦 Opção 2 — Instalar o .apk direto no Android

Se você recebeu o arquivo `.apk` gerado pelo EAS Build (via Google Drive, Telegram, Quick Share ou cabo USB):

1. Transfira o `.apk` para o celular.
2. Toque no arquivo para instalar.
3. Se solicitado, habilite **"Permitir desta fonte"** nas configurações do aparelho (segurança → instalar apps desconhecidos).
4. Abra o app e faça login com as credenciais definidas no build.

> 💡 O `.apk` já vem compilado e assinado — não é preciso gerar um novo build, e ele pode ser instalado em vários aparelhos.

---

### 🌐 Opção 3 — Navegador

O app foi projetado para Android nativo, mas o Expo SDK 58 oferece suporte web para os módulos usados no projeto. Para rodar no navegador:

```bash
npm install
npx expo start --web
```

O navegador abrirá automaticamente (ou acesse o endereço exibido no terminal).

> ℹ️ A experiência pode apresentar pequenas diferenças em relação ao mobile (ex.: persistência e sessão usam mecanismos do navegador). Se algo não funcionar como esperado, prefira as Opções 1 ou 2.

## 📂 Estrutura do Projeto

```
organiza-joia/
├── assets/                  # Ícones adaptativos e recursos visuais do pacote Android
├── src/
│   ├── __tests__/           # Suítes de testes unitários e integração ponta a ponta
│   ├── components/          # Componentes reutilizáveis (Logo, Ilustrações, Modais, ErrorBoundary)
│   ├── contexts/            # Contexto global de autenticação e sessão (AuthContext)
│   ├── database/            # Conexão SQLite, schema relacional, seed inicial e repositórios
│   ├── models/              # Interfaces e tipos TypeScript do domínio
│   ├── navigation/          # Configuração de rotas Stack e Tab Bar (AppNavigator)
│   ├── screens/             # Telas (Login, Clientes, Nova Compra, Histórico, Detalhes, Lixeira)
│   ├── services/            # Regras de negócio, cálculos financeiros e controle da lixeira
│   ├── theme/               # Tokens de cores, tipografia, espaçamentos e sombras
│   └── utils/               # Formatadores BRL/datas e validadores de entrada
├── app.json                 # Configurações do app Expo e ícone adaptativo Android
├── eas.json                 # Perfis de compilação (development, preview .apk, production .aab)
└── package.json             # Dependências, scripts de execução e testes
```

## 🗄️ Modelo de Dados

Quatro tabelas relacionais no SQLite, com chaves estrangeiras e índices:

| Tabela | Função |
|---|---|
| `usuarios` | Operador autorizado (hash SHA-256 + salt, nunca senha em texto puro) |
| `clientes` | Carteira de clientes com nomes normalizados |
| `compras` | Vendas com total calculado em centavos e campos de soft delete (`deleted_at`, `expires_at`) |
| `itens_compra` | Joias de cada venda, com categoria, quantidade, valor unitário e subtotal |

O **expurgo automático da lixeira** roda em três gatilhos: na abertura do app, no retorno do segundo plano (`AppState === 'active'`) e antes de qualquer listagem/restauração na Lixeira.

## 🧪 Testes

```bash
npm test        # suíte completa (6 suítes, 38 testes)
npm run test:watch   # modo watch durante o desenvolvimento
```

A suíte cobre precisão monetária, máscaras de data, validação de regras de compra, normalização de cadastro, cálculo de múltiplos itens e o fluxo de integração ponta a ponta (`FluxoCompletoCRM.integration.test.ts`), que simula todo o ciclo comercial — do cadastro do cliente ao expurgo definitivo após 10 dias.

## 🛠️ Scripts de Manutenção

| Comando | Descrição |
|---|---|
| `npx expo start` | Inicia o servidor de desenvolvimento local |
| `npm run web` | Inicia o servidor com target web |
| `npx tsc --noEmit` | Verifica a integridade de tipos TypeScript no projeto todo |
| `npm test` | Executa todas as 6 suítes de testes automatizados |
| `eas build -p android --profile preview` | Gera nova versão `.apk` (após mudanças de código, env vars ou ícone) |

## 🗺️ Roadmap

- [ ] Relatórios periódicos de vendas
- [ ] Exportação de comprovantes
- [ ] Backup/restauração dos dados locais

## 🤝 Contribuindo

1. Faça um fork do projeto.
2. Crie sua branch de funcionalidade (`git checkout -b feature/minha-feature`).
3. Garanta que `npx tsc --noEmit` e `npm test` passam sem erros.
4. Abra um Pull Request.

## 📄 Licença

Distribuído sob a licença MIT. Veja `LICENSE` para mais detalhes.

---

<p align="center">Feito com 💜 para quem vende joias com atenção e carinho.</p>
