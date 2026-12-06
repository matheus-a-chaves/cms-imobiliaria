import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ImovelService } from '../../services/imovel.service';
import { ImagemService, ImagemImovel } from '../../services/imagem.service';
import { CepService } from '../../services/cep.service';
import { TipoImovel, StatusImovel, TipoContrato, ImovelRequest } from '../../models/imovel.model';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-imovel-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './imovel-form.component.html',
  styleUrls: ['./imovel-form.component.scss']
})
export class ImovelFormComponent implements OnInit {
  imovelForm!: FormGroup;
  isEditMode = false;
  imovelId?: number;
  loading = false;
  error: string | null = null;

  tiposImovel = Object.values(TipoImovel);
  statusImovel = Object.values(StatusImovel);
  tiposContrato = Object.values(TipoContrato);

  // Gerenciamento de imagens
  imagens: ImagemImovel[] = [];
  novasImagens: File[] = [];
  imagensPreviews: string[] = [];
  imagemPrincipalIndex: number = 0;
  uploadingImages = false;

  // Busca CEP
  buscandoCep = false;

  constructor(
    private fb: FormBuilder,
    private imovelService: ImovelService,
    private imagemService: ImagemService,
    private cepService: CepService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.checkEditMode();
  }

  initForm(): void {
    this.imovelForm = this.fb.group({
      titulo: ['', Validators.required],
      descricao: ['', Validators.required],
      tipoImovel: ['', Validators.required],
      status: ['', Validators.required],
      contrato: ['', Validators.required],
      precoVenda: [''],
      valorAluguel: [''],
      areaConstruida: ['', [Validators.required, Validators.min(0)]],
      areaTotal: ['', [Validators.required, Validators.min(0)]],
      quartos: ['', [Validators.required, Validators.min(0)]],
      banheiros: ['', [Validators.required, Validators.min(0)]],
      vagasGaragem: ['', [Validators.required, Validators.min(0)]],
      endereco: this.fb.group({
        logradouro: ['', Validators.required],
        cidade: ['', Validators.required],
        estado: ['', Validators.required],
        bairro: ['', Validators.required],
        cep: ['', Validators.required]
      }),
      cordenadas: this.fb.group({
        latitude: [''],
        longitude: ['']
      }),
      destaque: [false],
      ativo: [true],
      exibirNoSite: [true]
    });

    // Adicionar listener para mudanças no tipo de contrato
    this.imovelForm.get('contrato')?.valueChanges.subscribe(contrato => {
      this.updateValorValidators(contrato);
    });
  }

  updateValorValidators(contrato: string): void {
    const precoVendaControl = this.imovelForm.get('precoVenda');
    const valorAluguelControl = this.imovelForm.get('valorAluguel');

    // Limpar validadores
    precoVendaControl?.clearValidators();
    valorAluguelControl?.clearValidators();

    // Adicionar validadores baseados no tipo de contrato
    if (contrato === 'VENDA') {
      precoVendaControl?.setValidators([Validators.required, Validators.min(0.01)]);
      valorAluguelControl?.setValidators([Validators.min(0)]);
    } else if (contrato === 'ALUGUEL') {
      valorAluguelControl?.setValidators([Validators.required, Validators.min(0.01)]);
      precoVendaControl?.setValidators([Validators.min(0)]);
    }

    // Atualizar validade dos campos
    precoVendaControl?.updateValueAndValidity();
    valorAluguelControl?.updateValueAndValidity();
  }

