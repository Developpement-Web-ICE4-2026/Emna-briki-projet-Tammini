import { Pipe, PipeTransform } from '@angular/core';
import { LanguageCode } from '../../core/models/psychologist.model';

const languageLabels: Record<LanguageCode, string> = {
  AR: 'Arabe',
  FR: 'Français',
  EN: 'Anglais',
};

@Pipe({
  name: 'language',
  standalone: true,
})
export class LanguagePipe implements PipeTransform {
  transform(value: LanguageCode | LanguageCode[] | null | undefined): string {
    if (!value) {
      return '';
    }

    const languages = Array.isArray(value) ? value : [value];
    return languages.map((language) => languageLabels[language]).join(' · ');
  }
}
