import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { WeatherApiResponse, WeatherForecast } from '../models/weather.model';

@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  private apiUrl = 'https://api.data.gov.sg/v1/environment/4-day-weather-forecast';

  constructor(private http: HttpClient) {}

  getWeatherForecast(date?: string): Observable<WeatherForecast[]> {
    const url = date 
      ? `${this.apiUrl}?date=${date}` 
      : this.apiUrl;
    
    return this.http.get<WeatherApiResponse>(url).pipe(
      map(response => {
        // 获取最新的forecasts数据（通常是数组中的最后一个）
        const latestItem = response.items[response.items.length - 1];
        return latestItem?.forecasts || [];
      }),
      catchError(error => {
        console.error('Error fetching weather data:', error);
        return of([] as WeatherForecast[]);
      })
    );
  }

  getWeatherForecastFor30Days(startDate: string): Observable<WeatherForecast[]> {
    // Calculate dates for 30 days (8 API calls needed, each returns 4 days)
    const dates: string[] = [];
    const start = new Date(startDate);
    
    for (let i = -30; i < 0; i += 4) {
      const currentDate = new Date(start);
      currentDate.setDate(start.getDate() + i);
      const dateStr = this.formatDate(currentDate);
      dates.push(dateStr);
    }

    // Create array of observables for all API calls
    const requests = dates.map(date => this.getWeatherForecast(date));

    // Execute all requests in parallel and combine results
    return forkJoin(requests).pipe(
      map((results: WeatherForecast[][]) => {
        // Flatten and deduplicate by date
        const allForecasts: WeatherForecast[] = [];
        const dateMap = new Map<string, WeatherForecast>();

        results.forEach(forecasts => {
          forecasts.forEach(forecast => {
            if (!dateMap.has(forecast.date)) {
              dateMap.set(forecast.date, forecast);
            }
          });
        });

        // Convert map to array and sort by date
        return Array.from(dateMap.values()).sort((a, b) => 
          new Date(a.date).getTime() - new Date(b.date).getTime()
        ).slice(0, 30); // Ensure we only return 30 days
      })
    );
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}

