import { Component, DestroyRef, inject, input, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, Subject } from 'rxjs';

@Component({
  selector: 'app-search-input',
  template: `
    <label class="sr-only" [for]="id()">{{ label() }}</label>
    <input
      class="w-full rounded-xl border border-ink/15 bg-white px-4 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
      [id]="id()"
      type="search"
      [placeholder]="placeholder()"
      (input)="onInput($event)"
    />
  `,
})
export class SearchInputComponent {
  readonly id = input('admin-search');
  readonly label = input('Rechercher');
  readonly placeholder = input('Rechercher…');
  readonly searchChange = output<string>();
  private readonly destroyRef = inject(DestroyRef);
  private readonly changes = new Subject<string>();

  constructor() {
    this.changes
      .pipe(debounceTime(300), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.searchChange.emit(value));
  }

  onInput(event: Event): void {
    this.changes.next((event.target as HTMLInputElement).value);
  }
}
