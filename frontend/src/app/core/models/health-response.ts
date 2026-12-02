export interface HealthResponse {
  status: string;
  database: 'up' | 'down';
  timestamp: string;
}
