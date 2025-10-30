import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { CommonModule } from '@angular/common'; // Add this
import { ApiService, Note, CreateNoteRequest, UpdateNoteRequest } from './services/api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, FormsModule, HttpClientModule, CommonModule], // Add CommonModule
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App implements OnInit {
  appName = 'Notes App';
  hasLogo = false;
  
  // Modal states
  showEditModal = false;
  showDeleteModal = false;
  showAddModal = false;
  
  // Data
  dataList: Note[] = [];
  currentItem: Note | null = null;
  isLoading = false;
  errorMessage = '';
  
  // New item for add modal
  newItem: CreateNoteRequest = {
    title: '',
    description: ''
  };

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadNotes();
  }

  // Load all notes from API
  loadNotes() {
    this.isLoading = true;
    this.errorMessage = '';
    
    this.apiService.getNotes().subscribe({
      next: (notes: Note[]) => {
        this.dataList = notes;
        this.isLoading = false;
      },
      error: (error: any) => {
        this.errorMessage = 'Failed to load notes. Please try again.';
        this.isLoading = false;
        this.dataList = [];
        console.error('Error loading notes:', error);
      }
    });
  }

  // Open Edit Modal
  openEditModal(item: Note) {
    this.currentItem = { ...item };
    this.showEditModal = true;
    this.errorMessage = '';
  }

  // Open Delete Modal
  openDeleteModal(item: Note) {
    this.currentItem = item;
    this.showDeleteModal = true;
    this.errorMessage = '';
  }

  // Open Add Modal
  openAddModal() {
    this.newItem = { title: '', description: '' };
    this.showAddModal = true;
    this.errorMessage = '';
  }

  // Close all modals
  closeModal() {
    this.showEditModal = false;
    this.showDeleteModal = false;
    this.showAddModal = false;
    this.currentItem = null;
    this.errorMessage = '';
  }

  // Save edited item
  saveEdit() {
    if (this.currentItem && this.currentItem.title && this.currentItem.description) {
      this.isLoading = true;
      
      const updateData: UpdateNoteRequest = {
        title: this.currentItem.title,
        description: this.currentItem.description
      };
      
      this.apiService.updateNote(this.currentItem.uuid, updateData).subscribe({
        next: (updatedNote: Note) => {
          // Update the local list
          const index = this.dataList.findIndex(item => item.uuid === updatedNote.uuid);
          if (index !== -1) {
            this.dataList[index] = updatedNote;
          }
          this.closeModal();
          this.isLoading = false;
        },
        error: (error: any) => {
          this.errorMessage = 'Failed to update note. Please try again.';
          this.isLoading = false;
          console.error('Error updating note:', error);
        }
      });
    }
  }

  // Confirm delete
  confirmDelete() {
    if (this.currentItem) {
      this.isLoading = true;
      
      this.apiService.deleteNote(this.currentItem.uuid).subscribe({
        next: () => {
          // Remove from local list
          this.dataList = this.dataList.filter(item => item.uuid !== this.currentItem!.uuid);
          this.closeModal();
          this.isLoading = false;
        },
        error: (error: any) => {
          this.errorMessage = 'Failed to delete note. Please try again.';
          this.isLoading = false;
          console.error('Error deleting note:', error);
        }
      });
    }
  }

  // Save new note
  saveNewNote() {
    if (this.newItem.title && this.newItem.description) {
      this.isLoading = true;
      
      this.apiService.createNote(this.newItem).subscribe({
        next: (newNote: Note) => {
          this.dataList = [...this.dataList, newNote];
          this.closeModal();
          this.isLoading = false;
        },
        error: (error: any) => {
          this.errorMessage = 'Failed to create note. Please try again.';
          this.isLoading = false;
          console.error('Error creating note:', error);
        }
      });
    }
  }

  // Retry loading notes
  retryLoad() {
    this.loadNotes();
  }
}