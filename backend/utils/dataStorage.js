const fs = require('fs');
const path = require('path');

class DataStorage {
  constructor(dataDir = './data') {
    this.dataDir = dataDir;
    this.ensureDataDir();
  }

  ensureDataDir() {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
  }

  getFilePath(filename) {
    return path.join(this.dataDir, filename);
  }

  readData(filename) {
    try {
      const filePath = this.getFilePath(filename);
      if (!fs.existsSync(filePath)) {
        return [];
      }
      const data = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error(`Error reading ${filename}:`, error);
      return [];
    }
  }

  writeData(filename, data) {
    try {
      const filePath = this.getFilePath(filename);
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
      return true;
    } catch (error) {
      console.error(`Error writing ${filename}:`, error);
      return false;
    }
  }

  findById(filename, id) {
    const data = this.readData(filename);
    return data.find(item => item.id === id);
  }

  findByField(filename, field, value) {
    const data = this.readData(filename);
    return data.find(item => item[field] === value);
  }

  create(filename, item) {
    const data = this.readData(filename);
    data.push(item);
    this.writeData(filename, data);
    return item;
  }

  update(filename, id, updates) {
    const data = this.readData(filename);
    const index = data.findIndex(item => item.id === id);
    if (index !== -1) {
      data[index] = { ...data[index], ...updates, updatedAt: new Date().toISOString() };
      this.writeData(filename, data);
      return data[index];
    }
    return null;
  }

  delete(filename, id) {
    const data = this.readData(filename);
    const filteredData = data.filter(item => item.id !== id);
    this.writeData(filename, filteredData);
    return filteredData.length !== data.length;
  }

  getAll(filename) {
    return this.readData(filename);
  }
}

module.exports = new DataStorage();
