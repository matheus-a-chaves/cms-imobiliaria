import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, tap, timeout } from 'rxjs/operators';
import { Imovel, ImovelRequest } from '../models/imovel.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ImovelService {
  private apiUrl = `${environment.apiUrl}/imoveis`;

  constructor(private http: HttpClient) {}

  listarTodos(): Observable<Imovel[]> {
    return this.http.get<Imovel[]>(this.apiUrl)
      .pipe(catchError(this.handleError));
  }

  buscarPorId(id: number): Observable<Imovel> {
    console.log('Service: buscando imóvel', id, 'na URL:', `${this.apiUrl}/${id}`);
    return this.http.get<Imovel>(`${this.apiUrl}/${id}`)
      .pipe(
        timeout(10000),
        tap(data => console.log('Service: dados recebidos:', data)),
        catchError(this.handleError)
      );
  }

  criar(imovel: ImovelRequest): Observable<Imovel> {
    console.log('Service: criando imóvel', imovel);
    console.log('Payload JSON:', JSON.stringify(imovel, null, 2));
    return this.http.post<Imovel>(this.apiUrl, imovel)
      .pipe(
        tap(response => console.log('Service: imóvel criado com sucesso', response)),
        catchError(this.handleError)
      );
  }

  atualizar(id: number, imovel: ImovelRequest): Observable<Imovel> {
    console.log('Service: atualizando imóvel', id, imovel);
    console.log('Payload JSON:', JSON.stringify(imovel, null, 2));
    return this.http.put<Imovel>(`${this.apiUrl}/${id}`, imovel)
      .pipe(
        tap(response => console.log('Service: imóvel atualizado com sucesso', response)),
        catchError(this.handleError)
      );
  }

  deletar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: any) {
    let errorMessage = 'Ocorreu um erro desconhecido';

    console.error('Erro HTTP completo:', error);

    if (error.error instanceof ErrorEvent) {
      // Erro do lado do cliente
      errorMessage = `Erro: ${error.error.message}`;
    } else if (error.name === 'TimeoutError') {
      errorMessage = 'A requisição demorou muito para responder (timeout)';
    } else if (error instanceof HttpErrorResponse) {
      // Erro do lado do servidor
      errorMessage = `Erro ${error.status}: ${error.message}`;
      if (error.error && error.error.message) {
        errorMessage += ` - ${error.error.message}`;
      }
    }

    console.error('Mensagem de erro:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}