  checkEditMode(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.imovelId = +id;
      this.carregarImovel();
    }
  }

  carregarImovel(): void {
    if (!this.imovelId) {
      console.log('ID do imóvel não encontrado');
      return;
    }

    console.log('Iniciando carregamento. Loading antes:', this.loading);
    this.loading = true;
    this.error = null;
    console.log('Loading depois:', this.loading);

    forkJoin({
      imovel: this.imovelService.buscarPorId(this.imovelId),
      imagens: this.imagemService.listarImagensPorImovel(this.imovelId)
    }).subscribe({
      next: ({ imovel, imagens }) => {
        this.ngZone.run(() => {
          console.log('Imóvel recebido no componente:', imovel);
          console.log('Imagens recebidas:', imagens);

          this.imovelForm.patchValue(imovel);
          this.imagens = imagens;

          // Define o índice da imagem principal
          const principalIndex = imagens.findIndex(img => img.principal);
          this.imagemPrincipalIndex = principalIndex >= 0 ? principalIndex : 0;

          this.loading = false;
          console.log('Loading após definir false:', this.loading);
        });
      },
      error: (error) => {
        this.ngZone.run(() => {
          console.error('Erro completo ao carregar imóvel:', error);
          this.error = `Erro ao carregar imóvel: ${error.message || 'Erro desconhecido'}`;
          this.loading = false;
          console.log('Loading definido como false devido a erro');
        });
      }
    });
  }

  onSubmit(): void {
    if (this.imovelForm.invalid) {
      this.imovelForm.markAllAsTouched();
      console.log('Formulário inválido. Erros:', this.getFormErrors());
      return;
    }

    // Validar imagens: ao menos uma imagem é obrigatória
    const hasExistingImages = this.imagens && this.imagens.length > 0;
    const hasNewImages = this.novasImagens && this.novasImagens.length > 0;

    if (!hasExistingImages && !hasNewImages) {
      this.error = 'É obrigatório adicionar ao menos uma imagem ao imóvel.';
      return;
    }

    this.loading = true;
    this.error = null;

    const imovelData: ImovelRequest = this.imovelForm.value;

    console.log('Dados do formulário antes de enviar:', imovelData);
    console.log('Tipo Imóvel:', imovelData.tipoImovel);
    console.log('Contrato:', imovelData.contrato);
    console.log('Status:', imovelData.status);
    console.log('Ativo:', imovelData.ativo);
    console.log('Exibir no Site:', imovelData.exibirNoSite);
    console.log('Destaque:', imovelData.destaque);

    const operation = this.isEditMode
      ? this.imovelService.atualizar(this.imovelId!, imovelData)
      : this.imovelService.criar(imovelData);

    operation.subscribe({
      next: (response) => {
        console.log('Resposta do servidor:', response);

        // Após salvar o imóvel, fazer upload das novas imagens
        const imovelId = this.isEditMode && this.imovelId ? this.imovelId : response.idImovel;
        if (imovelId) {
          this.uploadNovasImagens(imovelId);
        } else {
          this.router.navigate(['/imoveis']);
        }
      },
      error: (error) => {
        console.error('Erro ao salvar:', error);
        this.error = error.message;
        this.loading = false;
      }
    });
  }

  getFormErrors(): any {
    const errors: any = {};
    Object.keys(this.imovelForm.controls).forEach(key => {
      const control = this.imovelForm.get(key);
      if (control && control.errors) {
        errors[key] = control.errors;
      }
    });
    return errors;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.imovelForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  isEnderecoFieldInvalid(fieldName: string): boolean {
    const field = this.imovelForm.get(`endereco.${fieldName}`);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  buscarCep(): void {
    const cep = this.imovelForm.get('endereco.cep')?.value;
    if (!cep || cep.replace(/\D/g, '').length !== 8) {
      return;
    }

    this.buscandoCep = true;
    this.cepService.buscarCep(cep).subscribe({
      next: (endereco) => {
        this.buscandoCep = false;
        if (endereco) {
          this.imovelForm.patchValue({
            endereco: {
              logradouro: endereco.logradouro,
              bairro: endereco.bairro,
              cidade: endereco.cidade,
              estado: endereco.estado
            }
          });
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.buscandoCep = false;
        this.cdr.detectChanges();
      }
    });
  }

  // Métodos de gerenciamento de imagens
  onFileSelect(event: any): void {
    const files: FileList = event.target.files;
    console.log('onFileSelect chamado, arquivos:', files);

    if (!files || files.length === 0) {
      console.log('Nenhum arquivo selecionado');
      return;
    }

    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB em bytes

    // Adicionar novos arquivos
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      console.log('Processando arquivo:', file.name, file.type, 'Tamanho:', (file.size / 1024 / 1024).toFixed(2), 'MB');

      // Validar tipo de arquivo
      if (!file.type.startsWith('image/')) {
        this.error = 'Por favor, selecione apenas arquivos de imagem';
        console.log('Arquivo rejeitado - não é imagem:', file.type);
        continue;
      }

      // Validar tamanho do arquivo
      if (file.size > MAX_FILE_SIZE) {
        this.error = `O arquivo "${file.name}" excede o tamanho máximo de 10MB. Tamanho atual: ${(file.size / 1024 / 1024).toFixed(2)}MB`;
        console.log('Arquivo rejeitado - muito grande:', file.size);
        continue;
      }

      this.novasImagens.push(file);
      console.log('Total de novas imagens:', this.novasImagens.length);

      // Criar preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.ngZone.run(() => {
          this.imagensPreviews.push(e.target.result);
          console.log('Preview criado. Total de previews:', this.imagensPreviews.length);
          this.cdr.detectChanges();
        });
      };
      reader.readAsDataURL(file);
    }

    // Limpar input
    event.target.value = '';
  }

  removerNovaImagem(index: number): void {
    this.novasImagens.splice(index, 1);
    this.imagensPreviews.splice(index, 1);

    // Ajustar índice da imagem principal se necessário
    const totalImagensExistentes = this.imagens.length;
    if (this.imagemPrincipalIndex >= totalImagensExistentes) {
      const indexRelativo = this.imagemPrincipalIndex - totalImagensExistentes;
      if (indexRelativo === index) {
        this.imagemPrincipalIndex = 0;
      } else if (indexRelativo > index) {
        this.imagemPrincipalIndex--;
      }
    }
  }

  deletarImagemExistente(idImagem: number, index: number): void {
    if (!confirm('Deseja realmente excluir esta imagem?')) return;

    this.uploadingImages = true;
    this.imagemService.deletarImagem(idImagem).subscribe({
      next: () => {
        this.imagens.splice(index, 1);

        // Ajustar índice da imagem principal
        if (this.imagemPrincipalIndex === index) {
          this.imagemPrincipalIndex = 0;
        } else if (this.imagemPrincipalIndex > index) {
          this.imagemPrincipalIndex--;
        }

        this.uploadingImages = false;
      },
      error: (error) => {
        console.error('Erro ao deletar imagem:', error);
        this.error = 'Erro ao deletar imagem';
        this.uploadingImages = false;
      }
    });
  }

  setImagemPrincipal(index: number): void {
    this.imagemPrincipalIndex = index;
  }

  getImageUrl(urlImagem: string): string {
    return this.imagemService.getImageUrl(urlImagem);
  }

  uploadNovasImagens(imovelId: number): void {
    if (this.novasImagens.length === 0) {
      // Navegar direto se não houver novas imagens
      this.router.navigate(['/imoveis']);
      return;
    }

    this.uploadingImages = true;

    // Calcular o índice principal considerando imagens existentes
    const indexPrincipalAbsoluto = this.imagemPrincipalIndex;
    const totalImagensExistentes = this.imagens.length;
    const indexPrincipalNovas = indexPrincipalAbsoluto >= totalImagensExistentes
      ? indexPrincipalAbsoluto - totalImagensExistentes
      : 0;

    this.imagemService.uploadImagens(imovelId, this.novasImagens, indexPrincipalNovas).subscribe({
      next: (imagensUpload) => {
        console.log('Imagens enviadas com sucesso:', imagensUpload);
        this.uploadingImages = false;
        this.router.navigate(['/imoveis']);
      },
      error: (error) => {
        console.error('Erro ao fazer upload das imagens:', error);
        this.error = 'Imóvel salvo, mas houve erro ao fazer upload das imagens';
        this.uploadingImages = false;
        this.loading = false;
      }
    });
  }
}
