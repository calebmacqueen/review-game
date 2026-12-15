import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DEFAULT_TEAMS } from '../interfaces/team';
import { QuestionDialogComponent } from './question-dialog.component';

describe('QuestionDialogComponent', () => {
  it('shows award buttons only for enabled teams using their configured names', async () => {
    const teams = DEFAULT_TEAMS.map((team) => ({
      ...team,
      name: team.id === 'purple' ? 'Violet' : team.name,
      enabled: team.id !== 'red'
    }));

    await TestBed.configureTestingModule({
      imports: [QuestionDialogComponent],
      providers: [
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            questionText: 'Question',
            points: 100,
            teams,
            showVerseReferenceBonus: true
          }
        },
        { provide: MatDialogRef, useValue: { close: () => undefined } }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(QuestionDialogComponent);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('.award-team').length).toBe(4);
    expect(element.querySelector('[data-team="red"]')).toBeNull();
    expect(element.querySelector('[data-team="purple"]')?.textContent).toContain(
      'Award Violet Team'
    );
  });

  it('hides the verse reference bonus checkbox when disabled in settings', async () => {
    await TestBed.configureTestingModule({
      imports: [QuestionDialogComponent],
      providers: [
        {
          provide: MAT_DIALOG_DATA,
          useValue: {
            questionText: 'Question',
            points: 100,
            teams: DEFAULT_TEAMS,
            showVerseReferenceBonus: false
          }
        },
        { provide: MatDialogRef, useValue: { close: () => undefined } }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(QuestionDialogComponent);
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).querySelector('.verse-ref')).toBeNull();
  });

  describe('stopwatch', () => {
    beforeEach(
      waitForAsync(() => {
        TestBed.configureTestingModule({
          imports: [QuestionDialogComponent],
          providers: [
            {
              provide: MAT_DIALOG_DATA,
              useValue: {
                questionText: 'Question',
                points: 100,
                teams: DEFAULT_TEAMS,
                showStopwatch: true,
                stopwatchTargetSeconds: 2
              }
            },
            { provide: MatDialogRef, useValue: { close: () => undefined } }
          ]
        }).compileComponents();
      })
    );

    it(
      'starts at zero, turns red at the target, keeps counting, and resets for a new dialog',
      fakeAsync(() => {
        let fixture = TestBed.createComponent(QuestionDialogComponent);
        fixture.detectChanges();
        const element = fixture.nativeElement as HTMLElement;
        const stopwatch = element.querySelector('.stopwatch')!;

        expect(stopwatch.textContent?.trim()).toBe('00:00');
        tick(2000);
        fixture.detectChanges();
        expect(stopwatch.classList).toContain('over-target');
        expect(stopwatch.textContent?.trim()).toBe('00:02');

        tick(3000);
        fixture.detectChanges();
        expect(stopwatch.textContent?.trim()).toBe('00:05');
        fixture.destroy();

        fixture = TestBed.createComponent(QuestionDialogComponent);
        fixture.detectChanges();
        expect(
          (fixture.nativeElement as HTMLElement).querySelector('.stopwatch')?.textContent?.trim()
        ).toBe('00:00');
        fixture.destroy();
      })
    );

    it('does not render a stopwatch when disabled', () => {
      const fixture = TestBed.createComponent(QuestionDialogComponent);
      fixture.componentInstance.data.showStopwatch = false;
      fixture.detectChanges();

      expect((fixture.nativeElement as HTMLElement).querySelector('.stopwatch')).toBeNull();
      fixture.destroy();
    });
  });
});
