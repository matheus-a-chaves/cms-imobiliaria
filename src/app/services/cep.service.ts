import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

export interface ViaCepResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean;
}

export interface EnderecoResponse {
  logradouro: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
}

@Injectable({
  providedIn: 'root'
})
export class CepService {
  private viaCepUrl = 'https://viacep.com.br/ws';

  constructor(private http: HttpClient) {}

  buscarCep(cep: string): Observable<EnderecoResponse | null> {
    const cepLimpo = cep.replace(/\D/g, '');

    if (cepLimpo.length !== 8) {
      return of(null);
    }

    return this.http.get<ViaCepResponse>(`${this.viaCepUrl}/${cepLimpo}/json/`).pipe(
      map(response => {
        if (response.erro) {
          return null;
        }
        return {
          logradouro: response.logradouro || '',
          bairro: response.bairro || '',
          cidade: response.localidade || '',
          estado: response.uf || '',
          cep: response.cep || cepLimpo
        };
      }),
      catchError(() => of(null))
    );
  }
}
