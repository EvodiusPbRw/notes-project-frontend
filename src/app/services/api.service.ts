import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

export interface Note {
  uuid: string; // Changed from id to uuid
  title: string;
  description: string;
  createdAt: string; // Changed from date to createdAt
  updatedAt: string;
}

export interface ApiResponse<T> {
  uuid: string;
  status: string;
  message: string;
  data: T;
}

export interface CreateNoteRequest {
  title: string;
  description: string;
}

export interface UpdateNoteRequest {
  title: string;
  description: string;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'http://localhost:8000/v1/api'; // Updated API URL
  private headers = new HttpHeaders({
    'Content-Type': 'application/json'
  });

  constructor(private http: HttpClient) {}

  // Get all notes
  getNotes(): Observable<Note[]> {
    return this.http.get<ApiResponse<Note[]>>(`${this.apiUrl}/notes`, { headers: this.headers })
      .pipe(
        map(response => {
          // Check if response is successful and data is array
          if (response.status === 'T' && Array.isArray(response.data)) {
            return response.data;
          } else {
            throw new Error(response.message || 'Failed to load notes');
          }
        }),
        catchError(this.handleError)
      );
  }

  // Get single note by UUID
  getNote(uuid: string): Observable<Note> {
    return this.http.get<ApiResponse<Note>>(`${this.apiUrl}/notes/${uuid}`, { headers: this.headers })
      .pipe(
        map(response => {
          if (response.status === 'T' && response.data) {
            return response.data;
          } else {
            throw new Error(response.message || 'Failed to load note');
          }
        }),
        catchError(this.handleError)
      );
  }

  // Create new note
  createNote(note: CreateNoteRequest): Observable<Note> {
    return this.http.post<ApiResponse<Note>>(`${this.apiUrl}/notes`, note, { headers: this.headers })
      .pipe(
        map(response => {
          if (response.status === 'T' && response.data) {
            return response.data;
          } else {
            throw new Error(response.message || 'Failed to create note');
          }
        }),
        catchError(this.handleError)
      );
  }

  // Update existing note
  updateNote(uuid: string, note: UpdateNoteRequest): Observable<Note> {
    return this.http.put<ApiResponse<Note>>(`${this.apiUrl}/notes/${uuid}`, note, { headers: this.headers })
      .pipe(
        map(response => {
          if (response.status === 'T' && response.data) {
            return response.data;
          } else {
            throw new Error(response.message || 'Failed to update note');
          }
        }),
        catchError(this.handleError)
      );
  }

  // Delete note
  deleteNote(uuid: string): Observable<void> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/notes/${uuid}`, { headers: this.headers })
      .pipe(
        map(response => {
          if (response.status === 'T') {
            return; // Success, no data returned
          } else {
            throw new Error(response.message || 'Failed to delete note');
          }
        }),
        catchError(this.handleError)
      );
  }

  // Error handling
  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An unknown error occurred!';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      if (error.error && error.error.message) {
        errorMessage = error.error.message;
      } else {
        errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
      }
    }
    
    console.error('API Error:', errorMessage);
    return throwError(() => new Error(errorMessage));
  }
}