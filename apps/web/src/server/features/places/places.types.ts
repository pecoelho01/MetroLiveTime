export interface GooglePlacePredictionResult {
  placeId: string;
  name: string;
  address: string;
  placeType: string;
}

export interface GooglePlaceDetailsResult {
  placeId: string;
  address: string;
  latitude: number;
  longitude: number;
  placeType: string;
}
