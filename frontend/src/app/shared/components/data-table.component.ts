import { Component, input, output } from '@angular/core';

export interface DataTableColumn {
  key: string;
  label: string;
}

export type DataTableRow = Record<string, string | number | null>;

@Component({
  selector: 'app-data-table',
  template: `
    <div class="overflow-x-auto rounded-xl border border-ink/10 bg-white">
      @if (loading()) {
        <p class="px-4 py-6 text-center text-sm text-ink/70" role="status">Chargement…</p>
      } @else if (rows().length === 0) {
        <p class="px-4 py-6 text-center text-sm text-ink/70">Aucun élément à afficher.</p>
      } @else {
        <table class="w-full min-w-[32rem] border-collapse text-left text-sm">
          <thead class="bg-soft-blue/45 text-ink">
            <tr>
              @for (column of columns(); track column.key) {
                <th scope="col" class="px-4 py-3 font-semibold">{{ column.label }}</th>
              }
              <th scope="col" class="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-ink/10">
            @for (row of rows(); track row['id']) {
              <tr class="hover:bg-beige/15">
                @for (column of columns(); track column.key) {
                  <td class="px-4 py-3 text-ink/80">{{ displayValue(row[column.key]) }}</td>
                }
                <td class="px-4 py-3">
                  <div class="flex justify-end gap-3">
                    @if (iconActions()) {
                      <button
                        class="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink/70 transition hover:bg-primary/10 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        type="button"
                        [attr.aria-label]="'Modifier ' + displayValue(row['name'])"
                        [attr.title]="'Modifier ' + displayValue(row['name'])"
                        (click)="edit.emit(row)"
                      >
                        <svg aria-hidden="true" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                          <path d="m16 5 3 3M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" />
                        </svg>
                      </button>
                      <button
                        class="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink/70 transition hover:bg-blush/60 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        type="button"
                        [attr.aria-label]="'Supprimer ' + displayValue(row['name'])"
                        [attr.title]="'Supprimer ' + displayValue(row['name'])"
                        (click)="delete.emit(row)"
                      >
                        <svg aria-hidden="true" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" />
                        </svg>
                      </button>
                    } @else {
                      <button
                        class="font-semibold text-ink underline decoration-primary underline-offset-4 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        type="button"
                        [attr.aria-label]="'Modifier ' + displayValue(row['name'])"
                        (click)="edit.emit(row)"
                      >
                        Modifier
                      </button>
                      <button
                        class="font-semibold text-ink underline decoration-blush underline-offset-4 hover:text-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                        type="button"
                        [attr.aria-label]="'Supprimer ' + displayValue(row['name'])"
                        (click)="delete.emit(row)"
                      >
                        Supprimer
                      </button>
                    }
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>
  `,
})
export class DataTableComponent {
  readonly rows = input<DataTableRow[]>([]);
  readonly columns = input<DataTableColumn[]>([]);
  readonly loading = input(false);
  readonly iconActions = input(false);

  readonly edit = output<DataTableRow>();
  readonly delete = output<DataTableRow>();

  displayValue(value: string | number | null | undefined): string {
    if (value === null || value === undefined || value === '') {
      return '—';
    }

    return String(value);
  }
}
