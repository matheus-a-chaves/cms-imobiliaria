export enum TipoImovel {
  CASA = 'CASA',
  APARTAMENTO = 'APARTAMENTO',
  TERRENO = 'TERRENO',
  CHACARA = 'CHACARA',
  SITIO = 'SITIO',
  OUTROS = 'OUTROS'
}

export enum StatusImovel {
  VENDIDO = 'VENDIDO',
  DISPONIVEL = 'DISPONIVEL',
  ALUGADO = 'ALUGADO',
  RESERVADO = 'RESERVADO',
  AGUARDANDO_CONTRATO = 'AGUARDANDO_CONTRATO'
}

export enum TipoContrato {
  VENDA = 'VENDA',
  ALUGUEL = 'ALUGUEL'
}

export interface Coordenadas {
  latitude: number;
  longitude: number;
}

export interface Endereco {
  logradouro: string;
  cidade: string;
  estado: string;
  bairro: string;
  cep: string;
}

// Modelo que vem do backend (response)
export interface Imovel {
  idImovel?: number;
  titulo?: string;
  descricao?: string;
  precoVenda?: number;
  valorAluguel?: number;
  tipoImovel: TipoImovel;
  contrato: TipoContrato;
  status: StatusImovel;
  areaConstruida?: number;
  areaTotal?: number;
  quartos?: number;
  banheiros?: number;
  vagasGaragem?: number;
  endereco: Endereco;
  cordenadas?: Coordenadas;
  destaque?: boolean;
  ativo?: boolean;
  exibirNoSite?: boolean;
  dataCadastro?: Date;
}

// Modelo para enviar ao backend (request)
export interface ImovelRequest {
  titulo?: string;
  descricao?: string;
  precoVenda?: number;
  valorAluguel?: number;
  tipoImovel: TipoImovel;
  contrato: TipoContrato;
  status: StatusImovel;
  areaConstruida?: number;
  areaTotal?: number;
  quartos?: number;
  banheiros?: number;
  vagasGaragem?: number;
  endereco: Endereco;
  cordenadas?: Coordenadas;
  destaque?: boolean;
  ativo?: boolean;
  exibirNoSite?: boolean;
}
