export interface ElevatorEquipment {
  number: string;
  location: string;
  label: string;
  operational: boolean;
}

export interface ElevatorStationStatus {
  name: string;
  total: number;
  operational: number;
  outOfService: number;
  status: "operational" | "disrupted";
  equipment: ElevatorEquipment[];
}

export interface ElevatorStatus {
  updatedAt: string;
  source: string;
  stations: ElevatorStationStatus[];
}
