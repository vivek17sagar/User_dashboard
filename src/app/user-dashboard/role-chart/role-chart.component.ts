import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import type { Chart, ChartConfiguration } from 'chart.js';
import { RoleDistribution } from '../../services/user.service';

@Component({
  selector: 'app-role-chart',
  templateUrl: './role-chart.component.html',
  styleUrl: './role-chart.component.scss',
})
export class RoleChartComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('chartCanvas') chartCanvas?: ElementRef<HTMLCanvasElement>;

  @Input() distribution: RoleDistribution[] = [];
  @Input() updating = false;

  chartLoading = true;
  chartError: string | null = null;

  private chart: Chart | null = null;
  private chartModule: typeof import('chart.js') | null = null;

  private roleColors: Record<string, string> = {
    Admin: '#1c4980',
    Editor: '#4a7ab5',
    Viewer: '#7aa3d4',
  };

  constructor(private cdr: ChangeDetectorRef) {}

  ngAfterViewInit(): void {
    void this.initChart();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['distribution'] && this.chart && this.chartModule) {
      this.updateChart();
    }
  }

  ngOnDestroy(): void {
    this.destroyChart();
  }

  private async initChart(): Promise<void> {
    try {
      this.chartModule = await import('chart.js');
      const { Chart, registerables } = this.chartModule;
      Chart.register(...registerables);
      this.chartLoading = false;
      this.cdr.detectChanges();
      this.renderChart();
    } catch {
      this.chartError = 'Chart could not be loaded.';
      this.chartLoading = false;
    }
  }

  private renderChart(): void {
    if (!this.chartModule || !this.chartCanvas) {
      return;
    }

    const { Chart } = this.chartModule;
    this.destroyChart();
    this.chart = new Chart(this.chartCanvas.nativeElement, this.buildConfig());
    this.chart.resize();
  }

  private updateChart(): void {
    if (!this.chart) {
      this.renderChart();
      return;
    }

    const config = this.buildConfig();
    this.chart.data = config.data!;
    this.chart.update();
  }

  private buildConfig(): ChartConfiguration<'pie'> {
    const labels = this.distribution.map((d) => d.role);
    const data = this.distribution.map((d) => d.count);

    return {
      type: 'pie',
      data: {
        labels,
        datasets: [
          {
            data,
            backgroundColor: labels.map(
              (role) => this.roleColors[role] ?? '#383838'
            ),
            borderColor: '#fff',
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#383838',
              padding: 16,
            },
          },
        },
      },
    };
  }

  private destroyChart(): void {
    this.chart?.destroy();
    this.chart = null;
  }
}
