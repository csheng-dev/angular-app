import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WeatherChartComponent } from './components/weather-chart/weather-chart.component';
import { WeatherTableMaterialComponent } from './components/weather-table-material/weather-table-material.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, WeatherChartComponent, WeatherTableMaterialComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'Singapore Weather App - 30 Day Trend';
  startDate: string;
  refreshKey: number = 0;
  
  constructor() {
    // Set default start date to 30 days ago
    const date = new Date();
    date.setDate(date.getDate() - 30);
    this.startDate = this.formatDate(date);
  }

  onRefresh(): void {
    // Increment refresh key to trigger refresh in child components
    this.refreshKey++;
  }

  getTodayDate(): string {
    return this.formatDate(new Date());
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}

