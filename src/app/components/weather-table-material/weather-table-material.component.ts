import { Component, OnInit, Input, OnChanges, SimpleChanges, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { WeatherService } from '../../services/weather.service';
import { WeatherForecast } from '../../models/weather.model';

export interface WeatherTableData {
  date: string;
  tempLow: number;
  tempHigh: number;
  humidityLow: number;
  humidityHigh: number;
}

@Component({
  selector: 'app-weather-table-material',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './weather-table-material.component.html',
  styleUrl: './weather-table-material.component.css'
})
export class WeatherTableMaterialComponent implements OnInit, OnChanges, AfterViewInit {
  @Input() startDate: string = '';
  @Input() refreshKey: number = 0;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns: string[] = ['date', 'tempLow', 'tempHigh', 'humidityLow', 'humidityHigh'];
  dataSource = new MatTableDataSource<WeatherTableData>([]);
  
  weatherData: WeatherForecast[] = [];
  loading = false;
  error: string | null = null;

  constructor(private weatherService: WeatherService) {}

  ngOnInit(): void {
    // Will be handled by ngOnChanges for initial load
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.startDate) {
      if (changes['startDate'] || changes['refreshKey']) {
        this.loadWeatherData();
      }
    }
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadWeatherData(): void {
    if (!this.startDate) {
      console.log('WeatherTableMaterial: No startDate provided');
      return;
    }

    console.log('WeatherTableMaterial: Loading data for startDate:', this.startDate);
    this.loading = true;
    this.error = null;
    
    this.weatherService.getWeatherForecastFor30Days(this.startDate).subscribe({
      next: (data) => {
        console.log('WeatherTableMaterial: Data received:', data.length, 'items');
        this.weatherData = data;
        
        // Transform data for Material Table
        const tableData: WeatherTableData[] = data.map(item => ({
          date: item.date,
          tempLow: item.temperature.low,
          tempHigh: item.temperature.high,
          humidityLow: item.relative_humidity.low,
          humidityHigh: item.relative_humidity.high
        }));
        
        this.dataSource.data = tableData;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load weather data';
        this.loading = false;
        console.error('WeatherTableMaterial: Error loading weather data:', err);
      }
    });
  }
}

