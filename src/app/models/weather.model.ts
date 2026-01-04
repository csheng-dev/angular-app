export interface WeatherForecast {
  date: string;
  temperature: {
    low: number;
    high: number;
  };
  relative_humidity: {
    low: number;
    high: number;
  };
  forecast: string;
  wind: {
    speed: {
      low: number;
      high: number;
    };
    direction: string;
  };
  timestamp: string;
}

export interface WeatherApiResponse {
  items: Array<{
    update_timestamp: string;
    timestamp: string;
    forecasts: WeatherForecast[];
  }>;
  api_info: {
    status: string;
  };
}

