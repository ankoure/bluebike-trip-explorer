export interface SystemConfig {
  id: string;
  name: string;
  city: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  zoom: number;
  dataUrl: string;
  filePattern: string;
  availableMonths: Array<{ value: string; label: string }>;
  defaultMonth: string;
  fields: {
    // Maps canonical bike types to system-specific values in CSV
    bikeType: {
      electric: string;
      regular: string;
    };
    // Maps canonical user types to system-specific values in CSV
    userType: {
      member: string;
      casual: string;
    };
  };
  labels: {
    // UI display labels
    bikeTypeLabel: string;
    userTypeLabel: string;
    electricLabel: string;
    regularLabel: string;
    memberLabel: string;
    casualLabel: string;
  };
}