/**
 * StorageManager - localStorage operations
 */
class StorageManager {
  constructor() {
    this.STORAGE_KEY = "todoAppData";
  }

  saveData(data) {
    try {
      const jsonData = JSON.stringify(data);
      localStorage.setItem(this.STORAGE_KEY, jsonData);
      console.log("✅ Data saved");
    } catch (error) {
      console.error("❌ Error saving:", error);
    }
  }

  loadData() {
    try {
      const jsonData = localStorage.getItem(this.STORAGE_KEY);
      if (!jsonData) {
        console.log("📭 No data found");
        return null;
      }
      const data = JSON.parse(jsonData);
      console.log("✅ Data loaded");
      return data;
    } catch (error) {
      console.error("❌ Error loading:", error);
      return null;
    }
  }

  clearData() {
    localStorage.removeItem(this.STORAGE_KEY);
    console.log("✅ Cleared");
  }
}

export default new StorageManager();
