# Joias CRM — Gestão Offline de Clientes e Compras

Aplicativo móvel desenvolvido em **React Native + Expo + TypeScript** com persistência local em **SQLite (`expo-sqlite`)**, projetado para controle comercial de clientes, histórico de compras de joias e lixeira com retenção de 10 dias.

## Principais Funcionalidades

- **Autenticação Local Segura:** Sessão persistida com hash SHA-256 + salt (`expo-crypto` + `expo-secure-store`).
- **Gestão de Clientes:** Cadastro rápido com normalização de nomes, busca em tempo real e indicador da última compra realizada.
- **Registro de Compras Multi-itens:** Suporte a múltiplos tipos de joias (`Brinco`, `Pulseira`, `Anel` e `Outro` com descrição personalizada), cálculo automático de subtotais e total em centavos.
- **Histórico e Detalhes:** Resumo financeiro acumulado por cliente, histórico ordenado da compra mais recente para a mais antiga e visualização detalhada dos itens.
- **Lixeira Inteligente (10 dias):** Exclusão lógica com modal de confirmação, contagem regressiva de dias restantes, restauração completa e expurgo definitivo automático após 10 dias.

## Arquitetura do Projeto

```text
src/
├── __tests__/      # Suíte de testes unitários e de integração (Jest)
├── components/     # Componentes visuais reutilizáveis e ErrorBoundary
├── contexts/       # Gerenciamento de sessão e autenticação
├── database/       # Conexão SQLite, schema, seeds e repositórios
├── models/         # Tipagens TypeScript estritas
├── navigation/     # Navegação Stack + Bottom Tabs com Safe Area
├── screens/        # Telas do fluxo comercial (Login, Clientes, Nova Compra, Histórico, Detalhes, Lixeira)
├── services/       # Regras de negócio, cálculos financeiros e controle da lixeira
├── theme/          # Paleta de cores, tipografia, espaçamentos e sombras
└── utils/          # Formatadores monetários/datas e validadores


## Instalar dependências
npm install

## Iniciar o servidor Expo
npx expo start

## Validar tipagem TypeScript
npx tsc --noEmit

## Executar suíte completa de testes automatizados
npm test