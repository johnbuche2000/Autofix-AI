export interface Vehicle {
  id: string;
  vin?: string;
  year: string;
  make: string;
  model: string;
  trim?: string;
  mileage: number;
  imageUrl?: string; // Generated image of the car
  zipCode?: string; // Location for services
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export enum MessageType {
  USER = 'USER',
  AI = 'AI',
}

export interface DiagnosticResult {
  diagnosis_title: string;
  confidence_score: number;
  part_name: string;
  repair_steps: string[];
  tool_list: string[];
  search_query: string;
}

export interface PartIdentificationResult {
  part_name: string;
  description: string;
  symptoms_of_failure: string[];
  repair_recommendations: string[];
  replacement_query: string;
}

export interface MarketValueResult {
  trade_in_value: string;
  private_party_value: string;
  market_trend: 'Up' | 'Down' | 'Stable';
  dealerships: {
    name: string;
    location: string;
    phone?: string;
  }[];
}

export interface RepairShopResult {
  name: string;
  address: string;
  phone: string;
  specialty: string;
  rating: string;
}

export interface Message {
  id: string;
  type: MessageType;
  text?: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video' | 'audio';
  diagnosticResult?: DiagnosticResult;
  timestamp: number;
}

export enum AppScreen {
  AUTH = 'AUTH',
  ONBOARDING = 'ONBOARDING',
  HOME = 'HOME',
  MY_CAR = 'MY_CAR',
  PART_IDENTIFIER = 'PART_IDENTIFIER',
  SELL_CAR = 'SELL_CAR',
  ACCOUNT = 'ACCOUNT',
}