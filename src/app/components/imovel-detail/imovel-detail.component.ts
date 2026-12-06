import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ImovelService } from '../../services/imovel.service';
import { Imovel, StatusImovel, TipoImovel } from '../../models/imovel.model';

@Component({
  selector: 'app-imovel-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './imovel-detail.component.html',
  styleUrls: ['./imovel-detail.component.scss']
})
export class ImovelDetailComponent implements OnInit {
  imovel: Imovel | null = null;
  loading = false;
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private imovelService: ImovelService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    console.log('ImovelDetail: ID do parâmetro:', id);

    if (id && id !== 'undefined' && id !== 'null') {
      const numericId = +id;
      if (!isNaN(numericId)) {
        this.carregarImovel(numericId);
      } else {
        this.error = 'ID do imóvel inválido';
        this.loading = false;
      }
    } else {
      this.error = 'ID do imóvel não fornecido';
      this.loading = false;
    }
  }

  carregarImovel(id: number): void {
    console.log('ImovelDetail: Iniciando carregamento do imóvel ID:', id);
    this.loading = true;
    this.error = null;
    this.cdr.detectChanges();

    this.imovelService.buscarPorId(id).subscribe({
      next: (data) => {
        console.log('ImovelDetail: Dados recebidos:', data);
        this.imovel = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('ImovelDetail: Erro ao carregar:', error);
        this.error = error.message || 'Erro ao carregar imóvel';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  voltar(): void {
    this.router.navigate(['/imoveis']);
  }

  editar(): void {
    if (this.imovel?.idImovel) {
      this.router.navigate(['/imoveis/editar', this.imovel.idImovel]);
    }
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
      case StatusImovel.AGUARDANDO_CONTRATO:
        return 'status-aguardando';
      default:
        return '';
    }
  }

  getStatusLabel(status: StatusImovel): string {
    const labels = {
      [StatusImovel.DISPONIVEL]: 'Disponível',
      [StatusImovel.VENDIDO]: 'Vendido',
      [StatusImovel.ALUGADO]: 'Alugado',
      [StatusImovel.RESERVADO]: 'Reservado',
      [StatusImovel.AGUARDANDO_CONTRATO]: 'Aguardando Contrato'
    };
    return labels[status] || status;
  }

  getTipoLabel(tipo: TipoImovel): string {
    const labels = {
      [TipoImovel.CASA]: 'Casa',
      [TipoImovel.APARTAMENTO]: 'Apartamento',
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
}
