# CMS Imobiliária

Sistema de gerenciamento de conteúdo (CMS) para administração de imóveis, desenvolvido em Angular.

## 🏗️ Tecnologias

- **Angular**: 21.0.4
- **TypeScript**: Latest
- **SCSS**: Para estilização
- **HttpClient**: Para comunicação com API REST
- **Reactive Forms**: Para formulários
- **Standalone Components**: Arquitetura moderna do Angular

## 📋 Pré-requisitos

- Node.js 18+ (recomendado: 20 LTS)
- npm 9+
- Backend Spring Boot rodando em http://localhost:8080

## 🚀 Instalação

```bash
# Instalar dependências
npm install

# Executar em modo desenvolvimento
npm start
# ou
ng serve

# Acessar aplicação
http://localhost:4200
```

## 📦 Scripts Disponíveis

```bash
# Desenvolvimento
npm start                # Inicia servidor dev na porta 4200
ng serve                 # Mesmo que acima

# Build
npm run build           # Build de produção
ng build                # Mesmo que acima

# Testes
npm test                # Executa testes unitários
ng test                 # Mesmo que acima
```

## 🗂️ Estrutura do Projeto

```
src/
├── app/
│   ├── components/
│   │   ├── dashboard/          # Dashboard com estatísticas
│   │   ├── imovel-list/        # Lista de imóveis
│   │   ├── imovel-form/        # Formulário CRUD
│   │   └── layout/
│   │       └── header.component.ts
│   ├── models/
│   │   └── imovel.model.ts     # Interfaces e Enums
│   ├── services/
│   │   └── imovel.service.ts   # Serviço HTTP
│   ├── app.routes.ts           # Configuração de rotas
│   ├── app.config.ts           # Configuração da aplicação
│   └── app.ts                  # Componente raiz
├── environments/
│   ├── environment.ts          # Desenvolvimento
│   └── environment.prod.ts     # Produção
└── styles.scss                 # Estilos globais
```

## 🔌 Integração com Backend

O CMS consome a API REST do backend Spring Boot:

### Configuração da API

Edite `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api'
};
```

### Endpoints Consumidos

```
GET    /api/imoveis        # Listar todos os imóveis
GET    /api/imoveis/:id    # Buscar imóvel por ID
POST   /api/imoveis        # Criar novo imóvel
PUT    /api/imoveis/:id    # Atualizar imóvel
DELETE /api/imoveis/:id    # Deletar imóvel
```

## 🎨 Funcionalidades

### Dashboard
- Estatísticas gerais (total, disponíveis, vendidos, alugados)
- Valor total em estoque
- Distribuição por tipo de imóvel
- Ações rápidas

### Listagem de Imóveis
- Cards com informações principais
- Filtros visuais por status
- Ações de editar e excluir
- Navegação para formulário

### Formulário de Imóvel
- Criação e edição de imóveis
- Validação de campos obrigatórios
- Organização por seções:
  - Informações Básicas
  - Características
  - Endereço
  - Coordenadas (opcional)

## 📊 Models

### Imovel
```typescript
interface Imovel {
  id?: number;
  tipo: TipoImovel;
  status: StatusImovel;
  tipoContrato: TipoContrato;
  valor: number;
  descricao?: string;
  area?: number;
  quartos?: number;
  banheiros?: number;
  vagas?: number;
  endereco: Endereco;
  coordenadas?: Coordenadas;
}
```

### Enums
- `TipoImovel`: APARTAMENTO, CASA, TERRENO, COMERCIAL
- `StatusImovel`: DISPONIVEL, VENDIDO, ALUGADO, RESERVADO
- `TipoContrato`: VENDA, ALUGUEL, TEMPORADA
