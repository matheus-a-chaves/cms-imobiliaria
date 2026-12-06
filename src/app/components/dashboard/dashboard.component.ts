import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ImovelService } from '../../services/imovel.service';
import { Imovel, StatusImovel, TipoImovel } from '../../models/imovel.model';

interface DashboardStats {
  total: number;
  disponiveis: number;
  vendidos: number;
  alugados: number;
  valorTotalEstoque: number;
  valorTotalVendas: number;
  valorMedioImovel: number;
  receitaMensalAluguel: number;
  porTipo: { tipo: string; quantidade: number }[];
  porStatus: { status: string; quantidade: number; percentual: number }[];
  ultimosImoveis: Imovel[];
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  stats: DashboardStats = {
    total: 0,
    disponiveis: 0,
    vendidos: 0,
    alugados: 0,
    valorTotalEstoque: 0,
    valorTotalVendas: 0,
    valorMedioImovel: 0,
    receitaMensalAluguel: 0,
    porTipo: [],
    porStatus: [],
    ultimosImoveis: []
  };
  loading = true;
  error: string | null = null;

  constructor(
    private imovelService: ImovelService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.carregarEstatisticas();
  }

  carregarEstatisticas(): void {
    this.loading = true;
    this.error = null;

    console.log('Dashboard: Iniciando carregamento de estatísticas...');

    this.imovelService.listarTodos().subscribe({
      next: (imoveis) => {
        console.log('Dashboard: Dados recebidos:', imoveis);
        this.calcularEstatisticas(imoveis);
        this.loading = false;
        console.log('Dashboard: Estatísticas calculadas:', this.stats);
        console.log('Dashboard: Loading state:', this.loading);
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Dashboard: Erro ao carregar dados:', error);
        this.error = error.message;
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  calcularEstatisticas(imoveis: Imovel[]): void {
    this.stats.total = imoveis.length;
    this.stats.disponiveis = imoveis.filter(i => i.status === StatusImovel.DISPONIVEL).length;
    this.stats.vendidos = imoveis.filter(i => i.status === StatusImovel.VENDIDO).length;
    this.stats.alugados = imoveis.filter(i => i.status === StatusImovel.ALUGADO).length;

    // Valor total em estoque (imóveis disponíveis)
    this.stats.valorTotalEstoque = imoveis
      .filter(i => i.status === StatusImovel.DISPONIVEL)
      .reduce((sum, i) => sum + (i.precoVenda || i.valorAluguel || 0), 0);

    // Valor total de vendas (imóveis vendidos)
    this.stats.valorTotalVendas = imoveis
      .filter(i => i.status === StatusImovel.VENDIDO)
      .reduce((sum, i) => sum + (i.precoVenda || 0), 0);

    // Receita mensal estimada de aluguéis
    this.stats.receitaMensalAluguel = imoveis
      .filter(i => i.status === StatusImovel.ALUGADO)
      .reduce((sum, i) => sum + (i.valorAluguel || 0), 0);

    // Valor médio dos imóveis
    this.stats.valorMedioImovel = this.stats.total > 0
      ? imoveis.reduce((sum, i) => sum + (i.precoVenda || i.valorAluguel || 0), 0) / this.stats.total
      : 0;

    // Agrupar por tipo
    const tiposCount: { [key: string]: number } = {};
    imoveis.forEach(imovel => {
      tiposCount[imovel.tipoImovel] = (tiposCount[imovel.tipoImovel] || 0) + 1;
    });

    this.stats.porTipo = Object.entries(tiposCount).map(([tipo, quantidade]) => ({
      tipo,
      quantidade
    }));

    // Agrupar por status
    const statusCount: { [key: string]: number } = {};
    imoveis.forEach(imovel => {
      statusCount[imovel.status] = (statusCount[imovel.status] || 0) + 1;
    });

    this.stats.porStatus = Object.entries(statusCount).map(([status, quantidade]) => ({
      status,
      quantidade,
      percentual: (quantidade / this.stats.total) * 100
    }));

    // Últimos 5 imóveis cadastrados (ordenados por ID se não houver data)
    this.stats.ultimosImoveis = [...imoveis]
      .sort((a, b) => {
        // Se tiver data de cadastro, usa a data
        if (a.dataCadastro && b.dataCadastro) {
          const dataA = new Date(a.dataCadastro).getTime();
          const dataB = new Date(b.dataCadastro).getTime();
          return dataB - dataA;
        }
        // Se não tiver data, ordena por ID (mais recentes primeiro)
        return (b.idImovel || 0) - (a.idImovel || 0);
      })
      .slice(0, 5);
  }

  formatarValor(valor: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  }

  formatarData(data: Date | undefined): string {
    if (!data) return 'N/A';
    return new Date(data).toLocaleDateString('pt-BR');
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'DISPONIVEL': 'Disponível',
      'VENDIDO': 'Vendido',
      'ALUGADO': 'Alugado',
      'RESERVADO': 'Reservado',
      'AGUARDANDO_CONTRATO': 'Aguardando Contrato'
    };
    return labels[status] || status;
  }

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'DISPONIVEL': 'status-disponivel',
      'VENDIDO': 'status-vendido',
      'ALUGADO': 'status-alugado',
      'RESERVADO': 'status-reservado',
      'AGUARDANDO_CONTRATO': 'status-aguardando'
    };
    return classes[status] || '';
  }

  getTipoLabel(tipo: string): string {
    const labels: { [key: string]: string } = {
      'CASA': 'Casa',
      'APARTAMENTO': 'Apartamento',
      'TERRENO': 'Terreno',
      'CHACARA': 'Chácara',
      'SITIO': 'Sítio',
      'OUTROS': 'Outros'
    };
    return labels[tipo] || tipo;
  }

  getTipoColor(index: number): string {
    const colors = [
      '#667eea', // roxo
      '#10B981', // verde
      '#F59E0B', // laranja
      '#8B5CF6', // purple
      '#14B8A6', // teal
      '#3B82F6'  // azul
    ];
    return colors[index % colors.length];
  }

  getPieSegment(index: number): string {
    if (!this.stats.porTipo[index] || this.stats.total === 0) {
      return '0 502.4';
    }
    const circumference = 502.4; // 2 * PI * 80
    const percentage = (this.stats.porTipo[index].quantidade / this.stats.total) * 100;
    const segmentLength = (percentage / 100) * circumference;
    return `${segmentLength} ${circumference}`;
  }

  getPieOffset(beforeIndex: number): string {
    if (this.stats.total === 0) return '0';

    const circumference = 502.4;
    let offset = 0;

    for (let i = 0; i <= beforeIndex; i++) {
      if (this.stats.porTipo[i]) {
        const percentage = (this.stats.porTipo[i].quantidade / this.stats.total) * 100;
        offset += (percentage / 100) * circumference;
      }
    }

    return `-${offset}`;
  }

  getFinancialPercentage(tipo: 'vendas' | 'estoque' | 'aluguel'): number {
    const max = Math.max(
      this.stats.valorTotalVendas,
      this.stats.valorTotalEstoque,
      this.stats.receitaMensalAluguel
    );

    if (max === 0) return 0;

    switch (tipo) {
      case 'vendas':
        return (this.stats.valorTotalVendas / max) * 100;
      case 'estoque':
        return (this.stats.valorTotalEstoque / max) * 100;
      case 'aluguel':
        return (this.stats.receitaMensalAluguel / max) * 100;
      default:
        return 0;
    }
  }
}
