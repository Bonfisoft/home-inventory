import { Injectable, signal, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { createRxDatabase, RxDatabase, addRxPlugin } from 'rxdb';
import { getRxStorageDexie } from 'rxdb/plugins/storage-dexie';
import { Item } from '../models/item.model';
import { Location } from '../models/location.model';

// We need to define schema for RxDB
const itemSchema = {
  version: 0,
  primaryKey: 'id',
  type: 'object',
  properties: {
    id: { type: 'string', maxLength: 100 },
    name: { type: 'string' },
    description: { type: 'string' },
    locationId: { type: 'string' },
    type: { type: 'string' },
    modelNumber: { type: 'string' },
    serialNumber: { type: 'string' },
    acquisitionDate: { type: 'string' },
    currentValue: { type: 'number' },
    garageSaleValue: { type: 'number' },
    isGarageSaleItem: { type: 'boolean' },
    images: { type: 'array', items: { type: 'string' } },
    barcode: { type: 'string' },
    ownerId: { type: 'string' },
    createdAt: { type: 'string' },
    updatedAt: { type: 'string' }
  },
  required: ['id', 'name', 'locationId', 'type', 'isGarageSaleItem', 'ownerId']
};

const locationSchema = {
  version: 0,
  primaryKey: 'id',
  type: 'object',
  properties: {
    id: { type: 'string', maxLength: 100 },
    name: { type: 'string' },
    description: { type: 'string' }
  },
  required: ['id', 'name']
};

export type AppCollections = {
  items: any; // Using any for now, should use RxCollection<Item> when setting up types properly
  locations: any;
};

export type AppDatabase = RxDatabase<AppCollections>;

@Injectable({
  providedIn: 'root'
})
export class RxdbService {
  private dbInstance: AppDatabase | null = null;
  public isReady = signal<boolean>(false);

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  async initDb(): Promise<AppDatabase | null> {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    if (this.dbInstance) {
      return this.dbInstance;
    }

    // Create the database
    this.dbInstance = await createRxDatabase<AppCollections>({
      name: 'homeinventorydb',
      storage: getRxStorageDexie(),
      // password: 'myPassword' // Need rxdb-premium or custom encryption plugin for native RxDB encryption
    });

    // Add collections
    await this.dbInstance.addCollections({
      items: {
        schema: itemSchema
      },
      locations: {
        schema: locationSchema
      }
    });

    this.isReady.set(true);
    return this.dbInstance;
  }

  get db(): AppDatabase {
    if (!this.dbInstance) {
      throw new Error('Database not initialized or not running in browser');
    }
    return this.dbInstance;
  }
}
