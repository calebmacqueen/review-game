import { Component, Inject, OnDestroy, OnInit, signal } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { TEAM_COLORS, Team, TeamConfiguration } from '../interfaces/team';

export interface QuestionDialogData {
  questionText: string;
  points: number;
  teams: TeamConfiguration[];
  showVerseReferenceBonus?: boolean;
  showStopwatch?: boolean;
  stopwatchTargetSeconds?: number;
  id?: string;
}

@Component({
  selector: 'question-dialog',
  standalone: true,
  templateUrl: './question-dialog.component.html',
  styleUrls: ['./question-dialog.component.css'],
  imports: [MatButtonModule, MatCardModule, MatCheckboxModule]
})
export class QuestionDialogComponent implements OnInit, OnDestroy {
  verseReference = false;
  elapsedSeconds = signal(0);
  readonly teamColors = TEAM_COLORS;
  private timerId: ReturnType<typeof setInterval> | undefined;

  get teams(): TeamConfiguration[] {
    return this.data.teams.filter((team) => team.enabled);
  }

  constructor(
    public dialogRef: MatDialogRef<QuestionDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: QuestionDialogData
  ) {}

  ngOnInit(): void {
    if (this.data.showStopwatch === false) {
      return;
    }

    const startedAt = Date.now();
    this.timerId = setInterval(() => {
      this.elapsedSeconds.set(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.timerId !== undefined) {
      clearInterval(this.timerId);
    }
  }

  formatTime(totalSeconds: number): string {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }

  onVerseChange(event: any) {
    // MatCheckboxChange has 'checked' property
    this.verseReference = !!event?.checked;
  }

  // award with optional verse reference bonus
  award(team: Team, verseRef: boolean) {
    const points = this.data.points + (verseRef ? 100 : 0);
    this.dialogRef.close({ team, points });
  }

  close() {
    this.dialogRef.close(null);
  }
}
