import { Injectable, signal } from '@angular/core';
import { Client, Account, Databases, Storage } from 'appwrite';
import { environment } from '../../../environments/environment';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AppwriteService {
  client = new Client();
  account: Account;
  databases: Databases;
  storage: Storage;

  currentUser = signal<User | null>(null);

  constructor() {
    this.client
      .setEndpoint(environment.appwrite.endpoint)
      .setProject(environment.appwrite.projectId);

    this.account = new Account(this.client);
    this.databases = new Databases(this.client);
    this.storage = new Storage(this.client);
  }

  async initAuth(): Promise<void> {
    try {
      const session = await this.account.get();
      // Add more logic here to fetch roles if needed
      this.currentUser.set({
        id: session.$id,
        name: session.name,
        email: session.email,
        role: 'user' // Default to user for now
      });
    } catch (e) {
      this.currentUser.set(null);
    }
  }
}
