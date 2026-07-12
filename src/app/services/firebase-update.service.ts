import { Injectable } from '@angular/core';
import { Firestore, doc, updateDoc } from '@angular/fire/firestore';
import { Items } from '../interfaces/items';

@Injectable({
  providedIn: 'root'
})
export class FirebaseUpdateService {

  constructor(private firestore: Firestore) { }

  /**
   * Updates a specific item in the 'items' collection.
   * @param id The ID of the item to update.
   * @param data Partial data of the Item to update.
   * @returns A promise that resolves when the update is complete.
   */
  async updateItem(id: string, data: Partial<Items>): Promise<void> {
    const itemDocRef = doc(this.firestore, `items/${id}`);
    return updateDoc(itemDocRef, data);
  }
}
