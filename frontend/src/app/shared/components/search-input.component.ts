import { Component, DestroyRef, inject, input, output } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';

@Component({
  selector: 'app-search-input',
  template: `
    <label class="sr-only" [for]="inputId">Rechercher</label>
    <input
      class="w-full rounded-xl border border-ink/20 bg-white px-4 py-3 text-ink outline-none placeholder:text-ink/50 focus:border-primary focus:ring-2 focus:ring-primary/25"
      [id]="inputId"
      type="search"
      [placeholder]="placeholder()"
      (input)="handleInput($event)"
    />
  `,
})
export class SearchInputComponent {
  private static nextId = 0;
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchTerms = new Subject<string>();
  readonly placeholder = input('Rechercher…');
  readonly searchChange = output<string>();
  readonly inputId = `search-input-${SearchInputComponent.nextId++}`;

  constructor() {
    this.searchTerms
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.searchChange.emit(value));
  }

  handleInput(event: Event): void {
    const target = event.target;
    if (target instanceof HTMLInputElement) {
      this.searchTerms.next(target.value);
    }
  }
}
