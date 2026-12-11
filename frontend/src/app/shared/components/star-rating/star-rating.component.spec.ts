import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StarRatingComponent } from './star-rating.component';

describe('StarRatingComponent', () => {
  let fixture: ComponentFixture<StarRatingComponent>;
  let component: StarRatingComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StarRatingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(StarRatingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('shows the average and review count in read-only mode', () => {
    fixture.componentRef.setInput('value', 4.5);
    fixture.componentRef.setInput('count', 12);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('12 avis');
    expect(fixture.nativeElement.querySelector('[role="img"]')?.getAttribute('aria-label'))
      .toBe('Note moyenne : 4.5 sur 5, 12 avis');
  });

  it('supports arrow-key selection and moves focus to the selected radio', () => {
    fixture.componentRef.setInput('interactive', true);
    fixture.componentRef.setInput('value', 2);
    fixture.detectChanges();
    const changed = vi.fn();
    component.valueChange.subscribe(changed);
    const options = fixture.nativeElement.querySelectorAll('button[role="radio"]');

    options[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();

    expect(changed).toHaveBeenCalledWith(3);
    expect(document.activeElement).toBe(options[2]);
    expect(options[2].getAttribute('aria-label')).toBe('3 sur 5');
  });
});
