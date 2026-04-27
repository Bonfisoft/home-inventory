export interface Item {
  id: string;
  name: string;
  description?: string;
  locationId: string;
  type: string;
  modelNumber?: string;
  serialNumber?: string;
  acquisitionDate?: string;
  currentValue?: number;
  garageSaleValue?: number;
  isGarageSaleItem: boolean;
  images: string[];
  barcode?: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}
