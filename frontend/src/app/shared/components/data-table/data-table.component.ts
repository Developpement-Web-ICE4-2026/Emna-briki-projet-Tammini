import { Component, input, output } from '@angular/core';

export interface DataTableColumn {
  key: string;
  label: string;
}

@Component({
  selector: 'app-data-table',
  template: `
    <div class="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
      <table class="w-full min-w-[34rem] border-collapse text-left text-sm">
        <thead class="bg-beige/30 text-ink/70">
          <tr>
            @for (column of columns(); track column.key) {
              <th class="px-4 py-3 font-semibold" scope="col">{{ column.label }}</th>
            }
            <th class="px-4 py-3 text-right font-semibold" scope="col">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-ink/10">
          @if (loading()) {
            <tr>
              <td class="px-4 py-8 text-center text-ink/60" [attr.colspan]="columns().length + 1">
                Chargement…
              </td>
            </tr>
          } @else if (rows().length === 0) {
            <tr>
              <td class="px-4 py-8 text-center text-ink/60" [attr.colspan]="columns().length + 1">
                Aucun résultat pour le moment.
              </td>
            </tr>
          } @else {
            @for (row of rows(); track $index) {
              <tr class="text-ink">
                @for (column of columns(); track column.key) {
                  <td class="max-w-64 px-4 py-3">{{ cellValue(row, column.key) }}</td>
                }
                <td class="px-4 py-3">
                  <div class="flex justify-end gap-2">
                    <button
                      class="rounded-lg p-2 text-ink/70 transition hover:bg-soft-blue/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
                      type="button"
                      aria-label="Modifier"
                      title="Modifier"
                      (click)="edit.emit(row)"
                    >
                      <svg aria-hidden="true" class="h-4 w-4" viewBox="0 0 24 24" fill="none">
                        <path d="m4 16.5-.8 4.3 4.3-.8L20 7.5 16.5 4 4 16.5Z" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
                        <path d="m14.8 5.7 3.5 3.5" stroke="currentColor" stroke-width="1.7" />
                      </svg>
                    </button>
                    <button
                      class="rounded-lg p-2 text-ink/70 transition hover:bg-blush/40 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-primary"
                      type="button"
                      aria-label="Supprimer"
                      title="Supprimer"
                      (click)="delete.emit(row)"
                    >
                      <svg aria-hidden="true" class="h-4 w-4" viewBox="0 0 24 24" fill="none">
                        <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            }
          }
        </tbody>
      </table>
    </div>
  `,
})
export class DataTableComponent {
  readonly rows = input<unknown[]>([]);
  readonly columns = input<DataTableColumn[]>([]);
  readonly loading = input(false);
  readonly edit = output<unknown>();
  readonly delete = output<unknown>();

  cellValue(row: unknown, key: string): string {
    if (typeof row !== 'object' || row === null || !(key in row)) {
      return '—';
    }

    const value = (row as Record<string, unknown>)[key];
    if (value === null || value === undefined || value === '') {
      return '—';
    }
    if (Array.isArray(value)) {
      return value
        .map((item) =>
          typeof item === 'object' && item !== null && 'name' in item
            ? String((item as { name: unknown }).name)
            : String(item),
        )
        .join(', ');
    }
    return String(value);
  }
}
