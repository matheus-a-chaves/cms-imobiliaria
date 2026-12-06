import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ImovelService } from '../../services/imovel.service';
import { Imovel, StatusImovel, TipoImovel } from '../../models/imovel.model';

@Component({
  selector: 'app-imovel-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './imovel-list.component.html',
  styleUrls: ['./imovel-list.component.scss']
})
export class ImovelListComponent implements OnInit {
  imoveis: Imovel[] = [];
  imoveisFiltrados: Imovel[] = [];
  loading = false;
  error: string | null = null;

  // Filtros
  filtroStatus: string = 'TODOS';
  filtroTipo: string = 'TODOS';
  filtroBusca: string = '';

  // Modal de confirmação
  showDeleteModal = false;
  imovelParaDeletar: Imovel | null = null;

  // Enums para template
  StatusImovel = StatusImovel;
  TipoImovel = TipoImovel;

  constructor(
    private imovelService: ImovelService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.carregarImoveis();
  }

  carregarImoveis(): void {
    this.loading = true;
    this.error = null;
    this.cdr.detectChanges();

    console.log('🔄 Carregando imóveis... loading=', this.loading);
    this.imovelService.listarTodos().subscribe({
      next: (data) => {
        console.log('✅ Imóveis recebidos:', data);
        console.log('📊 Total de imóveis:', data.length);
        this.imoveis = data;
        this.aplicarFiltros();
        this.loading = false;
        this.cdr.detectChanges();
        console.log('✅ Loading finalizado. loading=', this.loading);
      },
      error: (error) => {
        console.error('❌ Erro ao carregar imóveis:', error);
        this.error = error.message;
        this.loading = false;
        this.cdr.detectChanges();
        console.log('❌ Loading finalizado com erro. loading=', this.loading);
      }
    });
  }

  aplicarFiltros(): void {
    this.imoveisFiltrados = this.imoveis.filter(imovel => {
      const matchStatus = this.filtroStatus === 'TODOS' || imovel.status === this.filtroStatus;
      const matchTipo = this.filtroTipo === 'TODOS' || imovel.tipoImovel === this.filtroTipo;
      const matchBusca = !this.filtroBusca ||
        imovel.descricao?.toLowerCase().includes(this.filtroBusca.toLowerCase()) ||
        imovel.titulo?.toLowerCase().includes(this.filtroBusca.toLowerCase()) ||
        imovel.endereco?.cidade?.toLowerCase().includes(this.filtroBusca.toLowerCase()) ||
        imovel.endereco?.bairro?.toLowerCase().includes(this.filtroBusca.toLowerCase());

      return matchStatus && matchTipo && matchBusca;
    });

    console.log('Filtros aplicados:', {
      total: this.imoveis.length,
      filtrados: this.imoveisFiltrados.length,
      filtroStatus: this.filtroStatus,
      filtroTipo: this.filtroTipo,
      filtroBusca: this.filtroBusca
    });
  }

  onFiltroChange(): void {
    this.aplicarFiltros();
  }

  abrirModalDeletar(imovel: Imovel): void {
    this.imovelParaDeletar = imovel;
    this.showDeleteModal = true;
  }

  fecharModalDeletar(): void {
    this.showDeleteModal = false;
    this.imovelParaDeletar = null;
  }

  confirmarDeletar(): void {
    if (!this.imovelParaDeletar?.idImovel) return;

    this.imovelService.deletar(this.imovelParaDeletar.idImovel).subscribe({
      next: () => {
        this.fecharModalDeletar();
        this.carregarImoveis();
      },
      error: (error) => {
        this.error = 'Erro ao deletar imóvel: ' + error.message;
        this.fecharModalDeletar();
      }
    });
  }

  getStatusClass(status: StatusImovel): string {
    switch (status) {
      case StatusImovel.DISPONIVEL:
        return 'status-disponivel';
      case StatusImovel.VENDIDO:
        return 'status-vendido';
      case StatusImovel.ALUGADO:
        return 'status-alugado';
      case StatusImovel.RESERVADO:
        return 'status-reservado';
      default:
        return '';
    }
  }

  getStatusLabel(status: StatusImovel): string {
    const labels: Record<StatusImovel, string> = {
      [StatusImovel.DISPONIVEL]: 'Disponível',
      [StatusImovel.VENDIDO]: 'Vendido',
      [StatusImovel.ALUGADO]: 'Alugado',
      [StatusImovel.RESERVADO]: 'Reservado',
      [StatusImovel.AGUARDANDO_CONTRATO]: 'Aguardando Contrato'
    };
    return labels[status] || status;
  }

  getTipoLabel(tipo: TipoImovel): string {
    const labels: Record<TipoImovel, string> = {
      [TipoImovel.APARTAMENTO]: 'Apartamento',
      [TipoImovel.CASA]: 'Casa',
      [TipoImovel.TERRENO]: 'Terreno',
      [TipoImovel.CHACARA]: 'Chácara',
      [TipoImovel.SITIO]: 'Sítio',
      [TipoImovel.OUTROS]: 'Outros'
    };
    return labels[tipo] || tipo;
  }

  formatarValor(imovel: Imovel): string {
    const valor = imovel.precoVenda || imovel.valorAluguel || 0;
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  }

  formatarArea(area: number | undefined): string {
    return area ? `${Number(area).toFixed(2)} m²` : '-';
  }

  getContratoClass(contrato: any): string {
    if (contrato === 'VENDA') return 'contrato-compra';
    if (contrato === 'ALUGUEL') return 'contrato-aluguel';
    return '';
  }

  getContratoLabel(contrato: any): string {
    if (contrato === 'VENDA') return 'Venda';
    if (contrato === 'ALUGUEL') return 'Aluguel';
    return contrato || '-';
  }

  formatarValorPorContrato(imovel: Imovel): string {
    let valor = 0;
    if (imovel.contrato === 'ALUGUEL') {
      valor = imovel.valorAluguel || 0;
    } else {
      valor = imovel.precoVenda || 0;
    }
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(valor);
  }
}
