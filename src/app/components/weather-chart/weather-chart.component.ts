import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewInit, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as Highcharts from 'highcharts';
import { WeatherService } from '../../services/weather.service';
import { WeatherForecast } from '../../models/weather.model';

@Component({
  selector: 'app-weather-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './weather-chart.component.html',
  styleUrl: './weather-chart.component.css'
})
export class WeatherChartComponent implements OnInit, AfterViewInit, OnDestroy, OnChanges {
  @ViewChild('temperatureChart', { static: false }) temperatureChartContainer!: ElementRef;
  @ViewChild('humidityChart', { static: false }) humidityChartContainer!: ElementRef;
  @Input() startDate: string = '';
  @Input() refreshKey: number = 0;

  weatherData: WeatherForecast[] = [];
  loading = false;
  error: string | null = null;
  private temperatureChart: Highcharts.Chart | null = null;
  private humidityChart: Highcharts.Chart | null = null;

  constructor(private weatherService: WeatherService) {}

  ngOnInit(): void {
    // Will be handled by ngOnChanges for initial load
  }

  ngAfterViewInit(): void {
    // Charts will be initialized after data is loaded
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.startDate) {
      // Load data on initial change or subsequent changes
      if (changes['startDate'] || changes['refreshKey']) {
        this.loadWeatherData();
      }
    }
  }

  ngOnDestroy(): void {
    if (this.temperatureChart) {
      this.temperatureChart.destroy();
    }
    if (this.humidityChart) {
      this.humidityChart.destroy();
    }
  }

  loadWeatherData(): void {
    if (!this.startDate) return;

    this.loading = true;
    this.error = null;
    
    this.weatherService.getWeatherForecastFor30Days(this.startDate).subscribe({
      next: (data) => {
        this.weatherData = data;
        this.loading = false;
        // Initialize charts after data is loaded and view is ready
        setTimeout(() => {
          this.initializeCharts();
        }, 100);
      },
      error: (err) => {
        this.error = 'Failed to load weather data';
        this.loading = false;
        console.error('Error loading weather data:', err);
      }
    });
  }

  private initializeCharts(): void {
    if (this.weatherData.length === 0) return;

    // Destroy existing charts before creating new ones
    if (this.temperatureChart) {
      this.temperatureChart.destroy();
      this.temperatureChart = null;
    }
    if (this.humidityChart) {
      this.humidityChart.destroy();
      this.humidityChart = null;
    }

    // Prepare data for charts - format dates for better display
    const dates = this.weatherData.map(item => {
      const date = new Date(item.date);
      return `${date.getMonth() + 1}/${date.getDate()}`;
    });
    const tempLow = this.weatherData.map(item => item.temperature.low);
    const tempHigh = this.weatherData.map(item => item.temperature.high);
    const humidityLow = this.weatherData.map(item => item.relative_humidity.low);
    const humidityHigh = this.weatherData.map(item => item.relative_humidity.high);

    // Initialize Temperature Trend Chart
    if (this.temperatureChartContainer?.nativeElement) {
      const tempChartOptions: Highcharts.Options = {
        chart: {
          type: 'line',
          height: 400
        },
        title: {
          text: '30-Day Temperature Trend (°C)'
        },
        xAxis: {
          categories: dates,
          title: {
            text: 'Date'
          },
          labels: {
            rotation: -45,
            align: 'right'
          }
        },
        yAxis: {
          title: {
            text: 'Temperature (°C)'
          }
        },
        series: [
          {
            name: 'Low Temperature',
            type: 'line',
            data: tempLow,
            color: '#3498db',
            marker: {
              enabled: true,
              radius: 3
            }
          },
          {
            name: 'High Temperature',
            type: 'line',
            data: tempHigh,
            color: '#e74c3c',
            marker: {
              enabled: true,
              radius: 3
            }
          }
        ],
        tooltip: {
          shared: true,
          valueSuffix: ' °C'
        },
        legend: {
          enabled: true
        },
        credits: {
          enabled: false
        },
        plotOptions: {
          line: {
            dataLabels: {
              enabled: false
            }
          }
        }
      };
      this.temperatureChart = Highcharts.chart(this.temperatureChartContainer.nativeElement, tempChartOptions);
    }

    // Initialize Humidity Trend Chart
    if (this.humidityChartContainer?.nativeElement) {
      const humidityChartOptions: Highcharts.Options = {
        chart: {
          type: 'line',
          height: 400
        },
        title: {
          text: '30-Day Humidity Trend (%)'
        },
        xAxis: {
          categories: dates,
          title: {
            text: 'Date'
          },
          labels: {
            rotation: -45,
            align: 'right'
          }
        },
        yAxis: {
          title: {
            text: 'Humidity (%)'
          },
          max: 100
        },
        series: [
          {
            name: 'Low Humidity',
            type: 'line',
            data: humidityLow,
            color: '#9b59b6',
            marker: {
              enabled: true,
              radius: 3
            }
          },
          {
            name: 'High Humidity',
            type: 'line',
            data: humidityHigh,
            color: '#16a085',
            marker: {
              enabled: true,
              radius: 3
            }
          }
        ],
        tooltip: {
          shared: true,
          valueSuffix: ' %'
        },
        legend: {
          enabled: true
        },
        credits: {
          enabled: false
        },
        plotOptions: {
          line: {
            dataLabels: {
              enabled: false
            }
          }
        }
      };
      this.humidityChart = Highcharts.chart(this.humidityChartContainer.nativeElement, humidityChartOptions);
    }
  }
}

