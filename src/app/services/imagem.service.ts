import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ImagemImovel {
  idImagem: number;
  urlImagem: string;
  principal: boolean;
  ordem: number;
}

@Injectable({
  providedIn: 'root'
})
export class ImagemService {
  private apiUrl = `${environment.apiUrl}/imagens`;

  constructor(private http: HttpClient) {}

  uploadImagens(idImovel: number, files: File[], indexPrincipal: number = 0): Observable<ImagemImovel[]> {
    const formData = new FormData();

    files.forEach(file => {
      formData.append('files', file);
    });

    formData.append('principal', indexPrincipal.toString());

    return this.http.post<ImagemImovel[]>(`${this.apiUrl}/upload/${idImovel}`, formData);
  }

  listarImagensPorImovel(idImovel: number): Observable<ImagemImovel[]> {
    return this.http.get<ImagemImovel[]>(`${this.apiUrl}/imovel/${idImovel}`);
  }

  deletarImagem(idImagem: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${idImagem}`);
  }

  getImageUrl(urlImagem: string): string {
    // Se a URL já começa com /api, usar diretamente com http://localhost:8080
    // Caso contrário, concatenar com environment.apiUrl
    const fullUrl = urlImagem.startsWith('/api')
      ? `http://localhost:8080${urlImagem}`
      : `${environment.apiUrl}${urlImagem}`;

    console.log('ImagemService.getImageUrl - URL da imagem:', urlImagem);
    console.log('ImagemService.getImageUrl - URL completa:', fullUrl);
    return fullUrl;
  }
}
